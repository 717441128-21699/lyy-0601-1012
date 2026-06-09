import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Order, CalendarDay, TimeSlot } from '@/types';
import { generateCalendarDays } from '@/data/orders';
import { formatDate, getWeekDay } from '@/utils';
import { useAppStore } from '@/store/useAppStore';
import styles from './index.module.scss';

interface RescheduleModalProps {
  visible: boolean;
  order: Order | null;
  onConfirm: (newDate: string, newStartTime: string, newEndTime: string) => void;
  onCancel: () => void;
}

const RescheduleModal: React.FC<RescheduleModalProps> = ({ visible, order, onConfirm, onCancel }) => {
  const { getAvailableTimeSlots } = useAppStore();
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>(generateCalendarDays());
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);

  useEffect(() => {
    if (visible) {
      const days = generateCalendarDays();
      setCalendarDays(days);
      const firstAvailable = days.find((d) => !d.isPast);
      if (firstAvailable) {
        setSelectedDate(firstAvailable.date);
        setCalendarDays((prev) =>
          prev.map((d) => ({ ...d, isSelected: d.date === firstAvailable.date }))
        );
      }
      setSelectedTimeSlot(null);
    }
  }, [visible]);

  const availableTimeSlots = useMemo(() => {
    if (!order || !selectedDate) return [];
    return getAvailableTimeSlots(order.venueId, order.courtId, selectedDate);
  }, [order, selectedDate, getAvailableTimeSlots]);

  const currentMonth = useMemo(() => {
    return selectedDate ? formatDate(selectedDate, 'YYYY年MM月') : '';
  }, [selectedDate]);

  const canConfirm = useMemo(() => {
    return selectedDate && selectedTimeSlot && selectedTimeSlot.status !== 'fullyBooked';
  }, [selectedDate, selectedTimeSlot]);

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setCalendarDays((prev) =>
      prev.map((d) => ({ ...d, isSelected: d.date === date }))
    );
    setSelectedTimeSlot(null);
    console.log('[RescheduleModal] Date selected', { date });
  };

  const handleTimeSlotSelect = (slot: TimeSlot) => {
    if (slot.status === 'fullyBooked') {
      Taro.showToast({ title: '该时段已约满', icon: 'none' });
      return;
    }
    setSelectedTimeSlot(slot);
    console.log('[RescheduleModal] Time slot selected', { slotId: slot.id });
  };

  const handleConfirm = () => {
    if (!canConfirm || !order || !selectedTimeSlot) return;
    
    const currentSlots = getAvailableTimeSlots(order.venueId, order.courtId, selectedDate);
    const currentSlot = currentSlots.find((s) => s.id === selectedTimeSlot.id);
    
    if (!currentSlot || currentSlot.status === 'fullyBooked') {
      Taro.showToast({ title: '该时段已被占用，请重新选择', icon: 'none' });
      setSelectedTimeSlot(null);
      return;
    }
    
    Taro.showModal({
      title: '确认改期',
      content: `确定要将预约改到 ${formatDate(selectedDate, 'MM月DD日')} ${selectedTimeSlot.startTime}-${selectedTimeSlot.endTime} 吗？`,
      success: (res) => {
        if (res.confirm) {
          const latestSlots = getAvailableTimeSlots(order.venueId, order.courtId, selectedDate);
          const latestSlot = latestSlots.find((s) => s.id === selectedTimeSlot.id);
          
          if (!latestSlot || latestSlot.status === 'fullyBooked') {
            Taro.showToast({ title: '该时段已被占用，请重新选择', icon: 'none' });
            setSelectedTimeSlot(null);
            return;
          }
          
          onConfirm(selectedDate, selectedTimeSlot.startTime, selectedTimeSlot.endTime);
          console.log('[RescheduleModal] Confirmed reschedule', { orderId: order.id, newDate: selectedDate });
        }
      }
    });
  };

  const handleCancel = () => {
    console.log('[RescheduleModal] Cancelled');
    onCancel();
  };

  if (!visible || !order) return null;

  return (
    <View className={styles.mask} onClick={handleCancel}>
      <View className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <View className={styles.header}>
          <Text className={styles.title}>改期预约</Text>
          <Text className={styles.subtitle}>选择新的日期和时段</Text>
        </View>

        <View className={styles.currentInfo}>
          <Text className={styles.currentLabel}>原预约信息</Text>
          <Text className={styles.currentValue}>
            {formatDate(order.date, 'MM月DD日')} {order.startTime}-{order.endTime}
          </Text>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>{currentMonth}</Text>
          <ScrollView className={styles.calendarScroll} scrollX>
            <View className={styles.calendarContainer}>
              {calendarDays.map((day) => (
                <View
                  key={day.date}
                  className={classnames(
                    styles.calendarDay,
                    day.isSelected && styles.selected,
                    day.isPast && styles.past
                  )}
                  onClick={() => !day.isPast && handleDateSelect(day.date)}
                >
                    <Text className={styles.dayOfWeek}>{getWeekDay(day.date)}</Text>
                    <Text className={styles.dayOfMonth}>{formatDate(day.date, 'DD')}</Text>
                    {day.isToday && <View className={styles.todayDot} />}
                  </View>
              ))}
            </View>
          </ScrollView>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>选择时段</Text>
          <View className={styles.timeSlotGrid}>
            {availableTimeSlots.map((slot) => (
              <View
                key={slot.id}
                className={classnames(
                  styles.timeSlot,
                  selectedTimeSlot?.id === slot.id && styles.selectedSlot,
                  slot.status === 'fullyBooked' && styles.fullyBooked,
                  slot.isPeak && styles.peak
                )}
                onClick={() => handleTimeSlotSelect(slot)}
              >
                <Text className={styles.timeText}>{slot.startTime}</Text>
                <Text className={styles.timeText}>-</Text>
                <Text className={styles.timeText}>{slot.endTime}</Text>
                <Text className={styles.priceText}>¥{slot.price}</Text>
                {slot.isPeak && <Text className={styles.peakTag}>高峰</Text>}
                {slot.status === 'fullyBooked' && <Text className={styles.fullyBookedText}>已满</Text>}
              </View>
            ))}
          </View>
        </View>

        <View className={styles.footer}>
          <Button className={styles.cancelBtn} onClick={handleCancel}>
            取消
          </Button>
          <Button 
            className={classnames(styles.confirmBtn, !canConfirm && styles.disabled)} 
            disabled={!canConfirm}
            onClick={handleConfirm}
          >
            确认改期
          </Button>
        </View>
      </View>
    </View>
  );
};

export default RescheduleModal;
