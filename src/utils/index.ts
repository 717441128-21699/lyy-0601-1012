import dayjs from 'dayjs';

export const formatDistance = (distance: number): string => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m`;
  }
  return `${distance.toFixed(1)}km`;
};

export const formatRating = (rating: number): string => {
  return rating.toFixed(1);
};

export const formatPrice = (price: number): string => {
  return `¥${price}`;
};

export const formatDate = (dateStr: string, format: string = 'YYYY-MM-DD'): string => {
  return dayjs(dateStr).format(format);
};

export const getWeekDay = (dateStr: string): string => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return days[dayjs(dateStr).day()];
};

export const isToday = (dateStr: string): boolean => {
  return dayjs(dateStr).isSame(dayjs(), 'day');
};

export const isTomorrow = (dateStr: string): boolean => {
  return dayjs(dateStr).isSame(dayjs().add(1, 'day'), 'day');
};

export const generateStars = (rating: number): string => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  return '★'.repeat(fullStars) + (hasHalfStar ? '☆' : '');
};

export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: '#F59E0B',
    confirmed: '#22C55E',
    completed: '#3B82F6',
    cancelled: '#94A3B8',
    refunded: '#94A3B8',
    upcoming: '#3B82F6',
    ongoing: '#22C55E',
    full: '#EF4444'
  };
  return colorMap[status] || '#64748B';
};

export const getStatusText = (status: string): string => {
  const textMap: Record<string, string> = {
    pending: '待支付',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消',
    refunded: '已退款',
    upcoming: '即将开始',
    ongoing: '进行中',
    full: '已满员',
    enrolled: '已报名'
  };
  return textMap[status] || status;
};

export const calculateDuration = (startTime: string, endTime: string): number => {
  const start = dayjs(`2000-01-01 ${startTime}`);
  const end = dayjs(`2000-01-01 ${endTime}`);
  return end.diff(start, 'hour', true);
};

export const isPeakHour = (time: string, peakHours: string[]): boolean => {
  return peakHours.some((peak) => {
    const [peakStart, peakEnd] = peak.split('-');
    return time >= peakStart && time < peakEnd;
  });
};

export const generateRandomId = (): string => {
  return Math.random().toString(36).substring(2, 15);
};
