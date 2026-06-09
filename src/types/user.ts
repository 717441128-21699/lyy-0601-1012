export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  totalBookings: number;
  totalHours: number;
  currentMonthBookings: number;
  currentMonthHours: number;
  favoriteCount: number;
  memberLevel: '普通会员' | '银卡会员' | '金卡会员' | '钻石会员';
  points: number;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  phone: string;
  avatar: string;
  age: number;
  gender: '男' | '女';
  totalBookings: number;
}

export interface UserReview {
  id: string;
  venueId: string;
  venueName: string;
  venueImage: string;
  rating: number;
  content: string;
  date: string;
  images?: string[];
}

export interface UserStat {
  date: string;
  sport: string;
  duration: number;
  venueName: string;
}
