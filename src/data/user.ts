import type { UserProfile, FamilyMember, UserReview, UserStat } from '@/types/user';

export const userProfile: UserProfile = {
  id: 'u1',
  name: '运动达人',
  avatar: 'https://picsum.photos/id/64/200/200',
  phone: '138****8888',
  totalBookings: 68,
  totalHours: 156,
  currentMonthBookings: 12,
  currentMonthHours: 28,
  favoriteCount: 3,
  memberLevel: '金卡会员',
  points: 2580
};

export const familyMembers: FamilyMember[] = [
  {
    id: 'fm1',
    name: '张小明',
    relation: '儿子',
    phone: '139****6666',
    avatar: 'https://picsum.photos/id/177/200/200',
    age: 12,
    gender: '男',
    totalBookings: 15
  },
  {
    id: 'fm2',
    name: '李华',
    relation: '妻子',
    phone: '137****5555',
    avatar: 'https://picsum.photos/id/338/200/200',
    age: 35,
    gender: '女',
    totalBookings: 28
  },
  {
    id: 'fm3',
    name: '张父',
    relation: '父亲',
    phone: '136****4444',
    avatar: 'https://picsum.photos/id/91/200/200',
    age: 62,
    gender: '男',
    totalBookings: 8
  }
];

export const myReviews: UserReview[] = [
  {
    id: 'ur1',
    venueId: 'v1',
    venueName: '阳光体育中心',
    venueImage: 'https://picsum.photos/id/1036/300/300',
    rating: 5,
    content: '场地设施很新，灯光效果很好，服务态度也不错。每次来都能订到场地，停车也方便。',
    date: '2026-06-08'
  },
  {
    id: 'ur2',
    venueId: 'v6',
    venueName: '挑战者篮球公园',
    venueImage: 'https://picsum.photos/id/3/300/300',
    rating: 4,
    content: '场地质量不错，就是周末人太多了。建议周中来，价格也便宜一些。',
    date: '2026-06-03'
  }
];

export const userStats: UserStat[] = [
  { date: '2026-06-01', sport: '羽毛球', duration: 2, venueName: '阳光体育中心' },
  { date: '2026-06-03', sport: '篮球', duration: 2, venueName: '挑战者篮球公园' },
  { date: '2026-06-05', sport: '游泳', duration: 1.5, venueName: '蓝洋游泳馆' },
  { date: '2026-06-06', sport: '网球', duration: 2, venueName: '精英网球俱乐部' },
  { date: '2026-06-08', sport: '羽毛球', duration: 2, venueName: '阳光体育中心' },
  { date: '2026-06-10', sport: '足球', duration: 2, venueName: '绿荫足球公园' }
];

export const memberLevelColors: Record<string, string> = {
  '普通会员': '#94A3B8',
  '银卡会员': '#94A3B8',
  '金卡会员': '#F59E0B',
  '钻石会员': '#22C55E'
};
