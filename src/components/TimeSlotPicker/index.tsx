import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { TimeSlot } from '@/types';
import { formatPrice } from '@/utils';
import styles from './index.module.scss';

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedSlotId?: string;
  onSelect: (slot: TimeSlot) => void;
}

const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({ slots, selectedSlotId, onSelect }) => {
  return (
    <View className={styles.pickerContainer}>
      <Text className={styles.title}>选择时段</Text>
      <View className={styles.slotsGrid}>
        {slots.map((slot) => (
          <View
            key={slot.id}
            className={classnames(
              styles.slotItem,
              !slot.isAvailable && styles.disabled,
              selectedSlotId === slot.id && styles.selected,
              slot.isPeak && styles.peak
            )}
            onClick={() => slot.isAvailable && onSelect(slot)}
          >
            <Text className={styles.timeRange}>{slot.startTime}-{slot.endTime}</Text>
            <Text className={styles.price}>{formatPrice(slot.price)}</Text>
            {slot.isPeak && (
              <View className={styles.peakTag}>
                <Text className={styles.peakText}>高峰</Text>
              </View>
            )}
            {!slot.isAvailable && (
              <Text className={styles.disabledText}>已约满</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

export default TimeSlotPicker;
