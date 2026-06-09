import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

const CourtDetailPage: React.FC = () => {
  return (
    <View className={styles.pageContainer}>
      <Text className={styles.icon}>🏸</Text>
      <Text className={styles.title}>场地详情</Text>
      <Text className={styles.tip}>功能正在开发中...</Text>
    </View>
  );
};

export default CourtDetailPage;
