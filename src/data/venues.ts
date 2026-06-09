import type { Venue, Court, TimeSlot, Review } from '@/types/venue';

export const venues: Venue[] = [
  {
    id: 'v1',
    name: '阳光体育中心',
    image: 'https://picsum.photos/id/1036/750/500',
    address: '朝阳区建国路88号',
    distance: 0.8,
    rating: 4.8,
    reviewCount: 256,
    openTime: '08:00',
    closeTime: '22:00',
    sports: ['羽毛球', '篮球', '乒乓球', '健身'],
    facilities: ['停车场', '更衣室', 'WiFi', '器材租赁'],
    price: 60,
    isFavorite: true,
    peakHours: ['18:00-20:00', '20:00-22:00'],
    waitListCount: 5
  },
  {
    id: 'v2',
    name: '绿荫足球公园',
    image: 'https://picsum.photos/id/1039/750/500',
    address: '海淀区中关村大街100号',
    distance: 2.3,
    rating: 4.9,
    reviewCount: 189,
    openTime: '09:00',
    closeTime: '23:00',
    sports: ['足球', '篮球'],
    facilities: ['停车场', '休息区', '饮水站'],
    price: 400,
    isFavorite: false,
    peakHours: ['17:00-19:00', '19:00-21:00'],
    waitListCount: 12
  },
  {
    id: 'v3',
    name: '精英网球俱乐部',
    image: 'https://picsum.photos/id/1044/750/500',
    address: '西城区金融街50号',
    distance: 3.5,
    rating: 4.7,
    reviewCount: 128,
    openTime: '07:00',
    closeTime: '22:00',
    sports: ['网球'],
    facilities: ['停车场', '更衣室', '教练服务', '器材店'],
    price: 150,
    isFavorite: true,
    peakHours: ['08:00-10:00', '18:00-20:00'],
    waitListCount: 8
  },
  {
    id: 'v4',
    name: '蓝洋游泳馆',
    image: 'https://picsum.photos/id/1015/750/500',
    address: '东城区王府井大街200号',
    distance: 1.5,
    rating: 4.6,
    reviewCount: 312,
    openTime: '06:00',
    closeTime: '22:00',
    sports: ['游泳', '健身'],
    facilities: ['停车场', '更衣室', '淋浴', '教练服务'],
    price: 80,
    isFavorite: false,
    peakHours: ['07:00-09:00', '19:00-21:00'],
    waitListCount: 3
  },
  {
    id: 'v5',
    name: '飞翔羽毛球馆',
    image: 'https://picsum.photos/id/1018/750/500',
    address: '丰台区南三环西路168号',
    distance: 4.2,
    rating: 4.5,
    reviewCount: 167,
    openTime: '08:00',
    closeTime: '23:00',
    sports: ['羽毛球', '乒乓球'],
    facilities: ['停车场', '休息区', '器材租赁', 'WiFi'],
    price: 50,
    isFavorite: false,
    peakHours: ['19:00-21:00', '21:00-23:00'],
    waitListCount: 6
  },
  {
    id: 'v6',
    name: '挑战者篮球公园',
    image: 'https://picsum.photos/id/3/750/500',
    address: '朝阳区三里屯路19号',
    distance: 2.8,
    rating: 4.9,
    reviewCount: 421,
    openTime: '10:00',
    closeTime: '24:00',
    sports: ['篮球'],
    facilities: ['停车场', '休息区', '篮球架', '灯光球场'],
    price: 80,
    isFavorite: true,
    peakHours: ['17:00-19:00', '19:00-21:00', '21:00-23:00'],
    waitListCount: 15
  },
  {
    id: 'v7',
    name: '绿洲健身中心',
    image: 'https://picsum.photos/id/1/750/500',
    address: '海淀区学院路38号',
    distance: 5.1,
    rating: 4.7,
    reviewCount: 289,
    openTime: '06:00',
    closeTime: '23:00',
    sports: ['健身', '游泳'],
    facilities: ['停车场', '更衣室', '淋浴', '私教服务'],
    price: 120,
    isFavorite: false,
    peakHours: ['12:00-14:00', '18:00-20:00'],
    waitListCount: 2
  },
  {
    id: 'v8',
    name: '星河乒乓球俱乐部',
    image: 'https://picsum.photos/id/8/750/500',
    address: '西城区展览路58号',
    distance: 3.9,
    rating: 4.6,
    reviewCount: 98,
    openTime: '09:00',
    closeTime: '22:00',
    sports: ['乒乓球'],
    facilities: ['休息区', '器材租赁', '教练服务'],
    price: 40,
    isFavorite: false,
    peakHours: ['18:00-20:00', '20:00-22:00'],
    waitListCount: 0
  }
];

export const courts: Court[] = [
  {
    id: 'c1',
    venueId: 'v1',
    name: '羽毛球1号场',
    sport: '羽毛球',
    price: 60,
    isIndoor: true,
    capacity: 4,
    image: 'https://picsum.photos/id/1/300/300'
  },
  {
    id: 'c2',
    venueId: 'v1',
    name: '羽毛球2号场',
    sport: '羽毛球',
    price: 60,
    isIndoor: true,
    capacity: 4,
    image: 'https://picsum.photos/id/2/300/300'
  },
  {
    id: 'c3',
    venueId: 'v1',
    name: '篮球半场A',
    sport: '篮球',
    price: 200,
    isIndoor: true,
    capacity: 6,
    image: 'https://picsum.photos/id/3/300/300'
  },
  {
    id: 'c4',
    venueId: 'v2',
    name: '足球场1号',
    sport: '足球',
    price: 400,
    isIndoor: false,
    capacity: 22,
    image: 'https://picsum.photos/id/1039/300/300'
  },
  {
    id: 'c5',
    venueId: 'v3',
    name: '网球场A区',
    sport: '网球',
    price: 150,
    isIndoor: false,
    capacity: 4,
    image: 'https://picsum.photos/id/1044/300/300'
  }
];

export const timeSlots: TimeSlot[] = [
  { id: 't1', startTime: '08:00', endTime: '09:00', isAvailable: true, price: 50, isPeak: false },
  { id: 't2', startTime: '09:00', endTime: '10:00', isAvailable: true, price: 50, isPeak: false },
  { id: 't3', startTime: '10:00', endTime: '11:00', isAvailable: true, price: 50, isPeak: false },
  { id: 't4', startTime: '11:00', endTime: '12:00', isAvailable: false, price: 50, isPeak: false },
  { id: 't5', startTime: '12:00', endTime: '13:00', isAvailable: true, price: 55, isPeak: false },
  { id: 't6', startTime: '13:00', endTime: '14:00', isAvailable: true, price: 55, isPeak: false },
  { id: 't7', startTime: '14:00', endTime: '15:00', isAvailable: true, price: 55, isPeak: false },
  { id: 't8', startTime: '15:00', endTime: '16:00', isAvailable: false, price: 60, isPeak: false },
  { id: 't9', startTime: '16:00', endTime: '17:00', isAvailable: true, price: 60, isPeak: false },
  { id: 't10', startTime: '17:00', endTime: '18:00', isAvailable: true, price: 70, isPeak: true },
  { id: 't11', startTime: '18:00', endTime: '19:00', isAvailable: true, price: 80, isPeak: true },
  { id: 't12', startTime: '19:00', endTime: '20:00', isAvailable: false, price: 80, isPeak: true },
  { id: 't13', startTime: '20:00', endTime: '21:00', isAvailable: true, price: 80, isPeak: true },
  { id: 't14', startTime: '21:00', endTime: '22:00', isAvailable: true, price: 70, isPeak: true },
  { id: 't15', startTime: '22:00', endTime: '23:00', isAvailable: true, price: 60, isPeak: false }
];

export const reviews: Review[] = [
  {
    id: 'r1',
    venueId: 'v1',
    userName: '运动达人',
    rating: 5,
    content: '场地很新，灯光效果很好，服务态度也不错。周末人比较多，建议提前预约。',
    date: '2026-06-08'
  },
  {
    id: 'r2',
    venueId: 'v1',
    userName: '羽毛球爱好者',
    rating: 4,
    content: '场地不错，就是价格有点贵。更衣室也挺干净的。',
    date: '2026-06-05'
  },
  {
    id: 'r3',
    venueId: 'v1',
    userName: '周末战士',
    rating: 5,
    content: '设施齐全，停车方便，每次来都能订到场地。强烈推荐！',
    date: '2026-06-02'
  }
];

export const sportsCategories = ['全部', '羽毛球', '篮球', '足球', '网球', '乒乓球', '游泳', '健身'];

export const sortOptions = ['距离最近', '价格最低', '评分最高', '人气最高'];
