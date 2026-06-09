import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useAppStore } from '@/store/useAppStore';
import StatCard from '@/components/StatCard';
import { memberLevelColors } from '@/data/user';
import styles from './index.module.scss';

const ProfilePage: React.FC = () => {
  const { userProfile, familyMembers, myReviews } = useAppStore();

  const memberColor = memberLevelColors[userProfile.memberLevel] || '#94A3B8';

  const handleNavigate = (url: string) => {
    Taro.navigateTo({ url });
    console.log('[ProfilePage] Navigate to', { url });
  };

  const menuItems = [
    {
      icon: '❤️',
      iconClass: 'red',
      title: '我的收藏',
      subtitle: `已收藏 ${userProfile.favoriteCount} 个场馆`,
      url: '/pages/favorites/index'
    },
    {
      icon: '⭐',
      iconClass: 'orange',
      title: '我的评价',
      subtitle: `已评价 ${myReviews.length} 条`,
      url: '/pages/reviews/index'
    },
    {
      icon: '👨‍👩‍👧‍👦',
      iconClass: 'blue',
      title: '家庭成员',
      subtitle: `共 ${familyMembers.length} 位成员`,
      url: '/pages/family-members/index'
    },
    {
      icon: '📊',
      iconClass: 'green',
      title: '运动统计',
      subtitle: '查看运动数据',
      url: '/pages/statistics/index'
    },
    {
      icon: '⚙️',
      iconClass: 'purple',
      title: '设置',
      subtitle: '账号与安全',
      url: '/pages/settings/index'
    }
  ];

  return (
    <View className={styles.pageContainer}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View
            className={styles.avatar}
            style={{ backgroundImage: `url(${userProfile.avatar})`, backgroundSize: 'cover' }}
          />
          <View className={styles.userDetails}>
            <Text className={styles.userName}>{userProfile.name}</Text>
            <View className={styles.memberLevel} style={{ background: `${memberColor}33` }}>
              <Text style={{ color: memberColor }}>{userProfile.memberLevel}</Text>
            </View>
            <Text className={styles.phone}>{userProfile.phone}</Text>
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{userProfile.totalBookings}</Text>
            <Text className={styles.statLabel}>累计预约</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{userProfile.totalHours}h</Text>
            <Text className={styles.statLabel}>运动时长</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{userProfile.currentMonthBookings}</Text>
            <Text className={styles.statLabel}>本月预约</Text>
          </View>
        </View>
      </View>

      <Text className={styles.sectionTitle}>本月运动</Text>
      <View className={styles.quickStats}>
        <StatCard
          label='预约次数'
          value={userProfile.currentMonthBookings}
          unit='次'
          color='green'
          onClick={() => handleNavigate('/pages/statistics/index')}
        />
        <StatCard
          label='运动时长'
          value={userProfile.currentMonthHours}
          unit='小时'
          color='blue'
          onClick={() => handleNavigate('/pages/statistics/index')}
        />
      </View>

      <View className={styles.pointsCard}>
        <View className={styles.pointsInfo}>
          <Text className={styles.pointsLabel}>我的积分</Text>
          <Text className={styles.pointsValue}>{userProfile.points} 积分</Text>
        </View>
        <Button className={styles.pointsAction}>去兑换</Button>
      </View>

      <Text className={styles.sectionTitle}>我的服务</Text>

      <View className={styles.menuList}>
        {menuItems.map((item) => (
          <View
            key={item.title}
            className={styles.menuItem}
            onClick={() => handleNavigate(item.url)}
          >
            <View className={`${styles.menuIcon} ${styles[item.iconClass]}`}>
              <Text>{item.icon}</Text>
            </View>
            <View className={styles.menuContent}>
              <Text className={styles.menuTitle}>{item.title}</Text>
              <Text className={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default ProfilePage;
