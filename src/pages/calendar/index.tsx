import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import type { TimeSlot, FamilyMember, CalendarDay } from '@/types';
import { generateCalendarDays } from '@/data/orders';
import { useAppStore } from '@/store/useAppStore';
import TimeSlotPicker from '@/components/TimeSlotPicker';
import { formatDate, getWeekDay, formatPrice } from '@/utils';
import styles from './index.module.scss';

const CalendarPage: React.FC = () => {
  const { selectedVenue, selectedTimeSlot, peopleCount, familyMembers, setSelectedTimeSlot, setPeopleCount, createBooking, setSelectedVenue, getFamilyMembersByIds, getAvailableTimeSlots, addToWaitList, waitLists } = useAppStore();

  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>(generateCalendarDays());
  const [selectedDate, setSelectedDate] = useState<string>(calendarDays[0]?.date || '');
  const [selectedFamilyMembers, setSelectedFamilyMembers] = useState<string[]>([]);

  useDidShow(() => {
    const stored = Taro.getStorageSync('selectedFamilyMembers');
    if (stored && Array.isArray(stored) && stored.length > 0) {
      setSelectedFamilyMembers(stored);
      Taro.removeStorageSync('selectedFamilyMembers');
      console.log('[CalendarPage] Loaded selected family members from storage', { stored });
    }
  });

  const selectedFamilyNames = useMemo(() => {
    return getFamilyMembersByIds(selectedFamilyMembers).map((m) => `${m.name}（${m.relation}）`);
  }, [selectedFamilyMembers, getFamilyMembersByIds]);

  const currentMonth = useMemo(() => {
    return formatDate(selectedDate, 'YYYY年MM月');
  }, [selectedDate]);

  const availableTimeSlots = useMemo(() => {
    if (!selectedVenue || !selectedDate) return [];
    return getAvailableTimeSlots(selectedVenue.id, 'c1', selectedDate);
  }, [selectedVenue, selectedDate, getAvailableTimeSlots]);

  const totalPrice = useMemo(() => {
    if (!selectedTimeSlot) return 0;
    return selectedTimeSlot.price * peopleCount;
  }, [selectedTimeSlot, peopleCount]);

  const canBook = useMemo(() => {
    return selectedVenue && selectedTimeSlot && peopleCount > 0 && selectedTimeSlot.status !== 'fullyBooked';
  }, [selectedVenue, selectedTimeSlot, peopleCount]);

  const canWaitList = useMemo(() => {
    if (!selectedVenue || !selectedTimeSlot || peopleCount <= 0) return false;
    if (selectedTimeSlot.status !== 'fullyBooked') return false;
    
    const alreadyWaiting = waitLists.some((w) =>
      w.venueId === selectedVenue.id &&
      w.date === selectedDate &&
      w.startTime === selectedTimeSlot.startTime &&
      w.status === 'waiting'
    );
    return !alreadyWaiting;
  }, [selectedVenue, selectedTimeSlot, peopleCount, selectedDate, waitLists]);

  const isInWaitList = useMemo(() => {
    if (!selectedVenue || !selectedTimeSlot) return false;
    return waitLists.some((w) =>
      w.venueId === selectedVenue.id &&
      w.date === selectedDate &&
      w.startTime === selectedTimeSlot.startTime &&
      w.status === 'waiting'
    );
  }, [selectedVenue, selectedTimeSlot, selectedDate, waitLists]);

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setCalendarDays((prev) =>
      prev.map((d) => ({ ...d, isSelected: d.date === date }))
    );
    setSelectedTimeSlot(null);
    console.log('[CalendarPage] Date selected', { date });
  };

  const handlePeopleChange = (delta: number) => {
    const newCount = Math.max(1, Math.min(20, peopleCount + delta));
    setPeopleCount(newCount);
  };

  const handleTimeSlotSelect = (slot: TimeSlot) => {
    setSelectedTimeSlot(slot);
    console.log('[CalendarPage] Time slot selected', { slotId: slot.id, time: `${slot.startTime}-${slot.endTime}` });
  };

  const handleFamilyMemberToggle = (memberId: string) => {
    setSelectedFamilyMembers((prev) => {
      const isSelected = prev.includes(memberId);
      if (isSelected) {
        return prev.filter((id) => id !== memberId);
      } else {
        return [...prev, memberId];
      }
    });
  };

  const handleChangeVenue = () => {
    Taro.switchTab({ url: '/pages/home/index' });
  };

  const handleManageFamily = () => {
    Taro.showActionSheet({
      itemList: ['管理家庭成员', '选择家庭成员'],
      success: (res) => {
        if (res.tapIndex === 0) {
          Taro.navigateTo({ url: '/pages/family-members/index' });
        } else if (res.tapIndex === 1) {
          Taro.setStorageSync('preSelectedFamilyMembers', selectedFamilyMembers);
          Taro.navigateTo({ url: '/pages/family-members/index?select=true' });
        }
      }
    });
  };

  const handleBooking = async () => {
    if (!canBook) return;

    Taro.showModal({
      title: '确认预约',
      content: `确认预约 ${selectedVenue!.name}，${formatDate(selectedDate, 'MM月DD日')} ${selectedTimeSlot!.startTime}-${selectedTimeSlot!.endTime}，共${peopleCount}人？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const success = await createBooking({
              venueId: selectedVenue!.id,
              courtId: 'c1',
              courtName: '主场地',
              date: selectedDate,
              startTime: selectedTimeSlot!.startTime,
              endTime: selectedTimeSlot!.endTime,
              price: totalPrice,
              peopleCount,
              isFamilyBooking: selectedFamilyMembers.length > 0,
              familyMemberIds: selectedFamilyMembers,
              familyMemberNames: selectedFamilyNames
            });

            if (success) {
              Taro.showToast({ title: '预约成功', icon: 'success' });
              setSelectedTimeSlot(null);
              setSelectedFamilyMembers([]);
              console.log('[CalendarPage] Booking created successfully');
              setTimeout(() => {
                Taro.switchTab({ url: '/pages/orders/index' });
              }, 1500);
            } else {
              Taro.showToast({ title: '预约失败', icon: 'error' });
            }
          } catch (error) {
            console.error('[CalendarPage] Booking error', error);
            Taro.showToast({ title: '预约失败', icon: 'error' });
          }
        }
      }
    });
  };

  const handleWaitList = () => {
    if (!canWaitList || !selectedVenue || !selectedTimeSlot) return;

    Taro.showModal({
      title: '加入候补',
      content: `确定要加入 ${selectedVenue.name} ${formatDate(selectedDate, 'MM月DD日')} ${selectedTimeSlot.startTime}-${selectedTimeSlot.endTime} 的候补吗？如有空场我们会第一时间通知您。`,
      success: (res) => {
        if (res.confirm) {
          const success = addToWaitList({
            venueId: selectedVenue.id,
            venueName: selectedVenue.name,
            courtId: 'c1',
            courtName: '主场地',
            date: selectedDate,
            startTime: selectedTimeSlot.startTime,
            endTime: selectedTimeSlot.endTime,
            peopleCount,
            isFamilyBooking: selectedFamilyMembers.length > 0,
            familyMemberIds: selectedFamilyMembers,
            familyMemberNames: selectedFamilyNames
          });

          if (success) {
            Taro.showToast({ title: '已加入候补', icon: 'success' });
            console.log('[CalendarPage] Wait list added successfully');
          } else {
            Taro.showToast({ title: '加入候补失败', icon: 'error' });
          }
        }
      }
    });
  };

  const handlePullDownRefresh = () => {
    console.log('[CalendarPage] Pull down refresh triggered');
    setTimeout(() => {
      setCalendarDays(generateCalendarDays());
      if (Taro.stopPullDownRefresh) {
        Taro.stopPullDownRefresh();
      }
    }, 1000);
  };

  React.useEffect(() => {
    if (Taro.onPullDownRefresh && Taro.offPullDownRefresh) {
      Taro.onPullDownRefresh(handlePullDownRefresh);
      return () => {
        Taro.offPullDownRefresh(handlePullDownRefresh);
      };
    }
  }, []);

  if (!selectedVenue) {
    return (
      <View className={styles.pageContainer}>
        <View className={styles.emptyVenue}>
          <Text className={styles.emptyIcon}>🏟️</Text>
          <Text className={styles.emptyText}>请先选择场馆</Text>
          <Button className={styles.selectVenueBtn} onClick={handleChangeVenue}>
            去选择场馆
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.pageContainer}>
      <View className={styles.venueSelector}>
        <Text className={styles.venueLabel}>已选场馆</Text>
        <View className={styles.venueInfo}>
          <Text className={styles.venueName}>{selectedVenue.name}</Text>
          <Button className={styles.changeBtn} onClick={handleChangeVenue}>
            更换
          </Button>
        </View>
        <Text className={styles.venueLabel} style={{ marginTop: '16rpx' }}>
          营业时间：{selectedVenue.openTime} - {selectedVenue.closeTime}
        </Text>
      </View>

      <View className={styles.calendarSection}>
        <View className={styles.calendarHeader}>
          <Text className={styles.monthText}>{currentMonth}</Text>
        </View>

        <View className={styles.legend}>
          <View className={styles.legendItem}>
            <View className={classnames(styles.legendDot, styles.available)} />
            <Text className={styles.legendText}>可约</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={classnames(styles.legendDot, styles.peak)} />
            <Text className={styles.legendText}>高峰</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={classnames(styles.legendDot, styles.unavailable)} />
            <Text className={styles.legendText}>已满</Text>
          </View>
        </View>

        <ScrollView scrollX className={styles.daysContainer} enhanced showScrollbar={false}>
          {calendarDays.map((day) => (
            <View
              key={day.date}
              className={classnames(
                styles.dayItem,
                day.isSelected && styles.selected,
                day.isPast && styles.disabled
              )}
              onClick={() => !day.isPast && handleDateSelect(day.date)}
            >
              <Text className={styles.dayWeek}>
                {day.isToday ? '今天' : day.dayOfWeek}
              </Text>
              <Text className={styles.dayDate}>
                {formatDate(day.date, 'DD')}
              </Text>
              <View
                className={classnames(
                  styles.dayStatus,
                  day.hasAvailable ? (day.date <= '2026-06-12' ? styles.peak : styles.available) : styles.unavailable
                )}
              />
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.peopleSelector}>
        <View className={styles.selectorRow}>
          <Text className={styles.selectorLabel}>同行人数</Text>
          <View className={styles.counter}>
            <Button
              className={styles.counterBtn}
              onClick={() => handlePeopleChange(-1)}
              disabled={peopleCount <= 1}
            >
              -
            </Button>
            <Text className={styles.counterValue}>{peopleCount}</Text>
            <Button
              className={styles.counterBtn}
              onClick={() => handlePeopleChange(1)}
              disabled={peopleCount >= 20}
            >
              +
            </Button>
          </View>
        </View>
      </View>

      <View className={styles.familySelector}>
        <View className={styles.familyHeader}>
          <Text className={styles.familyTitle}>家庭成员</Text>
          <Text className={styles.manageBtn} onClick={handleManageFamily}>管理</Text>
        </View>
        <ScrollView scrollX className={styles.familyList} enhanced showScrollbar={false}>
          {familyMembers.map((member) => (
            <View
              key={member.id}
              className={classnames(
                styles.familyMember,
                selectedFamilyMembers.includes(member.id) && styles.selected
              )}
              onClick={() => handleFamilyMemberToggle(member.id)}
            >
              <View
                className={styles.memberAvatar}
                style={{ backgroundImage: `url(${member.avatar})`, backgroundSize: 'cover' }}
              />
              <Text className={styles.memberName}>{member.name}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.timeSlotsSection}>
        <TimeSlotPicker
          slots={availableTimeSlots}
          selectedSlotId={selectedTimeSlot?.id}
          onSelect={handleTimeSlotSelect}
        />
      </View>

      {selectedTimeSlot && (
        <View className={styles.bookingSummary}>
          <Text className={styles.summaryTitle}>预约信息</Text>
          <View className={styles.summaryRow}>
            <Text className={styles.summaryLabel}>日期</Text>
            <Text className={styles.summaryValue}>
              {formatDate(selectedDate, 'MM月DD日')} {getWeekDay(selectedDate)}
            </Text>
          </View>
          <View className={styles.summaryRow}>
            <Text className={styles.summaryLabel}>时间</Text>
            <Text className={styles.summaryValue}>
              {selectedTimeSlot.startTime} - {selectedTimeSlot.endTime}
            </Text>
          </View>
          <View className={styles.summaryRow}>
            <Text className={styles.summaryLabel}>人数</Text>
            <Text className={styles.summaryValue}>{peopleCount}人</Text>
          </View>
          {selectedFamilyMembers.length > 0 && (
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel}>家庭成员</Text>
              <Text className={styles.summaryValue}>
                {selectedFamilyMembers.length}人
              </Text>
            </View>
          )}
          {selectedTimeSlot.isPeak && (
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel} style={{ color: '#F59E0B' }}>高峰时段</Text>
              <Text className={styles.summaryValue} style={{ color: '#F59E0B' }}>价格上浮</Text>
            </View>
          )}
          <View className={classnames(styles.summaryRow, styles.summaryTotal)}>
            <Text className={styles.summaryLabel}>总计</Text>
            <Text className={styles.totalPrice}>{formatPrice(totalPrice)}</Text>
          </View>
        </View>
      )}

      <View className={styles.bottomBar}>
        <View className={styles.priceInfo}>
          <Text className={styles.priceLabel}>合计</Text>
          <Text className={styles.priceValue}>{formatPrice(totalPrice)}</Text>
        </View>
        {selectedTimeSlot && selectedTimeSlot.status === 'fullyBooked' ? (
          <Button
            className={classnames(styles.bookBtn, styles.waitListBtn)}
            disabled={!canWaitList}
            onClick={handleWaitList}
          >
            {isInWaitList ? '已在候补中' : '加入候补'}
          </Button>
        ) : (
          <Button
            className={styles.bookBtn}
            disabled={!canBook}
            onClick={handleBooking}
          >
            确认预约
          </Button>
        )}
      </View>
    </View>
  );
};

export default CalendarPage;
