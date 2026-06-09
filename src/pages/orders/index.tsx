import React, { useState, useMemo } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Order } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import OrderCard from '@/components/OrderCard';
import styles from './index.module.scss';

type OrderTab = 'all' | 'pending' | 'confirmed' | 'completed';

const tabOptions: { key: OrderTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待支付' },
  { key: 'confirmed', label: '待使用' },
  { key: 'completed', label: '已完成' }
];

const OrdersPage: React.FC = () => {
  const { orders } = useAppStore();
  const [activeTab, setActiveTab] = useState<OrderTab>('all');

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') {
      return orders;
    }
    if (activeTab === 'confirmed') {
      return orders.filter((o) => o.status === 'confirmed');
    }
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  const upcomingOrder = useMemo(() => {
    return orders.find((o) => o.status === 'confirmed' && o.hasReminder);
  }, [orders]);

  const handleTabChange = (tab: OrderTab) => {
    setActiveTab(tab);
    console.log('[OrdersPage] Tab changed', { tab });
  };

  const handleGoBook = () => {
    Taro.switchTab({ url: '/pages/home/index' });
  };

  const handlePullDownRefresh = () => {
    console.log('[OrdersPage] Pull down refresh triggered');
    setTimeout(() => {
      if (Taro.stopPullDownRefresh) {
        Taro.stopPullDownRefresh();
      }
      Taro.showToast({ title: '刷新成功', icon: 'success' });
    }, 1000);
  };

  React.useEffect(() => {
    if (Taro.onPullDownRefresh && Taro.offPullDownRefresh) {
      Taro.onPullDownRefresh(handlePullDownRefresh);
      return () => {
        Taro.offPullDownRefresh(handlePullDownRefresh);
      };
    }
  }, []);

  return (
    <View className={styles.pageContainer}>
      <View className={styles.tabBar}>
        {tabOptions.map((tab) => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => handleTabChange(tab.key)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
          </View>
        ))}
      </View>

      {upcomingOrder && (
        <View className={styles.reminderBanner}>
          <Text className={styles.reminderIcon}>⏰</Text>
          <View className={styles.reminderContent}>
            <Text className={styles.reminderTitle}>开场提醒</Text>
            <Text className={styles.reminderText}>
              您今日 {upcomingOrder.startTime} 在 {upcomingOrder.venueName} 有预约
            </Text>
          </View>
        </View>
      )}

      <View className={styles.orderList}>
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyText}>暂无订单</Text>
            <Button className={styles.actionBtn} onClick={handleGoBook}>
              去预约
            </Button>
          </View>
        )}
      </View>
    </View>
  );
};

export default OrdersPage;
