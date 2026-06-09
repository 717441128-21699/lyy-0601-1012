import React, { useState, useMemo } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import type { Order } from '@/types';
import { formatDate, getStatusColor, getStatusText, formatPrice } from '@/utils';
import { useAppStore } from '@/store/useAppStore';
import RescheduleModal from '@/components/RescheduleModal';
import ReviewModal from '@/components/ReviewModal';
import styles from './index.module.scss';

interface OrderCardProps {
  order: Order;
}

const OrderCard: React.FC<OrderCardProps> = ({ order }) => {
  const { cancelOrder, rescheduleOrder, addReview, venues, getFamilyMembersByIds } = useAppStore();
  const [showReschedule, setShowReschedule] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const statusColor = getStatusColor(order.status);
  const statusText = getStatusText(order.status);

  const venue = useMemo(() => {
    return venues.find((v) => v.id === order.venueId);
  }, [order.venueId, venues]);

  const familyMemberDisplayNames = useMemo(() => {
    if (!order) return [];
    if (order.familyMemberNames && order.familyMemberNames.length > 0) {
      return order.familyMemberNames;
    }
    if (order.familyMemberIds && order.familyMemberIds.length > 0) {
      const members = getFamilyMembersByIds(order.familyMemberIds);
      return members.map((m) => `${m.name}（${m.relation}）`);
    }
    return [];
  }, [order, getFamilyMembersByIds]);

  const canShowQr = order.status === 'confirmed';
  const canReschedule = order.status === 'confirmed';
  const canCancel = order.status === 'confirmed' || order.status === 'pending';
  const canReview = order.status === 'completed' && !order.reviewId;

  const handleCardClick = () => {
    Taro.navigateTo({
      url: `/pages/order-detail/index?id=${order.id}`
    });
  };

  const handleShowQrCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canShowQr) {
      Taro.showToast({ title: '该订单无法入场', icon: 'none' });
      return;
    }
    Taro.navigateTo({
      url: `/pages/order-detail/index?id=${order.id}&showQr=true`
    });
    console.log('[OrderCard] Show QR code', { orderId: order.id });
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canCancel) return;
    
    Taro.showModal({
      title: '确认取消',
      content: '确定要取消这个预约吗？取消后将无法恢复。',
      success: (res) => {
        if (res.confirm) {
          cancelOrder(order.id);
          Taro.showToast({ title: '已取消预约', icon: 'success' });
          console.log('[OrderCard] Order cancelled', { orderId: order.id });
        }
      }
    });
  };

  const handleReschedule = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canReschedule) return;
    setShowReschedule(true);
    console.log('[OrderCard] Open reschedule', { orderId: order.id });
  };

  const handleRescheduleConfirm = (newDate: string, newStartTime: string, newEndTime: string) => {
    const success = rescheduleOrder({
      orderId: order.id,
      newDate,
      newStartTime,
      newEndTime
    });
    if (success) {
      Taro.showToast({ title: '改期成功', icon: 'success' });
      setShowReschedule(false);
      console.log('[OrderCard] Reschedule success', { orderId: order.id, newDate, newStartTime });
    } else {
      Taro.showToast({ title: '改期失败', icon: 'error' });
    }
  };

  const handleRescheduleCancel = () => {
    setShowReschedule(false);
    console.log('[OrderCard] Reschedule cancelled, original order unchanged');
  };

  const handleReview = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canReview) return;
    setShowReview(true);
    console.log('[OrderCard] Open review', { orderId: order.id });
  };

  const handleReviewConfirm = (rating: number, content: string) => {
    if (!venue) {
      Taro.showToast({ title: '场馆信息不存在', icon: 'error' });
      return;
    }

    const success = addReview({
      orderId: order.id,
      venueId: venue.id,
      venueName: venue.name,
      venueImage: venue.image,
      rating,
      content
    });

    if (success) {
      Taro.showToast({ title: '评价成功', icon: 'success' });
      setShowReview(false);
      console.log('[OrderCard] Review success', { orderId: order.id, rating });
    } else {
      Taro.showToast({ title: '评价失败', icon: 'error' });
    }
  };

  const handleReviewCancel = () => {
    setShowReview(false);
    console.log('[OrderCard] Review cancelled');
  };

  return (
    <View className={styles.orderCard} onClick={handleCardClick}>
      <View className={styles.header}>
        <View className={styles.leftHeader}>
          <Text className={styles.venueName}>{order.venueName}</Text>
          {order.isFamilyBooking && familyMemberDisplayNames.length > 0 && (
            <View className={styles.familyTag}>
              <Text className={styles.familyTagText}>
                👨‍👩‍👧 {familyMemberDisplayNames.join('、')}
              </Text>
            </View>
          )}
        </View>
        <Text className={styles.status} style={{ color: statusColor }}>{statusText}</Text>
      </View>

      <View className={styles.info}>
        <View className={styles.infoRow}>
          <Text className={styles.label}>场地</Text>
          <Text className={styles.value}>{order.courtName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.label}>日期</Text>
          <View className={styles.dateValue}>
            <Text className={styles.value}>{formatDate(order.date, 'MM月DD日')}</Text>
            {order.originalDate && (
              <Text className={styles.originalTime}>
                原{formatDate(order.originalDate, 'MM月DD日')}
              </Text>
            )}
          </View>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.label}>时间</Text>
          <Text className={styles.value}>{order.startTime} - {order.endTime}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.label}>人数</Text>
          <Text className={styles.value}>{order.peopleCount}人</Text>
        </View>
      </View>

      <View className={styles.footer}>
        <Text className={styles.price}>{formatPrice(order.price)}</Text>
        <View className={styles.actions}>
          {order.status === 'confirmed' && (
            <>
              <Button className={styles.qrBtn} onClick={handleShowQrCode}>
                入场码
              </Button>
              <Button className={styles.rescheduleBtn} onClick={handleReschedule}>
                改期
              </Button>
              <Button className={styles.cancelBtn} onClick={handleCancel}>
                取消
              </Button>
            </>
          )}
          {order.status === 'pending' && (
            <>
              <Button className={styles.cancelBtn} onClick={handleCancel}>
                取消
              </Button>
              <Button className={styles.payBtn}>
                去支付
              </Button>
            </>
          )}
          {order.status === 'completed' && !order.reviewId && (
            <Button className={styles.reviewBtn} onClick={handleReview}>
              去评价
            </Button>
          )}
          {order.status === 'completed' && order.reviewId && (
            <View className={styles.reviewedTag}>
              <Text className={styles.reviewedText}>已评价</Text>
            </View>
          )}
        </View>
      </View>

      <RescheduleModal
        visible={showReschedule}
        order={order}
        onConfirm={handleRescheduleConfirm}
        onCancel={handleRescheduleCancel}
      />

      <ReviewModal
        visible={showReview}
        order={order}
        onConfirm={handleReviewConfirm}
        onCancel={handleReviewCancel}
      />
    </View>
  );
};

export default OrderCard;
