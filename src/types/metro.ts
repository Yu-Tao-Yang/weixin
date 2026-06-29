// 地铁线路相关类型定义

// 站点
export interface Station {
  id: string;
  name: string;
}

// 服务类型：工作日 / 周末（节假日）
export type ServiceType = 'weekday' | 'weekend';

// 某一方向、某一服务类型下的完整时刻表
export interface DirectionTimetable {
  // 方向名称，如 "开往河口方向"
  label: string;
  // 终点站名（用于展示）
  terminal: string;
  // 该方向上的站点顺序（站点 id 列表，按行进方向排列）
  stationOrder: string[];
  // 每一趟车在各站的到站时刻（"HH:mm"）。
  // 外层数组为车次，内层数组与 stationOrder 一一对应；
  // 内层第 0 项即始发站发车时刻，最后一项为终点站到达时刻。
  trips: string[][];
}

// 一条线路（包含工作日与周末两套时刻表）
export interface MetroLine {
  id: string;
  name: string;
  color: string;
  stations: Station[];
  // 按服务类型组织：weekday / weekend，各含两个方向
  schedules: Record<ServiceType, DirectionTimetable[]>;
}

// 列车实时位置推算结果
export interface TrainPosition {
  // 该趟车的标识
  trainId: string;
  // 已驶离的站点索引（在 stationOrder 中）
  fromIndex: number;
  // 即将到达的站点索引
  toIndex: number;
  // 区段进度 0~1（0 在 fromIndex 站，1 到达 toIndex 站）
  progress: number;
  // 是否正在停靠
  dwelling: boolean;
  // 距离下一站的秒数
  etaSec: number;
}
