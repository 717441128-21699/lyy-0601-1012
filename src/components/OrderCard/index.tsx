import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import type { Order } from '@/types';
import { formatDate, getStatusColor, getStatusText, formatPrice } from '@/utils';
import { useAppStore } from '@/store/useAppStore';
import styles from './index.module.scss';

interface OrderCardProps {
  order: Order;
}

const OrderCard: React.FC<OrderCardProps> = ({ order }) => {
  const cancelOrder = useAppStore((state) => state.cancelOrder);

  const statusColor = getStatusColor(order.status);
  const statusText = getStatusText(order.status);

  const handleCardClick = () => {
    Taro.navigateTo({
      url: `/pages/order-detail/index?id=${order.id}`
    });
  };

  const handleShowQrCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    Taro.navigateTo({
      url: `/pages/order-detail/index?id=${order.id}&showQr=true`
    });
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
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
    Taro.showToast({ title: '改期功能开发中', icon: 'none' });
  };

  return (
    <View className={styles.orderCard} onClick={handleCardClick}>
      <View className={styles.header}>
        <Text className={styles.venueName}>{order.venueName}</Text>
        <Text className={styles.status} style={{ color: statusColor }}>{statusText}</Text>
      </View>

      <View className={styles.info}>
        <View className={styles.infoRow}>
          <Text className={styles.label}>场地</Text>
          <Text className={styles.value}>{order.courtName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.label}>日期</Text>
          <Text className={styles.value}>{formatDate(order.date, 'MM月DD日')}</Text>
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
          {order.status === 'completed' && (
            <Button className={styles.reviewBtn}>
              去评价
            </Button>
          )}
        </View>
      </View>
    </View>
  );
};

export default OrderCard;
