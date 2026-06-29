import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface PlaceholderBlockProps {
  title: string;
  desc?: string;
}

const PlaceholderBlock: React.FC<PlaceholderBlockProps> = ({ title, desc = '功能正在开发中...' }) => {
  return (
    <View className={styles.wrap}>
      <Text className={styles.title}>{title}</Text>
      <Text className={styles.desc}>{desc}</Text>
    </View>
  );
};

export default PlaceholderBlock;
