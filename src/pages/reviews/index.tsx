import React from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, generateStars } from '@/utils';
import styles from './index.module.scss';

const ReviewsPage: React.FC = () => {
  const { myReviews } = useAppStore();

  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View className={styles.pageContainer}>
      <View className={styles.header}>
        <View className={styles.backBtn} onClick={handleBack}>
          <Text className={styles.backIcon}>←</Text>
        </View>
        <Text className={styles.title}>我的评价</Text>
        <View className={styles.placeholder} />
      </View>

      <View className={styles.statsCard}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{myReviews.length}</Text>
          <Text className={styles.statLabel}>总评价</Text>
        </View>
        <View className={styles.statDivider} />
        <View className={styles.statItem}>
          <Text className={styles.statValue}>
            {myReviews.length > 0 
              ? (myReviews.reduce((sum, r) => sum + r.rating, 0) / myReviews.length).toFixed(1)
              : '0.0'
            }
          </Text>
          <Text className={styles.statLabel}>平均评分</Text>
        </View>
      </View>

      <ScrollView className={styles.reviewList} scrollY>
        {myReviews.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>⭐</Text>
            <Text className={styles.emptyText}>暂无评价</Text>
            <Text className={styles.emptyTip}>完成运动后可以对场地进行评价哦</Text>
          </View>
        ) : (
          myReviews.map((review) => (
            <View key={review.id} className={styles.reviewCard}>
              <View className={styles.reviewHeader}>
                <Image className={styles.venueImage} src={review.venueImage} mode='aspectFill' />
                <View className={styles.venueInfo}>
                  <Text className={styles.venueName}>{review.venueName}</Text>
                  <View className={styles.ratingRow}>
                    <Text className={styles.stars}>{generateStars(review.rating)}</Text>
                    <Text className={styles.ratingValue}>{review.rating}.0</Text>
                  </View>
                </View>
              </View>
              
              <Text className={styles.reviewContent}>{review.content}</Text>
              
              <View className={styles.reviewFooter}>
                <Text className={styles.reviewDate}>{formatDate(review.date, 'YYYY年MM月DD日')}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default ReviewsPage;
