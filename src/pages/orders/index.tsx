import React, { useState, useMemo } from 'react';
import { View, Text, Button, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Order, WaitListRecord } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import OrderCard from '@/components/OrderCard';
import { formatDate, formatPrice } from '@/utils';
import styles from './index.module.scss';

type OrderTab = 'all' | 'pending' | 'confirmed' | 'completed' | 'waitlist';

const tabOptions: { key: OrderTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待支付' },
  { key: 'confirmed', label: '待使用' },
  { key: 'completed', label: '已完成' },
  { key: 'waitlist', label: '候补' }
];

const OrdersPage: React.FC = () => {
  const { orders, waitLists, cancelWaitList, venues } = useAppStore();
  const [activeTab, setActiveTab] = useState<OrderTab>('all');

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') {
      return orders;
    }
    if (activeTab === 'confirmed') {
      return orders.filter((o) => o.status === 'confirmed');
    }
    if (activeTab === 'waitlist') {
      return [];
    }
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  const activeWaitLists = useMemo(() => {
    return waitLists.filter((w) => w.status === 'waiting');
  }, [waitLists]);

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

  const handleCancelWaitList = (waitListId: string) => {
    Taro.showModal({
      title: '取消候补',
      content: '确定要取消这个候补吗？',
      success: (res) => {
        if (res.confirm) {
          cancelWaitList(waitListId);
          Taro.showToast({ title: '已取消候补', icon: 'success' });
          console.log('[OrdersPage] Wait list cancelled', { waitListId });
        }
      }
    });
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

      {activeTab === 'waitlist' ? (
        <ScrollView className={styles.waitListContainer} scrollY>
          {activeWaitLists.length > 0 ? (
            activeWaitLists.map((record) => {
              const venue = venues.find((v) => v.id === record.venueId);
              return (
                <View key={record.id} className={styles.waitListItem}>
                  <View className={styles.waitListHeader}>
                    <View className={styles.waitListVenueInfo}>
                      <Image className={styles.waitListVenueImage} src={venue?.image || ''} mode='aspectFill' />
                      <View className={styles.waitListVenueDetail}>
                        <Text className={styles.waitListVenueName}>{record.venueName}</Text>
                        <Text className={styles.waitListCourtName}>{record.courtName}</Text>
                      </View>
                    </View>
                    <View className={styles.waitListStatus}>
                      <Text className={styles.waitListStatusText}>候补中</Text>
                    </View>
                  </View>
                  <View className={styles.waitListInfo}>
                    <View className={styles.waitListInfoRow}>
                      <Text className={styles.waitListInfoLabel}>日期</Text>
                      <Text className={styles.waitListInfoValue}>{formatDate(record.date, 'YYYY年MM月DD日')}</Text>
                    </View>
                    <View className={styles.waitListInfoRow}>
                      <Text className={styles.waitListInfoLabel}>时间</Text>
                      <Text className={styles.waitListInfoValue}>{record.startTime} - {record.endTime}</Text>
                    </View>
                    <View className={styles.waitListInfoRow}>
                      <Text className={styles.waitListInfoLabel}>人数</Text>
                      <Text className={styles.waitListInfoValue}>{record.peopleCount}人</Text>
                    </View>
                    {record.familyMemberNames && record.familyMemberNames.length > 0 && (
                      <View className={styles.waitListInfoRow}>
                        <Text className={styles.waitListInfoLabel}>家庭成员</Text>
                        <View className={styles.waitListFamilyList}>
                          {record.familyMemberNames.map((name, idx) => (
                            <View key={idx} className={styles.waitListFamilyTag}>
                              <Text className={styles.waitListFamilyName}>{name}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                    <View className={styles.waitListInfoRow}>
                      <Text className={styles.waitListInfoLabel}>候补时间</Text>
                      <Text className={styles.waitListInfoValue}>{formatDate(record.createdAt, 'YYYY-MM-DD HH:mm')}</Text>
                    </View>
                  </View>
                  <View className={styles.waitListFooter}>
                    <Text className={styles.waitListTip}>🔔 如有空场我们将第一时间通知您</Text>
                    <Button className={styles.cancelWaitListBtn} onClick={() => handleCancelWaitList(record.id)}>
                      取消候补
                    </Button>
                  </View>
                </View>
              );
            })
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>⏳</Text>
              <Text className={styles.emptyText}>暂无候补记录</Text>
              <Button className={styles.actionBtn} onClick={handleGoBook}>
                去预约
              </Button>
            </View>
          )}
        </ScrollView>
      ) : (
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
      )}
    </View>
  );
};

export default OrdersPage;
