import React from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Venue } from '@/types';
import { formatDistance, formatRating, formatPrice } from '@/utils';
import { useAppStore } from '@/store/useAppStore';
import styles from './index.module.scss';

interface VenueCardProps {
  venue: Venue;
  onBook?: (venue: Venue) => void;
}

const VenueCard: React.FC<VenueCardProps> = ({ venue, onBook }) => {
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(venue.id);
    Taro.showToast({
      title: venue.isFavorite ? '已取消收藏' : '收藏成功',
      icon: 'success'
    });
  };

  const handleBookClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onBook) {
      onBook(venue);
    }
  };

  const handleCardClick = () => {
    Taro.navigateTo({
      url: `/pages/venue-detail/index?id=${venue.id}`
    });
  };

  return (
    <View className={styles.venueCard} onClick={handleCardClick}>
      <View className={styles.imageWrapper}>
        <Image
          className={styles.venueImage}
          src={venue.image}
          mode='aspectFill'
          onError={(e) => console.error('[VenueCard] Image load error', e.detail)}
        />
        {venue.peakHours.length > 0 && (
          <View className={styles.peakTag}>
            <Text className={styles.peakText}>高峰时段</Text>
          </View>
        )}
        {venue.waitListCount > 0 && (
          <View className={styles.waitTag}>
            <Text className={styles.waitText}>候补 {venue.waitListCount}人</Text>
          </View>
        )}
      </View>

      <View className={styles.content}>
        <View className={styles.header}>
          <Text className={styles.venueName}>{venue.name}</Text>
          <View
            className={classnames(styles.favoriteBtn, venue.isFavorite && styles.active)}
            onClick={handleFavoriteClick}
          >
            <Text className={styles.favoriteIcon}>{venue.isFavorite ? '♥' : '♡'}</Text>
          </View>
        </View>

        <View className={styles.infoRow}>
          <Text className={styles.rating}>
            <Text className={styles.star}>★</Text> {formatRating(venue.rating)}
          </Text>
          <Text className={styles.reviewCount}>({venue.reviewCount}条评价)</Text>
          <Text className={styles.distance}>{formatDistance(venue.distance)}</Text>
        </View>

        <View className={styles.addressRow}>
          <Text className={styles.address}>📍 {venue.address}</Text>
        </View>

        <View className={styles.sportTags}>
          {venue.sports.slice(0, 4).map((sport) => (
            <View key={sport} className={styles.sportTag}>
              <Text className={styles.sportTagText}>{sport}</Text>
            </View>
          ))}
        </View>

        <View className={styles.footer}>
          <View className={styles.priceWrapper}>
            <Text className={styles.price}>{formatPrice(venue.price)}</Text>
            <Text className={styles.priceUnit}>/小时</Text>
          </View>
          <Button
            className={styles.bookBtn}
            onClick={handleBookClick}
          >
            立即预约
          </Button>
        </View>
      </View>
    </View>
  );
};

export default VenueCard;
