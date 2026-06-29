import React from 'react';
import { ScrollView, View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { MetroLine } from '@/types/metro';
import styles from './index.module.scss';

interface LineSelectorProps {
  lines: MetroLine[];
  activeLineId: string;
  onChange: (lineId: string) => void;
}

const LineSelector: React.FC<LineSelectorProps> = ({ lines, activeLineId, onChange }) => {
  return (
    <ScrollView scrollX className={styles.scroll} showScrollbar={false}>
      <View className={styles.row}>
        {lines.map((line) => {
          const active = line.id === activeLineId;
          return (
            <View
              key={line.id}
              className={classnames(styles.chip, active && styles.chipActive)}
              onClick={() => onChange(line.id)}
            >
              <View className={styles.dot} style={{ backgroundColor: line.color }} />
              <Text className={styles.chipText}>{line.name}</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

export default LineSelector;
