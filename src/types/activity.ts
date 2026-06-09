export interface Activity {
  id: string;
  title: string;
  image: string;
  description: string;
  venueId: string;
  venueName: string;
  coach: string;
  coachAvatar: string;
  sport: string;
  level: '初级' | '中级' | '高级';
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  originalPrice?: number;
  capacity: number;
  enrolled: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'full';
  tags: string[];
  highlights: string[];
}

export interface ActivityEnrollment {
  id: string;
  activityId: string;
  activityTitle: string;
  enrollTime: string;
  status: 'enrolled' | 'cancelled' | 'completed';
  peopleCount: number;
}
