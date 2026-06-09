import React, { useState } from 'react';
import { View, Text, Button, Textarea, Mask } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Order } from '@/types';
import styles from './index.module.scss';

interface ReviewModalProps {
  visible: boolean;
  order: Order | null;
  onConfirm: (rating: number, content: string) => void;
  onCancel: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ visible, order, onConfirm, onCancel }) => {
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = hoverRating || rating;

  const handleStarClick = (star: number) => {
    setRating(star);
    console.log('[ReviewModal] Rating selected', { star });
  };

  const handleStarHover = (star: number) => {
    setHoverRating(star);
  };

  const handleStarLeave = () => {
    setHoverRating(0);
  };

  const handleContentChange = (e: any) => {
    setContent(e.detail.value);
  };

  const handleConfirm = () => {
    if (!order) return;
    
    if (rating === 0) {
      Taro.showToast({ title: '请选择评分', icon: 'none' });
      return;
    }
    
    if (!content.trim()) {
      Taro.showToast({ title: '请填写评价内容', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '确认提交',
      content: '确定要提交评价吗？提交后无法修改。',
      success: (res) => {
        if (res.confirm) {
          onConfirm(rating, content.trim());
          console.log('[ReviewModal] Confirmed review', { orderId: order.id, rating, content });
        }
      }
    });
  };

  const handleCancel = () => {
    setRating(5);
    setContent('');
    setHoverRating(0);
    console.log('[ReviewModal] Cancelled');
    onCancel();
  };

  const getRatingText = (r: number) => {
    const texts = ['', '很差', '较差', '一般', '满意', '非常满意'];
    return texts[r] || '';
  };

  if (!visible || !order) return null;

  return (
    <Mask className={styles.mask} onClick={handleCancel}>
      <View className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <View className={styles.header}>
          <Text className={styles.title}>评价场地</Text>
          <Text className={styles.subtitle}>{order.venueName} - {order.courtName}</Text>
        </View>

        <View className={styles.ratingSection}>
          <Text className={styles.sectionLabel}>服务评分</Text>
          <View className={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <View
                key={star}
                className={styles.starWrapper}
                onClick={() => handleStarClick(star)}
                onMouseEnter={() => handleStarHover(star)}
                onMouseLeave={handleStarLeave}
              >
                <Text className={classnames(
                  styles.star,
                  star <= displayRating && styles.starActive
                )}>
                  ★
                </Text>
              </View>
            ))}
            <Text className={styles.ratingText}>{getRatingText(displayRating)}</Text>
          </View>
          <Text className={styles.ratingValue}>{displayRating}.0 分</Text>
        </View>

        <View className={styles.contentSection}>
          <Text className={styles.sectionLabel}>评价内容</Text>
          <Textarea
            className={styles.textarea}
            placeholder='分享您的运动体验，帮助其他用户选择合适的场地...'
            value={content}
            onInput={handleContentChange}
            maxlength={500}
            autoHeight
          />
          <Text className={styles.charCount}>{content.length}/500</Text>
        </View>

        <View className={styles.tagsSection}>
          <Text className={styles.sectionLabel}>快捷标签</Text>
          <View className={styles.tagsRow}>
            {['场地干净', '设施完善', '价格实惠', '交通便利', '服务热情', '光线充足'].map((tag) => (
              <View
                key={tag}
                className={classnames(styles.tag, content.includes(tag) && styles.tagActive)}
                onClick={() => {
                  const newContent = content.includes(tag) 
                    ? content.replace(tag, '').trim()
                    : content ? `${content} ${tag}` : tag;
                  setContent(newContent);
                }}
              >
                <Text className={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.footer}>
          <Button className={styles.cancelBtn} onClick={handleCancel}>
            取消
          </Button>
          <Button className={styles.confirmBtn} onClick={handleConfirm}>
            提交评价
          </Button>
        </View>
      </View>
    </Mask>
  );
};

export default ReviewModal;
