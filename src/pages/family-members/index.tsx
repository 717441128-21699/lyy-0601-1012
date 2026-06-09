import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

const FamilyMembersPage: React.FC = () => {
  return (
    <View className={styles.pageContainer}>
      <Text className={styles.icon}>👨‍👩‍👧‍👦</Text>
      <Text className={styles.title}>家庭成员</Text>
      <Text className={styles.tip}>功能正在开发中...</Text>
    </View>
  );
};

export default FamilyMembersPage;
