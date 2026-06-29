import React from 'react';
import { View, Text } from '@tarojs/components';
import PlaceholderBlock from '@/components/PlaceholderBlock';
import styles from './index.module.scss';

const MinePage: React.FC = () => {
  return (
    <View className={styles.page}>
      <View className={styles.profile}>
        <View className={styles.avatar}>
          <Text className={styles.avatarText}>地</Text>
        </View>
        <Text className={styles.nickname}>地铁通勤者</Text>
      </View>

      <View className={styles.card}>
        <PlaceholderBlock title="我的收藏" desc="常用线路收藏功能正在开发中..." />
      </View>
    </View>
  );
};

export default MinePage;
