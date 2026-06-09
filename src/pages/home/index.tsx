import React, { useState, useMemo } from 'react';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Venue, SportType, SortType } from '@/types';
import { sportsCategories, sortOptions } from '@/data/venues';
import { useAppStore } from '@/store/useAppStore';
import VenueCard from '@/components/VenueCard';
import styles from './index.module.scss';

const HomePage: React.FC = () => {
  const {
    venues,
    selectedSport,
    selectedSort,
    searchKeyword,
    setSelectedSport,
    setSelectedSort,
    setSearchKeyword,
    setSelectedVenue
  } = useAppStore();

  const [localSearch, setLocalSearch] = useState('');

  const filteredVenues = useMemo(() => {
    let result = [...venues];

    if (selectedSport !== '全部') {
      result = result.filter((v) => v.sports.includes(selectedSport));
    }

    if (searchKeyword || localSearch) {
      const keyword = (searchKeyword || localSearch).toLowerCase();
      result = result.filter(
        (v) =>
          v.name.toLowerCase().includes(keyword) ||
          v.address.toLowerCase().includes(keyword) ||
          v.sports.some((s) => s.toLowerCase().includes(keyword))
      );
    }

    switch (selectedSort) {
      case '距离最近':
        result.sort((a, b) => a.distance - b.distance);
        break;
      case '价格最低':
        result.sort((a, b) => a.price - b.price);
        break;
      case '评分最高':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case '人气最高':
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
    }

    return result;
  }, [venues, selectedSport, selectedSort, searchKeyword, localSearch]);

  const hasPeakVenues = venues.some((v) => v.peakHours.length > 0);

  const handleSearchConfirm = () => {
    setSearchKeyword(localSearch);
    console.log('[HomePage] Search confirmed', { keyword: localSearch });
  };

  const handleQuickAction = (sport: string) => {
    setSelectedSport(sport);
    Taro.pageScrollTo({ scrollTop: 400, duration: 300 });
    console.log('[HomePage] Quick action selected', { sport });
  };

  const handleBookVenue = (venue: Venue) => {
    setSelectedVenue(venue);
    Taro.switchTab({ url: '/pages/calendar/index' });
    console.log('[HomePage] Book venue selected', { venueId: venue.id, venueName: venue.name });
  };

  const handlePullDownRefresh = () => {
    console.log('[HomePage] Pull down refresh triggered');
    setTimeout(() => {
      if (Taro.stopPullDownRefresh) {
        Taro.stopPullDownRefresh();
      }
      Taro.showToast({ title: '刷新成功', icon: 'success' });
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

  return (
    <View className={styles.pageContainer}>
      <View className={styles.header}>
        <Text className={styles.greeting}>你好，运动达人 👋</Text>
        <Text className={styles.subGreeting}>今天想做什么运动？</Text>

        <View className={styles.searchBar}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder='搜索场馆、运动项目'
            placeholderClass={styles.searchInput}
            value={localSearch}
            onInput={(e) => setLocalSearch(e.detail.value)}
            onConfirm={handleSearchConfirm}
          />
        </View>
      </View>

      <View className={styles.quickActions}>
        <View className={styles.actionItem} onClick={() => handleQuickAction('羽毛球')}>
          <View className={classnames(styles.actionIcon, styles.badminton)}>🏸</View>
          <Text className={styles.actionLabel}>羽毛球</Text>
        </View>
        <View className={styles.actionItem} onClick={() => handleQuickAction('篮球')}>
          <View className={classnames(styles.actionIcon, styles.basketball)}>🏀</View>
          <Text className={styles.actionLabel}>篮球</Text>
        </View>
        <View className={styles.actionItem} onClick={() => handleQuickAction('足球')}>
          <View className={classnames(styles.actionIcon, styles.football)}>⚽</View>
          <Text className={styles.actionLabel}>足球</Text>
        </View>
        <View className={styles.actionItem} onClick={() => handleQuickAction('网球')}>
          <View className={classnames(styles.actionIcon, styles.tennis)}>🎾</View>
          <Text className={styles.actionLabel}>网球</Text>
        </View>
      </View>

      {hasPeakVenues && (
        <View className={styles.peakWarning}>
          <Text className={styles.warningIcon}>⚠️</Text>
          <Text className={styles.warningText}>今日18:00-22:00为高峰时段，建议提前预约</Text>
        </View>
      )}

      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>运动项目</Text>
      </View>

      <ScrollView scrollX className={styles.filterBar} enhanced showScrollbar={false}>
        {sportsCategories.map((sport) => (
          <View
            key={sport}
            className={classnames(styles.filterItem, selectedSport === sport && styles.active)}
            onClick={() => {
              setSelectedSport(sport);
              console.log('[HomePage] Sport filter changed', { sport });
            }}
          >
            <Text className={styles.filterText}>{sport}</Text>
          </View>
        ))}
      </ScrollView>

      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>附近场馆</Text>
        <Text className={styles.sectionMore}>共 {filteredVenues.length} 个</Text>
      </View>

      <View className={styles.sortBar}>
        {sortOptions.map((sort) => (
          <View
            key={sort}
            className={styles.sortItem}
            onClick={() => {
              setSelectedSort(sort);
              console.log('[HomePage] Sort changed', { sort });
            }}
          >
            <Text
              className={classnames(styles.sortText, selectedSort === sort && styles.active)}
            >
              {sort}
            </Text>
            {selectedSort === sort && <Text className={styles.sortText}>▼</Text>}
          </View>
        ))}
      </View>

      <View className={styles.venueList}>
        {filteredVenues.length > 0 ? (
          filteredVenues.map((venue) => (
            <VenueCard key={venue.id} venue={venue} onBook={handleBookVenue} />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🏟️</Text>
            <Text className={styles.emptyText}>暂无符合条件的场馆</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default HomePage;
