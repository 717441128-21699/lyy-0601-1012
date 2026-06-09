import React, { useState, useMemo } from 'react';
import { View, Text, Image, Button, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, getStatusColor, getStatusText, formatPrice, generateStars } from '@/utils';
import styles from './index.module.scss';

const OrderDetailPage: React.FC = () => {
  const router = useRouter();
  const orderId = router.params.id;
  const showQr = router.params.showQr === 'true';

  const { getOrderById, getFamilyMembersByIds, rescheduleOrder, cancelOrder, addReview, venues } = useAppStore();
  const order = useMemo(() => getOrderById(orderId || ''), [orderId, getOrderById]);
  
  const [qrVisible, setQrVisible] = useState(showQr);
  const [showReschedule, setShowReschedule] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');

  const venue = useMemo(() => {
    if (!order) return null;
    return venues.find((v) => v.id === order.venueId);
  }, [order, venues]);

  const familyMembers = useMemo(() => {
    if (!order?.familyMemberIds) return [];
    return getFamilyMembersByIds(order.familyMemberIds);
  }, [order, getFamilyMembersByIds]);

  const statusColor = order ? getStatusColor(order.status) : '#64748B';
  const statusText = order ? getStatusText(order.status) : '';

  const canShowQr = order?.status === 'confirmed';
  const canReschedule = order?.status === 'confirmed';
  const canCancel = order?.status === 'confirmed' || order?.status === 'pending';
  const canReview = order?.status === 'completed' && !order.reviewId;

  const handleShowQr = () => {
    if (!canShowQr) {
      Taro.showToast({ title: '该订单无法入场', icon: 'none' });
      return;
    }
    setQrVisible(true);
    console.log('[OrderDetail] Show QR code', { orderId });
  };

  const handleCloseQr = () => {
    setQrVisible(false);
  };

  const handleReschedule = () => {
    if (!canReschedule) return;
    setShowReschedule(true);
    console.log('[OrderDetail] Open reschedule', { orderId });
  };

  const handleRescheduleConfirm = (newDate: string, newStartTime: string, newEndTime: string) => {
    if (!order) return;
    const success = rescheduleOrder({
      orderId: order.id,
      newDate,
      newStartTime,
      newEndTime
    });
    if (success) {
      Taro.showToast({ title: '改期成功', icon: 'success' });
      setShowReschedule(false);
      console.log('[OrderDetail] Reschedule success', { orderId, newDate, newStartTime });
    } else {
      Taro.showToast({ title: '改期失败', icon: 'error' });
    }
  };

  const handleCancel = () => {
    if (!canCancel || !order) return;
    Taro.showModal({
      title: '确认取消',
      content: '确定要取消这个预约吗？取消后将无法恢复。',
      success: (res) => {
        if (res.confirm) {
          cancelOrder(order.id);
          Taro.showToast({ title: '已取消预约', icon: 'success' });
          console.log('[OrderDetail] Order cancelled', { orderId: order.id });
        }
      }
    });
  };

  const handleReview = () => {
    if (!canReview) return;
    setShowReview(true);
    console.log('[OrderDetail] Open review', { orderId });
  };

  const handleReviewConfirm = () => {
    if (!order || !venue) return;
    
    if (rating === 0) {
      Taro.showToast({ title: '请选择评分', icon: 'none' });
      return;
    }
    if (!reviewContent.trim()) {
      Taro.showToast({ title: '请填写评价内容', icon: 'none' });
      return;
    }

    const success = addReview({
      orderId: order.id,
      venueId: venue.id,
      venueName: venue.name,
      venueImage: venue.image,
      rating,
      content: reviewContent.trim()
    });

    if (success) {
      Taro.showToast({ title: '评价成功', icon: 'success' });
      setShowReview(false);
      setRating(5);
      setReviewContent('');
      console.log('[OrderDetail] Review success', { orderId: order.id, rating });
    } else {
      Taro.showToast({ title: '评价失败', icon: 'error' });
    }
  };

  const handleBack = () => {
    Taro.navigateBack();
  };

  if (!order) {
    return (
      <View className={styles.pageContainer}>
        <Text className={styles.emptyText}>订单不存在</Text>
        <Button className={styles.backBtn} onClick={handleBack}>返回</Button>
      </View>
    );
  }

  return (
    <View className={styles.pageContainer}>
      <View className={styles.header}>
        <View className={styles.backBtn} onClick={handleBack}>
          <Text className={styles.backIcon}>←</Text>
        </View>
        <Text className={styles.title}>订单详情</Text>
        <View className={styles.placeholder} />
      </View>

      <ScrollView className={styles.content} scrollY>
        <View className={styles.statusCard}>
          <Text className={styles.statusText} style={{ color: statusColor }}>{statusText}</Text>
          {order.hasReminder && order.status === 'confirmed' && (
            <View className={styles.reminderTag}>
              <Text className={styles.reminderText}>⏰ 已开启开场提醒</Text>
            </View>
          )}
        </View>

        {qrVisible && canShowQr && (
          <View className={styles.qrSection}>
            <View className={styles.qrCard}>
              <Text className={styles.qrTitle}>入场二维码</Text>
              <Text className={styles.qrSubtitle}>请在场馆扫码入场</Text>
              <View className={styles.qrCode}>
                <View className={styles.qrPattern}>
                  {Array.from({ length: 20 }).map((_, i) => (
                    <View key={i} className={styles.qrRow}>
                      {Array.from({ length: 20 }).map((_, j) => (
                        <View
                          key={j}
                          className={classnames(
                            styles.qrCell,
                            (i * 7 + j * 13) % 3 !== 0 && styles.qrCellFilled
                          )}
                        />
                      ))}
                    </View>
                  ))}
                </View>
                <Text className={styles.qrNumber}>NO. {order.qrCode || order.orderNo}</Text>
              </View>
              <Button className={styles.closeQrBtn} onClick={handleCloseQr}>收起二维码</Button>
            </View>
          </View>
        )}

        <View className={styles.infoCard}>
          <Text className={styles.cardTitle}>预约信息</Text>
          
          <View className={styles.venueInfo}>
            <Image className={styles.venueImage} src={venue?.image || ''} mode='aspectFill' />
            <View className={styles.venueDetail}>
              <Text className={styles.venueName}>{order.venueName}</Text>
              <Text className={styles.venueAddress}>{venue?.address || ''}</Text>
              {venue?.rating && (
                <View className={styles.ratingRow}>
                  <Text className={styles.stars}>{generateStars(venue.rating)}</Text>
                  <Text className={styles.ratingValue}>{venue.rating}</Text>
                  <Text className={styles.reviewCount}>({venue?.reviewCount || 0}条评价)</Text>
                </View>
              )}
            </View>
          </View>

          <View className={styles.infoList}>
            <View className={styles.infoRow}>
              <Text className={styles.label}>场地</Text>
              <Text className={styles.value}>{order.courtName}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.label}>日期</Text>
              <Text className={styles.value}>{formatDate(order.date, 'YYYY年MM月DD日')}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.label}>时间</Text>
              <Text className={styles.value}>{order.startTime} - {order.endTime}</Text>
            </View>
            {order.originalDate && (
              <View className={styles.infoRow}>
                <Text className={styles.label}>原时间</Text>
                <Text className={classnames(styles.value, styles.originalTime)}>
                  {formatDate(order.originalDate, 'MM月DD日')} {order.originalStartTime}-{order.originalEndTime}
                  <Text className={styles.rescheduleTag}>（已改期{order.rescheduleCount}次）</Text>
                </Text>
              </View>
            )}
            <View className={styles.infoRow}>
              <Text className={styles.label}>人数</Text>
              <Text className={styles.value}>{order.peopleCount}人</Text>
            </View>
            {familyMembers.length > 0 && (
              <View className={styles.infoRow}>
                <Text className={styles.label}>家庭成员</Text>
                <View className={styles.familyList}>
                  {familyMembers.map((member) => (
                    <View key={member.id} className={styles.familyTag}>
                      <Text className={styles.familyName}>{member.name}（{member.relation}）</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>

        <View className={styles.infoCard}>
          <Text className={styles.cardTitle}>订单信息</Text>
          <View className={styles.infoList}>
            <View className={styles.infoRow}>
              <Text className={styles.label}>订单编号</Text>
              <Text className={styles.value}>{order.orderNo}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.label}>支付时间</Text>
              <Text className={styles.value}>{order.payTime ? formatDate(order.payTime, 'YYYY-MM-DD HH:mm') : '-'}</Text>
            </View>
            {order.cancelTime && (
              <View className={styles.infoRow}>
                <Text className={styles.label}>取消时间</Text>
                <Text className={styles.value}>{formatDate(order.cancelTime, 'YYYY-MM-DD HH:mm')}</Text>
              </View>
            )}
            <View className={styles.infoRow}>
              <Text className={styles.label}>订单金额</Text>
              <Text className={classnames(styles.value, styles.price)}>{formatPrice(order.price)}</Text>
            </View>
          </View>
        </View>

        {order.reviewId && (
          <View className={styles.infoCard}>
            <Text className={styles.cardTitle}>我的评价</Text>
            <View className={styles.reviewInfo}>
              <Text className={styles.reviewRating}>{generateStars(rating)} {rating}.0</Text>
              <Text className={styles.reviewContent}>感谢您的评价！</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View className={styles.footer}>
        {canShowQr && !qrVisible && (
          <Button className={styles.qrBtn} onClick={handleShowQr}>
            入场码
          </Button>
        )}
        {canReschedule && !showReschedule && (
          <Button className={styles.rescheduleBtn} onClick={handleReschedule}>
            改期
          </Button>
        )}
        {canCancel && (
          <Button className={styles.cancelBtn} onClick={handleCancel}>
            取消预约
          </Button>
        )}
        {canReview && !showReview && (
          <Button className={styles.reviewBtn} onClick={handleReview}>
            去评价
          </Button>
        )}
      </View>

      {showReschedule && (
        <View className={styles.modalMask} onClick={() => setShowReschedule(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>改期功能</Text>
            <Text className={styles.modalTip}>请返回订单列表，点击订单卡片的"改期"按钮进行改期操作</Text>
            <Button className={styles.modalBtn} onClick={() => setShowReschedule(false)}>我知道了</Button>
          </View>
        </View>
      )}

      {showReview && (
        <View className={styles.modalMask} onClick={() => setShowReview(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>评价功能</Text>
            <Text className={styles.modalTip}>请返回订单列表，点击订单卡片的"去评价"按钮进行评价操作</Text>
            <Button className={styles.modalBtn} onClick={() => setShowReview(false)}>我知道了</Button>
          </View>
        </View>
      )}
    </View>
  );
};

export default OrderDetailPage;
