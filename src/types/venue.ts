export interface Venue {
  id: string;
  name: string;
  image: string;
  address: string;
  distance: number;
  rating: number;
  reviewCount: number;
  openTime: string;
  closeTime: string;
  sports: string[];
  facilities: string[];
  price: number;
  isFavorite: boolean;
  peakHours: string[];
  waitListCount: number;
}

export interface Court {
  id: string;
  venueId: string;
  name: string;
  sport: string;
  price: number;
  isIndoor: boolean;
  capacity: number;
  image: string;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  price: number;
  isPeak: boolean;
}

export interface Review {
  id: string;
  venueId: string;
  userName: string;
  rating: number;
  content: string;
  date: string;
  images?: string[];
}

export type SportType = '全部' | '羽毛球' | '篮球' | '足球' | '网球' | '乒乓球' | '游泳' | '健身';
export type SortType = '距离最近' | '价格最低' | '评分最高' | '人气最高';
