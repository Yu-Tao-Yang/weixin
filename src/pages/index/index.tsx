import React, { useState, useMemo } from 'react';
import { View, Text, Image } from '@tarojs/components';
import { useShareAppMessage, useShareTimeline } from '@tarojs/taro';
import classnames from 'classnames';
import { useNow } from '@/hooks/useNow';
import { LINES, getServiceType, SERVICE_TYPE_LABEL } from '@/data/lines';
import {
  computeTrainPositions,
  computeUpcomingEtas,
  dateToDaySec,
  isOperating,
  formatEtaMinutes
} from '@/utils/trainPosition';
import MetroMap from '@/components/MetroMap';
import trainImg from '@/assets/train.jpg';
import styles from './index.module.scss';

const IndexPage: React.FC = () => {
  const now = useNow(1000);
  const [dirIndex, setDirIndex] = useState<number>(0);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  // 当前只有一条线路
  const line = LINES[0];
  // 根据当前日期自动选用工作日/周末时刻表
  const serviceType = getServiceType(now);
  const directions = line.schedules[serviceType];
  const direction = directions[dirIndex];

  const nowSec = dateToDaySec(now);

  // 实时列车位置
  const trains = useMemo(
    () => computeTrainPositions(direction, nowSec),
    [direction, nowSec]
  );

  // 运营状态
  const operating = isOperating(direction, nowSec);

  // 选中站点最近两班到站剩余时间
  const upcomingEtas = useMemo(
    () => computeUpcomingEtas(direction, selectedIndex, nowSec, 2),
    [direction, selectedIndex, nowSec]
  );

  const selectedStationName =
    line.stations.find((s) => s.id === direction.stationOrder[selectedIndex])?.name ?? '';

  const handleDirChange = (idx: number) => {
    setDirIndex(idx);
    setSelectedIndex(0);
  };

  // 避免使用 toLocaleTimeString，安卓微信 V8 缺少完整 ICU 数据会退化为 toString
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  // 转发给好友/群
  useShareAppMessage(() => ({
    title: '地铁12号线 · 实时参考位置',
    path: '/pages/index/index'
  }));

  // 分享到朋友圈
  useShareTimeline(() => ({
    title: '地铁12号线 · 实时参考位置'
  }));

  return (
    <View className={styles.page}>
      {/* 顶部状态栏 */}
      <View className={styles.header}>
        <View className={styles.headerTop}>
          <View className={styles.clockBox}>
            <Text className={styles.clock}>{timeStr}</Text>
            <Text className={styles.lineName}>地铁12号线</Text>
          </View>
          <View
            className={classnames(styles.status, operating ? styles.statusOn : styles.statusOff)}
          >
            <View className={styles.statusDot} />
            <Text className={styles.statusText}>{operating ? '运营中' : '已停运'}</Text>
          </View>
        </View>
        <Text className={styles.runningInfo}>
          {serviceType === 'weekend'
            ? `${SERVICE_TYPE_LABEL[serviceType]} · 班次间隔 18 分钟`
            : `${SERVICE_TYPE_LABEL[serviceType]} · 当前在线列车 ${trains.length} 趟`}
        </Text>
      </View>

      {/* 方向切换 */}
      <View className={styles.dirBar}>
        {directions.map((d, idx) => (
          <View
            key={d.label}
            className={classnames(styles.dirTab, idx === dirIndex && styles.dirTabActive)}
            onClick={() => handleDirChange(idx)}
          >
            <Text className={styles.dirText}>{d.label}</Text>
          </View>
        ))}
      </View>

      {/* 选中站点到站卡片 */}
      <View className={styles.etaCard}>
        <View className={styles.etaLeft}>
          <Text className={styles.etaLabel}>已选站点</Text>
          <Text className={styles.etaStation}>{selectedStationName}</Text>
        </View>
        <View className={styles.etaRight}>
          <Text className={styles.etaLabel}>最近一班</Text>
          {serviceType === 'weekend' ? (
            <Text className={styles.etaValue}>班次间隔 18 分钟</Text>
          ) : (
            <>
              <Text className={styles.etaValue}>
                {upcomingEtas.length === 0
                  ? '今日已收车'
                  : !operating && upcomingEtas[0] > 20 * 60
                    ? '未到运营时间'
                    : formatEtaMinutes(upcomingEtas[0])}
              </Text>
              {operating && upcomingEtas.length > 1 && (
                <Text className={styles.etaSub}>下一班 {formatEtaMinutes(upcomingEtas[1])}</Text>
              )}
            </>
          )}
        </View>
      </View>

      {/* 线路图 */}
      <View className={styles.mapWrap}>
        <MetroMap
          line={line}
          direction={direction}
          trains={trains}
          selectedIndex={selectedIndex}
          onSelectStation={setSelectedIndex}
          showTrains={serviceType !== 'weekend'}
        />
      </View>

      {/* 线路图下方实景图片 */}
      <View className={styles.photoWrap}>
        <Image
          className={styles.photo}
          src={trainImg}
          mode="aspectFill"
          onError={(e) => console.error('[Index] 列车实景图加载失败', e)}
        />
      </View>
    </View>
  );
};

export default IndexPage;
