import React, { useState } from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import { useNow } from '@/hooks/useNow';
import { LINES, getServiceType, SERVICE_TYPE_LABEL } from '@/data/lines';
import type { ServiceType } from '@/types/metro';
import styles from './index.module.scss';

const SERVICE_TYPES: ServiceType[] = ['weekday', 'weekend'];

const SchedulePage: React.FC = () => {
  const now = useNow(1000);
  // 当前展开的站点索引（点击行展开该站全部班次到站时刻）
  const [expandedIndex, setExpandedIndex] = useState<number>(-1);
  // 方向索引（0/1），点击 title 图标切换
  const [dirIndex, setDirIndex] = useState<number>(0);
  // 工作日/周末，默认按当前日期判断
  const [serviceType, setServiceType] = useState<ServiceType>(() => getServiceType(new Date()));

  // 仅一条线路
  const line = LINES[0];
  const directions = line.schedules[serviceType];
  const direction = directions[dirIndex];

  // 各站及其全部班次到站时刻（直接取自 trips 对应站列）
  const stations = direction.stationOrder.map((sid, idx) => ({
    station: line.stations.find((s) => s.id === sid)!,
    // 该站全部班次到站时刻
    arrivals: direction.trips.map((trip) => trip[idx])
  }));

  // 避免使用 toLocaleTimeString，安卓微信 V8 缺少完整 ICU 数据会退化为 toString
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  // 切换方向
  const toggleDirection = () => {
    setDirIndex((prev) => (prev + 1) % directions.length);
    setExpandedIndex(-1);
  };

  return (
    <View className={styles.page}>
      {/* 顶部状态栏（与实时图一致） */}
      <View className={styles.header}>
        <View className={styles.headerTop}>
          <View className={styles.clockBox}>
            <Text className={styles.clock}>{timeStr}</Text>
            <Text className={styles.lineName}>地铁12号线</Text>
          </View>
          {/* 工作日 / 周末 切换 */}
          <View className={styles.serviceSwitch}>
            {SERVICE_TYPES.map((st) => (
              <View
                key={st}
                className={classnames(
                  styles.serviceTab,
                  st === serviceType && styles.serviceTabActive
                )}
                onClick={() => {
                  setServiceType(st);
                  setExpandedIndex(-1);
                }}
              >
                <Text className={styles.serviceTabText}>{SERVICE_TYPE_LABEL[st]}</Text>
              </View>
            ))}
          </View>
        </View>
        <View className={styles.runningRow} onClick={toggleDirection}>
          <Text className={styles.runningInfo}>
            列车时刻表 · {direction.label}
          </Text>
          <Text className={styles.dirSwitchIcon}>⇄</Text>
        </View>
      </View>

      {/* 各站到站时刻表（点击行展开该站全部班次到站时刻） */}
      <View className={styles.tableScroll}>
        <View className={styles.tableHeader}>
          <Text className={classnames(styles.col, styles.colName)}>站点</Text>
          <Text className={classnames(styles.col, styles.colTime)}>首班到站</Text>
          <Text className={classnames(styles.col, styles.colTime)}>末班到站</Text>
          <Text className={classnames(styles.col, styles.colArrow)}>详情</Text>
        </View>
        {stations.map((item, index) => {
          const firstArrive = item.arrivals[0];
          const lastArrive = item.arrivals[item.arrivals.length - 1];
          const expanded = index === expandedIndex;
          // 该站全部班次到站时刻
          const allArrivals = item.arrivals;
          return (
            <View key={item.station.id}>
              <View
                className={classnames(
                  styles.tableRow,
                  index % 2 === 1 && styles.rowAlt,
                  expanded && styles.rowExpanded
                )}
                onClick={() => setExpandedIndex(expanded ? -1 : index)}
              >
                <Text className={classnames(styles.col, styles.colName, styles.cellName)}>
                  {item.station.name}
                </Text>
                <Text className={classnames(styles.col, styles.colTime)}>
                  {firstArrive}
                </Text>
                <Text className={classnames(styles.col, styles.colTime)}>
                  {lastArrive}
                </Text>
                <Text
                  className={classnames(styles.col, styles.colArrow, expanded && styles.arrowUp)}
                >
                  {expanded ? '收起' : '查看'}
                </Text>
              </View>
              {expanded && (
                <View className={styles.detailPanel}>
                  <Text className={styles.detailTitle}>
                    {item.station.name} · 全部到站时刻（共 {allArrivals.length} 班）
                  </Text>
                  <View className={styles.timeGrid}>
                    {allArrivals.map((t, i) => (
                      <Text key={`${item.station.id}-${i}`} className={styles.timeChip}>
                        {t}
                      </Text>
                    ))}
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default SchedulePage;
