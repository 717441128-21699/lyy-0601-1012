import { create } from 'zustand';
import type { Venue, Order, Activity, ActivityEnrollment, UserProfile, FamilyMember, UserReview, TimeSlot } from '@/types';
import { venues as mockVenues } from '@/data/venues';
import { orders as mockOrders } from '@/data/orders';
import { activities as mockActivities, myEnrollments as mockEnrollments } from '@/data/activities';
import { userProfile as mockProfile, familyMembers as mockFamily, myReviews as mockReviews } from '@/data/user';

interface AppState {
  venues: Venue[];
  orders: Order[];
  activities: Activity[];
  myEnrollments: ActivityEnrollment[];
  userProfile: UserProfile;
  familyMembers: FamilyMember[];
  myReviews: UserReview[];
  selectedSport: string;
  selectedSort: string;
  searchKeyword: string;
  selectedVenue: Venue | null;
  selectedTimeSlot: TimeSlot | null;
  peopleCount: number;
  toggleFavorite: (venueId: string) => void;
  setSelectedSport: (sport: string) => void;
  setSelectedSort: (sort: string) => void;
  setSearchKeyword: (keyword: string) => void;
  setSelectedVenue: (venue: Venue | null) => void;
  setSelectedTimeSlot: (slot: TimeSlot | null) => void;
  setPeopleCount: (count: number) => void;
  cancelOrder: (orderId: string) => void;
  rescheduleOrder: (orderId: string, newDate: string, newTime: string) => void;
  createBooking: (bookingData: any) => Promise<boolean>;
  enrollActivity: (activityId: string, peopleCount: number) => Promise<boolean>;
  cancelEnrollment: (enrollmentId: string) => void;
  addReview: (review: Omit<UserReview, 'id' | 'date'>) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id' | 'totalBookings'>) => void;
  removeFamilyMember: (memberId: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  venues: mockVenues,
  orders: mockOrders,
  activities: mockActivities,
  myEnrollments: mockEnrollments,
  userProfile: mockProfile,
  familyMembers: mockFamily,
  myReviews: mockReviews,
  selectedSport: '全部',
  selectedSort: '距离最近',
  searchKeyword: '',
  selectedVenue: null,
  selectedTimeSlot: null,
  peopleCount: 1,

  toggleFavorite: (venueId: string) => {
    console.log('[AppStore] toggleFavorite', { venueId });
    set((state) => ({
      venues: state.venues.map((v) =>
        v.id === venueId ? { ...v, isFavorite: !v.isFavorite } : v
      ),
      userProfile: {
        ...state.userProfile,
        favoriteCount: state.venues.find((v) => v.id === venueId)?.isFavorite
          ? state.userProfile.favoriteCount - 1
          : state.userProfile.favoriteCount + 1
      }
    }));
  },

  setSelectedSport: (sport: string) => {
    console.log('[AppStore] setSelectedSport', { sport });
    set({ selectedSport: sport });
  },

  setSelectedSort: (sort: string) => {
    console.log('[AppStore] setSelectedSort', { sort });
    set({ selectedSort: sort });
  },

  setSearchKeyword: (keyword: string) => {
    console.log('[AppStore] setSearchKeyword', { keyword });
    set({ searchKeyword: keyword });
  },

  setSelectedVenue: (venue: Venue | null) => {
    console.log('[AppStore] setSelectedVenue', { venueId: venue?.id });
    set({ selectedVenue: venue });
  },

  setSelectedTimeSlot: (slot: TimeSlot | null) => {
    console.log('[AppStore] setSelectedTimeSlot', { slotId: slot?.id });
    set({ selectedTimeSlot: slot });
  },

  setPeopleCount: (count: number) => {
    console.log('[AppStore] setPeopleCount', { count });
    set({ peopleCount: count });
  },

  cancelOrder: (orderId: string) => {
    console.log('[AppStore] cancelOrder', { orderId });
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'cancelled' as const, cancelTime: new Date().toISOString() } : o
      )
    }));
  },

  rescheduleOrder: (orderId: string, newDate: string, newTime: string) => {
    console.log('[AppStore] rescheduleOrder', { orderId, newDate, newTime });
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, date: newDate, startTime: newTime } : o
      )
    }));
  },

  createBooking: async (bookingData: any): Promise<boolean> => {
    console.log('[AppStore] createBooking', { bookingData });
    return new Promise((resolve) => {
      setTimeout(() => {
        const newOrder: Order = {
          id: `o${Date.now()}`,
          orderNo: `BK${Date.now()}`,
          venueId: bookingData.venueId,
          venueName: get().venues.find((v) => v.id === bookingData.venueId)?.name || '',
          courtId: bookingData.courtId,
          courtName: bookingData.courtName || '场地',
          date: bookingData.date,
          startTime: bookingData.startTime,
          endTime: bookingData.endTime,
          price: bookingData.price,
          status: 'confirmed',
          peopleCount: bookingData.peopleCount,
          payTime: new Date().toISOString(),
          qrCode: `VENUE${Date.now()}`,
          hasReminder: true,
          isFamilyBooking: bookingData.isFamilyBooking || false,
          familyMemberIds: bookingData.familyMemberIds
        };
        set((state) => ({
          orders: [newOrder, ...state.orders],
          userProfile: {
            ...state.userProfile,
            totalBookings: state.userProfile.totalBookings + 1,
            totalHours: state.userProfile.totalHours + 2,
            currentMonthBookings: state.userProfile.currentMonthBookings + 1,
            currentMonthHours: state.userProfile.currentMonthHours + 2
          }
        }));
        resolve(true);
      }, 500);
    });
  },

  enrollActivity: async (activityId: string, peopleCount: number): Promise<boolean> => {
    console.log('[AppStore] enrollActivity', { activityId, peopleCount });
    return new Promise((resolve) => {
      setTimeout(() => {
        const activity = get().activities.find((a) => a.id === activityId);
        if (activity && activity.enrolled < activity.capacity) {
          const newEnrollment: ActivityEnrollment = {
            id: `e${Date.now()}`,
            activityId,
            activityTitle: activity.title,
            enrollTime: new Date().toISOString(),
            status: 'enrolled',
            peopleCount
          };
          set((state) => ({
            myEnrollments: [newEnrollment, ...state.myEnrollments],
            activities: state.activities.map((a) =>
              a.id === activityId ? { ...a, enrolled: a.enrolled + peopleCount } : a
            )
          }));
          resolve(true);
        } else {
          resolve(false);
        }
      }, 500);
    });
  },

  cancelEnrollment: (enrollmentId: string) => {
    console.log('[AppStore] cancelEnrollment', { enrollmentId });
    set((state) => ({
      myEnrollments: state.myEnrollments.map((e) =>
        e.id === enrollmentId ? { ...e, status: 'cancelled' as const } : e
      )
    }));
  },

  addReview: (review: Omit<UserReview, 'id' | 'date'>) => {
    console.log('[AppStore] addReview', { venueId: review.venueId });
    const newReview: UserReview = {
      ...review,
      id: `r${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    set((state) => ({
      myReviews: [newReview, ...state.myReviews]
    }));
  },

  addFamilyMember: (member: Omit<FamilyMember, 'id' | 'totalBookings'>) => {
    console.log('[AppStore] addFamilyMember', { name: member.name });
    const newMember: FamilyMember = {
      ...member,
      id: `fm${Date.now()}`,
      totalBookings: 0
    };
    set((state) => ({
      familyMembers: [...state.familyMembers, newMember]
    }));
  },

  removeFamilyMember: (memberId: string) => {
    console.log('[AppStore] removeFamilyMember', { memberId });
    set((state) => ({
      familyMembers: state.familyMembers.filter((m) => m.id !== memberId)
    }));
  }
}));
