import React, { useState, useMemo } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Activity } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import ActivityCard from '@/components/ActivityCard';
import styles from './index.module.scss';

type ActivityTab = 'all' | 'my';

const ActivitiesPage: React.FC = () => {
  const { activities, myEnrollments } = useAppStore();
  const [activeTab, setActiveTab] = useState<ActivityTab>('all');

  const displayActivities = useMemo(() => {
    if (activeTab === 'my') {
      const enrolledIds = myEnrollments.filter((e) => e.status === 'enrolled').map((e) => e.activityId);
      return activities.filter((a) => enrolledIds.includes(a.id));
    }
    return activities;
  }, [activities, myEnrollments, activeTab]);

  const handleTabChange = (tab: ActivityTab) => {
    setActiveTab(tab);
    console.log('[ActivitiesPage] Tab changed', { tab });
  };

  const handleEnroll = (activity: Activity) => {
    Taro.navigateTo({
      url: `/pages/activity-detail/index?id=${activity.id}`
    });
  };

  const handlePullDownRefresh = () => {
    console.log('[ActivitiesPage] Pull down refresh triggered');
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
      <View className={styles.header}>
        <Text className={styles.title}>🎯 精彩活动</Text>
        <Text className={styles.subtitle}>发现附近的训练课程和体育活动</Text>
      </View>

      <View className={styles.tabBar}>
        <View
          className={classnames(styles.tabItem, activeTab === 'all' && styles.active)}
          onClick={() => handleTabChange('all')}
        >
          <Text className={styles.tabText}>全部活动</Text>
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'my' && styles.active)}
          onClick={() => handleTabChange('my')}
        >
          <Text className={styles.tabText}>我的报名</Text>
        </View>
      </View>

      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>
          {activeTab === 'all' ? '热门活动' : '已报名活动'}
        </Text>
        <Text className={styles.sectionCount}>共 {displayActivities.length} 个</Text>
      </View>

      <View className={styles.activityList}>
        {displayActivities.length > 0 ? (
          displayActivities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} onEnroll={handleEnroll} />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🏃</Text>
            <Text className={styles.emptyText}>
              {activeTab === 'my' ? '暂无已报名活动' : '暂无活动'}
            </Text>
            {activeTab === 'my' && (
              <Button className={styles.actionBtn} onClick={() => handleTabChange('all')}>
                去报名
              </Button>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default ActivitiesPage;
