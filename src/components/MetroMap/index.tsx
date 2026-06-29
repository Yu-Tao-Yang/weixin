import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { MetroLine, DirectionTimetable, TrainPosition } from '@/types/metro';
import styles from './index.module.scss';

interface MetroMapProps {
  line: MetroLine;
  direction: DirectionTimetable;
  trains: TrainPosition[];
  selectedIndex: number;
  onSelectStation: (index: number) => void;
  // 是否显示实时列车（周末/节假日不显示，仅展示完整路线图）
  showTrains?: boolean;
}

const MetroMap: React.FC<MetroMapProps> = ({
  line,
  direction,
  trains,
  selectedIndex,
  onSelectStation,
  showTrains = true
}) => {
  // 按行进方向的站点列表
  const orderedStations = direction.stationOrder.map(
    (sid) => line.stations.find((s) => s.id === sid)!
  );

  const lineColor = line.color;
  const total = orderedStations.length;
  // 站点位置百分比：第 index 个站点中心在 index/(total-1) 处
  const posPct = (index: number): number => (total > 1 ? (index / (total - 1)) * 100 : 0);
  // 列车整体行进进度（取最靠前的一列车，用于轨道高亮）
  // 不显示列车时（周末），整条线全高亮，呈现完整路线图
  const headPct = !showTrains
    ? 100
    : trains.length > 0
      ? Math.max(...trains.map((t) => posPct(t.fromIndex) + t.progress * posPct(1)))
      : posPct(selectedIndex);

  return (
    <View className={styles.track}>
      {/* 底层完整轨道（灰底） */}
      <View className={styles.railBase} />
      {/* 已行进高亮轨道（渐变色，宽度跟随列车进度） */}
      <View
        className={styles.railActive}
        style={{
          width: `${headPct}%`,
          background: `linear-gradient(90deg, ${lineColor}00 0%, ${lineColor} 100%)`
        }}
      />

      {/* 站点圆点 + 名称 */}
      {orderedStations.map((station, index) => {
        const isFirst = index === 0;
        const isLast = index === total - 1;
        const selected = index === selectedIndex;
        const passed = posPct(index) <= headPct;
        return (
          <View
            key={station.id}
            className={styles.stationCol}
            style={{ left: `${posPct(index)}%` }}
            onClick={() => onSelectStation(index)}
          >
            {/* 站点圆点 */}
            <View
              className={classnames(
                styles.node,
                passed && styles.nodePassed,
                selected && styles.nodeSelected
              )}
              style={{
                borderColor: lineColor,
                backgroundColor: selected || passed ? lineColor : '#ffffff'
              }}
            >
              <View className={styles.nodeInner} />
            </View>
            {/* 站名 */}
            <Text
              className={classnames(styles.stationName, selected && styles.stationNameSelected)}
            >
              {station.name}
            </Text>
            {isFirst && <Text className={styles.tagStart}>始发</Text>}
            {isLast && <Text className={styles.tagEnd}>终点</Text>}
          </View>
        );
      })}

      {/* 列车标记（胶囊造型，按 fromIndex + progress 在百分比轨道上水平移动） */}
      {showTrains &&
        trains.map((train) => {
          const leftPct = posPct(train.fromIndex) + train.progress * posPct(1);
          return (
            <View
              key={train.trainId}
              className={classnames(styles.train, train.dwelling && styles.trainDwell)}
              style={{ left: `${leftPct}%` }}
            >
              <View className={styles.trainBody} style={{ backgroundColor: lineColor }}>
                <Text className={styles.trainIcon}>🚄</Text>
              </View>
              <View className={styles.trainPin} style={{ borderTopColor: lineColor }} />
            </View>
          );
        })}
    </View>
  );
};

export default MetroMap;
