import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: 'green' | 'blue' | 'orange' | 'purple';
  onClick?: () => void;
}

const colorClasses = {
  green: styles.green,
  blue: styles.blue,
  orange: styles.orange,
  purple: styles.purple
};

const StatCard: React.FC<StatCardProps> = ({ label, value, unit, color = 'green', onClick }) => {
  return (
    <View className={classnames(styles.statCard, colorClasses[color])} onClick={onClick}>
      <Text className={styles.value}>
        {value}
        {unit && <Text className={styles.unit}>{unit}</Text>}
      </Text>
      <Text className={styles.label}>{label}</Text>
    </View>
  );
};

export default StatCard;
