export interface Order {
  id: string;
  orderNo: string;
  venueId: string;
  venueName: string;
  courtId: string;
  courtName: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  status: OrderStatus;
  peopleCount: number;
  payTime?: string;
  cancelTime?: string;
  qrCode?: string;
  hasReminder: boolean;
  isFamilyBooking: boolean;
  familyMemberIds?: string[];
  familyMemberNames?: string[];
  originalDate?: string;
  originalStartTime?: string;
  originalEndTime?: string;
  rescheduleCount?: number;
  reviewId?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'refunded';

export interface CalendarDay {
  date: string;
  dayOfWeek: string;
  isToday: boolean;
  isSelected: boolean;
  hasAvailable: boolean;
  isPast: boolean;
}

export interface BookingForm {
  venueId: string;
  courtId: string;
  date: string;
  timeSlotId: string;
  peopleCount: number;
  familyMemberIds: string[];
  remark?: string;
}
