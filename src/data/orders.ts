import type { Order, CalendarDay } from '@/types/order';

export const orders: Order[] = [
  {
    id: 'o1',
    orderNo: '202606100001',
    venueId: 'v1',
    venueName: '阳光体育中心',
    courtId: 'c1',
    courtName: '羽毛球1号场',
    date: '2026-06-10',
    startTime: '19:00',
    endTime: '21:00',
    price: 160,
    status: 'confirmed',
    peopleCount: 4,
    payTime: '2026-06-08 14:30:00',
    qrCode: 'VENUE202606100001',
    hasReminder: true,
    isFamilyBooking: true,
    familyMemberIds: ['fm1', 'fm2'],
    familyMemberNames: ['张小明（儿子）', '李华（妻子）']
  },
  {
    id: 'o2',
    orderNo: '202606110002',
    venueId: 'v2',
    venueName: '绿荫足球公园',
    courtId: 'c4',
    courtName: '足球场1号',
    date: '2026-06-11',
    startTime: '18:00',
    endTime: '20:00',
    price: 800,
    status: 'pending',
    peopleCount: 22,
    hasReminder: false,
    isFamilyBooking: false
  },
  {
    id: 'o3',
    orderNo: '202606080003',
    venueId: 'v3',
    venueName: '精英网球俱乐部',
    courtId: 'c5',
    courtName: '网球场A区',
    date: '2026-06-08',
    startTime: '10:00',
    endTime: '12:00',
    price: 300,
    status: 'completed',
    peopleCount: 2,
    payTime: '2026-06-07 09:15:00',
    hasReminder: true,
    isFamilyBooking: false
  },
  {
    id: 'o4',
    orderNo: '202606050004',
    venueId: 'v4',
    venueName: '蓝洋游泳馆',
    courtId: 'c4',
    courtName: '游泳场',
    date: '2026-06-05',
    startTime: '19:00',
    endTime: '20:30',
    price: 160,
    status: 'cancelled',
    peopleCount: 3,
    cancelTime: '2026-06-05 15:00:00',
    hasReminder: true,
    isFamilyBooking: true,
    familyMemberIds: ['fm1', 'fm3'],
    familyMemberNames: ['张小明（儿子）', '张父（父亲）']
  },
  {
    id: 'o5',
    orderNo: '202606120005',
    venueId: 'v1',
    venueName: '阳光体育中心',
    courtId: 'c3',
    courtName: '篮球半场A',
    date: '2026-06-12',
    startTime: '20:00',
    endTime: '22:00',
    price: 400,
    status: 'confirmed',
    peopleCount: 6,
    payTime: '2026-06-09 16:45:00',
    qrCode: 'VENUE202606120005',
    hasReminder: true,
    isFamilyBooking: false
  },
  {
    id: 'o6',
    orderNo: '202606030006',
    venueId: 'v6',
    venueName: '挑战者篮球公园',
    courtId: 'c1',
    courtName: '全场1号',
    date: '2026-06-03',
    startTime: '19:00',
    endTime: '21:00',
    price: 320,
    status: 'completed',
    peopleCount: 10,
    payTime: '2026-06-02 11:20:00',
    hasReminder: true,
    isFamilyBooking: false
  }
];

export const generateCalendarDays = (): CalendarDay[] => {
  const days: CalendarDay[] = [];
  const today = new Date();
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dateStr = `${date.getFullYear()}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    
    days.push({
      date: dateStr,
      dayOfWeek: weekDays[date.getDay()],
      isToday: i === 0,
      isSelected: i === 0,
      hasAvailable: true,
      isPast: false
    });
  }
  
  return days;
};

export const orderStatusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: '#F59E0B' },
  confirmed: { text: '已确认', color: '#22C55E' },
  completed: { text: '已完成', color: '#3B82F6' },
  cancelled: { text: '已取消', color: '#94A3B8' },
  refunded: { text: '已退款', color: '#94A3B8' }
};
