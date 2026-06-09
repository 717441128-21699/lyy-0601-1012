import React from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Activity } from '@/types';
import { formatPrice, getStatusColor, getStatusText, formatDate } from '@/utils';
import { useAppStore } from '@/store/useAppStore';
import styles from './index.module.scss';

interface ActivityCardProps {
  activity: Activity;
  onEnroll?: (activity: Activity) => void;
}

const ActivityCard: React.FC<ActivityCardProps> = ({ activity, onEnroll }) => {
  const { enrollActivity, myEnrollments, cancelEnrollment } = useAppStore();

  const isEnrolled = myEnrollments.some(
    (e) => e.activityId === activity.id && e.status === 'enrolled'
  );
  const enrollment = myEnrollments.find(
    (e) => e.activityId === activity.id && e.status === 'enrolled'
  );

  const statusColor = getStatusColor(activity.status);
  const statusText = isEnrolled ? '已报名' : getStatusText(activity.status);
  const progress = Math.round((activity.enrolled / activity.capacity) * 100);

  const handleCardClick = () => {
    Taro.navigateTo({
      url: `/pages/activity-detail/index?id=${activity.id}`
    });
  };

  const handleEnroll = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEnrolled) {
      Taro.showModal({
        title: '取消报名',
        content: '确定要取消报名这个活动吗？',
        success: async (res) => {
          if (res.confirm && enrollment) {
            cancelEnrollment(enrollment.id);
            Taro.showToast({ title: '已取消报名', icon: 'success' });
            console.log('[ActivityCard] Enrollment cancelled', { activityId: activity.id });
          }
        }
      });
      return;
    }
    if (activity.status === 'full') {
      Taro.showToast({ title: '活动已满员', icon: 'none' });
      return;
    }
    if (onEnroll) {
      onEnroll(activity);
    } else {
      Taro.showModal({
        title: '确认报名',
        content: `确定要报名"${activity.title}"吗？`,
        success: async (res) => {
          if (res.confirm) {
            const success = await enrollActivity(activity.id, 1);
            if (success) {
              Taro.showToast({ title: '报名成功', icon: 'success' });
              console.log('[ActivityCard] Enrolled successfully', { activityId: activity.id });
            } else {
              Taro.showToast({ title: '报名失败，您可能已报名', icon: 'error' });
            }
          }
        }
      });
    }
  };

  return (
    <View className={styles.activityCard} onClick={handleCardClick}>
      <View className={styles.imageWrapper}>
        <Image
          className={styles.activityImage}
          src={activity.image}
          mode='aspectFill'
          onError={(e) => console.error('[ActivityCard] Image load error', e.detail)}
        />
        <View className={styles.levelTag}>
          <Text className={styles.levelText}>{activity.level}</Text>
        </View>
      </View>

      <View className={styles.content}>
        <Text className={styles.title}>{activity.title}</Text>

        <View className={styles.coachRow}>
          <Image className={styles.coachAvatar} src={activity.coachAvatar} mode='aspectFill' />
          <Text className={styles.coachName}>{activity.coach}</Text>
          <Text className={styles.sportName}>{activity.sport}</Text>
        </View>

        <View className={styles.infoRow}>
          <Text className={styles.infoItem}>📍 {activity.venueName}</Text>
        </View>

        <View className={styles.infoRow}>
          <Text className={styles.infoItem}>📅 {formatDate(activity.date, 'MM月DD日')} {activity.startTime}-{activity.endTime}</Text>
        </View>

        <View className={styles.progressWrapper}>
          <View className={styles.progressBar}>
            <View className={styles.progressFill} style={{ width: `${progress}%` }} />
          </View>
          <Text className={styles.progressText}>{activity.enrolled}/{activity.capacity}人</Text>
        </View>

        <View className={styles.tags}>
          {activity.tags.slice(0, 3).map((tag) => (
            <View key={tag} className={styles.tag}>
              <Text className={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View className={styles.footer}>
          <View className={styles.priceWrapper}>
            <Text className={styles.price}>{formatPrice(activity.price)}</Text>
            {activity.originalPrice && (
              <Text className={styles.originalPrice}>{formatPrice(activity.originalPrice)}</Text>
            )}
          </View>
          <View className={styles.rightSection}>
            <Text className={styles.status} style={{ color: isEnrolled ? '$color-primary' : statusColor }}>{statusText}</Text>
            <Button
              className={classnames(
                styles.enrollBtn,
                isEnrolled && styles.enrolledBtn
              )}
              disabled={activity.status === 'full' && !isEnrolled}
              onClick={handleEnroll}
            >
              {isEnrolled ? '取消报名' : activity.status === 'full' ? '已满员' : '立即报名'}
            </Button>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ActivityCard;
