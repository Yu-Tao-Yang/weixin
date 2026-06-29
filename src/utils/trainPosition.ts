import type { DirectionTimetable, TrainPosition } from '@/types/metro';

// ============================================
// 列车位置推算核心算法（基于完整到站时刻表）
// 原理：每个方向的 trips 给出了「每一趟车在每个站的到站时刻」。
// 对于「当前时刻」，遍历每趟车，根据相邻两站的到站时刻判断列车处于哪个区段，
// 再用时间比例得到实时位置。
// ============================================

// 将 "HH:mm" 转为当天的秒数（从 00:00 起）
export function timeStrToSec(t: string): number {
  const [h, m] = t.split(':').map((n) => parseInt(n, 10));
  return h * 3600 + m * 60;
}

// 将 Date 转为当天的秒数
export function dateToDaySec(d: Date): number {
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
}

// 将某趟车的到站时刻数组转为当天秒数数组
function tripToSecs(trip: string[]): number[] {
  return trip.map(timeStrToSec);
}

// 判断当前是否在运营时段内（首班发车 ~ 末班车到达终点）
export function isOperating(dir: DirectionTimetable, nowSec: number): boolean {
  if (dir.trips.length === 0) return false;
  const firstTrip = dir.trips[0];
  const lastTrip = dir.trips[dir.trips.length - 1];
  const firstDepart = timeStrToSec(firstTrip[0]);
  const lastArrive = timeStrToSec(lastTrip[lastTrip.length - 1]);
  return nowSec >= firstDepart && nowSec <= lastArrive;
}

// 计算指定方向当前所有在线列车的位置
export function computeTrainPositions(dir: DirectionTimetable, nowSec: number): TrainPosition[] {
  const result: TrainPosition[] = [];

  dir.trips.forEach((trip, idx) => {
    const secs = tripToSecs(trip);
    const depart = secs[0];
    const arriveEnd = secs[secs.length - 1];
    if (nowSec < depart || nowSec > arriveEnd) return; // 还没发车 / 已到终点

    const pos = locateOnLine(secs, nowSec);
    if (pos) {
      result.push({ trainId: `${dir.label}-${trip[0]}-${idx}`, ...pos });
    }
  });

  return result;
}

// 根据各站到站绝对时刻，定位列车在区段中的位置
function locateOnLine(
  arriveSecs: number[],
  nowSec: number
): Omit<TrainPosition, 'trainId'> | null {
  const lastIdx = arriveSecs.length - 1;
  // 恰好抵达终点
  if (nowSec >= arriveSecs[lastIdx]) {
    return { fromIndex: lastIdx, toIndex: lastIdx, progress: 1, dwelling: true, etaSec: 0 };
  }

  for (let i = 0; i < lastIdx; i++) {
    const arriveAt = arriveSecs[i]; // 到达第 i 站的时刻
    const nextArrive = arriveSecs[i + 1]; // 到达第 i+1 站的时刻

    if (nowSec >= arriveAt && nowSec < nextArrive) {
      const segDur = nextArrive - arriveAt;
      const progress = segDur > 0 ? (nowSec - arriveAt) / segDur : 0;
      // 区段开头很短一段时间视为停靠在站
      const dwelling = nowSec - arriveAt < 20;
      return {
        fromIndex: i,
        toIndex: i + 1,
        progress: Math.min(Math.max(progress, 0), 1),
        dwelling,
        etaSec: Math.ceil(nextArrive - nowSec)
      };
    }
  }
  return null;
}

// 获取某方向某站的全部到站时刻（"HH:mm" 列表）
export function getStationArrivals(dir: DirectionTimetable, stationIndex: number): string[] {
  return dir.trips.map((trip) => trip[stationIndex]);
}

// 计算指定站点最近若干班列车的剩余秒数（升序），用于展示「即将到站 / 下一班」
export function computeUpcomingEtas(
  dir: DirectionTimetable,
  stationIndex: number,
  nowSec: number,
  count: number = 2
): number[] {
  return dir.trips
    .map((trip) => timeStrToSec(trip[stationIndex]) - nowSec)
    .filter((eta) => eta >= 0)
    .sort((a, b) => a - b)
    .slice(0, count);
}

// 将「当天秒数」格式化为 "HH:mm"
export function formatClock(sec: number): string {
  const s = ((sec % 86400) + 86400) % 86400;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${pad(h)}:${pad(m)}`;
}

// 将剩余秒数格式化为「约 X 分钟」，不足 2 分钟显示「即将到站」
export function formatEtaMinutes(sec: number): string {
  if (sec < 120) return '即将到站';
  const m = Math.floor(sec / 60);
  return `约 ${m} 分钟`;
}
