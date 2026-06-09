import { create } from 'zustand';
import type { Venue, Order, Activity, ActivityEnrollment, UserProfile, FamilyMember, UserReview, TimeSlot, WaitListRecord } from '@/types';
import { venues as mockVenues } from '@/data/venues';
import { orders as mockOrders } from '@/data/orders';
import { activities as mockActivities, myEnrollments as mockEnrollments } from '@/data/activities';
import { userProfile as mockProfile, familyMembers as mockFamily, myReviews as mockReviews } from '@/data/user';
import { generateRandomId } from '@/utils';
import { timeSlots } from '@/data/venues';

interface RescheduleData {
  orderId: string;
  newDate: string;
  newStartTime: string;
  newEndTime: string;
}

interface ReviewData {
  orderId: string;
  venueId: string;
  venueName: string;
  venueImage: string;
  rating: number;
  content: string;
}

interface AppState {
  venues: Venue[];
  orders: Order[];
  activities: Activity[];
  myEnrollments: ActivityEnrollment[];
  userProfile: UserProfile;
  familyMembers: FamilyMember[];
  myReviews: UserReview[];
  waitLists: WaitListRecord[];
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
  rescheduleOrder: (data: RescheduleData) => boolean;
  createBooking: (bookingData: any) => Promise<boolean>;
  enrollActivity: (activityId: string, peopleCount: number) => Promise<boolean>;
  cancelEnrollment: (enrollmentId: string) => void;
  addReview: (review: ReviewData) => boolean;
  addFamilyMember: (member: Omit<FamilyMember, 'id' | 'totalBookings'>) => void;
  updateFamilyMember: (memberId: string, member: Partial<Omit<FamilyMember, 'id' | 'totalBookings'>>) => void;
  removeFamilyMember: (memberId: string) => void;
  getOrderById: (orderId: string) => Order | undefined;
  getActivityById: (activityId: string) => Activity | undefined;
  getFamilyMembersByIds: (ids: string[]) => FamilyMember[];
  getReviewById: (reviewId: string) => UserReview | undefined;
  getAvailableTimeSlots: (venueId: string, courtId: string, date: string) => TimeSlot[];
  addToWaitList: (data: Omit<WaitListRecord, 'id' | 'status' | 'createdAt'>) => boolean;
  cancelWaitList: (waitListId: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  venues: mockVenues,
  orders: mockOrders,
  activities: mockActivities,
  myEnrollments: mockEnrollments,
  userProfile: mockProfile,
  familyMembers: mockFamily,
  myReviews: mockReviews,
  waitLists: [],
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

  rescheduleOrder: (data: RescheduleData): boolean => {
    console.log('[AppStore] rescheduleOrder', { data });
    const state = get();
    const order = state.orders.find((o) => o.id === data.orderId);
    if (!order) return false;

    const hasConflict = state.orders.some((o) => {
      if (o.id === data.orderId) return false;
      if (o.status === 'cancelled') return false;
      return o.venueId === order.venueId &&
             o.courtId === order.courtId &&
             o.date === data.newDate &&
             o.startTime === data.newStartTime;
    });

    if (hasConflict) {
      console.log('[AppStore] rescheduleOrder - conflict detected');
      return false;
    }

    const isPast = new Date(`${data.newDate}T${data.newStartTime}`) < new Date();
    if (isPast) {
      console.log('[AppStore] rescheduleOrder - cannot reschedule to past time');
      return false;
    }

    set((state) => ({
      orders: state.orders.map((o) => {
        if (o.id === data.orderId) {
          return {
            ...o,
            date: data.newDate,
            startTime: data.newStartTime,
            endTime: data.newEndTime,
            originalDate: o.originalDate || o.date,
            originalStartTime: o.originalStartTime || o.startTime,
            originalEndTime: o.originalEndTime || o.endTime,
            rescheduleCount: (o.rescheduleCount || 0) + 1
          };
        }
        return o;
      })
    }));
    console.log('[AppStore] rescheduleOrder - success');
    return true;
  },

  createBooking: async (bookingData: any): Promise<boolean> => {
    console.log('[AppStore] createBooking', { bookingData });
    return new Promise((resolve) => {
      setTimeout(() => {
        const state = get();
        const familyMemberIds = bookingData.familyMemberIds || [];
        
        let familyMemberNames: string[] = [];
        if (bookingData.familyMemberNames && bookingData.familyMemberNames.length > 0) {
          familyMemberNames = bookingData.familyMemberNames;
        } else {
          const familyMembers = state.getFamilyMembersByIds(familyMemberIds);
          familyMemberNames = familyMembers.map((m) => `${m.name}（${m.relation}）`);
        }
        
        const newOrder: Order = {
          id: `o${Date.now()}`,
          orderNo: `BK${Date.now()}`,
          venueId: bookingData.venueId,
          venueName: state.venues.find((v) => v.id === bookingData.venueId)?.name || '',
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
          isFamilyBooking: familyMemberIds.length > 0,
          familyMemberIds,
          familyMemberNames,
          rescheduleCount: 0
        };
        set((state) => ({
          orders: [newOrder, ...state.orders],
          userProfile: {
            ...state.userProfile,
            totalBookings: state.userProfile.totalBookings + 1,
            totalHours: state.userProfile.totalHours + 2,
            currentMonthBookings: state.userProfile.currentMonthBookings + 1,
            currentMonthHours: state.userProfile.currentMonthHours + 2
          },
          familyMembers: state.familyMembers.map((m) =>
            familyMemberIds.includes(m.id)
              ? { ...m, totalBookings: m.totalBookings + 1 }
              : m
          )
        }));
        console.log('[AppStore] createBooking - success', { orderId: newOrder.id, isFamilyBooking: newOrder.isFamilyBooking });
        resolve(true);
      }, 500);
    });
  },

  enrollActivity: async (activityId: string, peopleCount: number): Promise<boolean> => {
    console.log('[AppStore] enrollActivity', { activityId, peopleCount });
    return new Promise((resolve) => {
      setTimeout(() => {
        const state = get();
        const activity = state.activities.find((a) => a.id === activityId);
        
        const isAlreadyEnrolled = state.myEnrollments.some(
          (e) => e.activityId === activityId && e.status === 'enrolled'
        );
        if (isAlreadyEnrolled) {
          console.log('[AppStore] enrollActivity - already enrolled');
          resolve(false);
          return;
        }

        if (activity && activity.enrolled < activity.capacity && activity.status !== 'full') {
          const newEnrollment: ActivityEnrollment = {
            id: `e${Date.now()}`,
            activityId,
            activityTitle: activity.title,
            enrollTime: new Date().toISOString(),
            status: 'enrolled',
            peopleCount
          };
          const newEnrolled = activity.enrolled + peopleCount;
          set((state) => ({
            myEnrollments: [newEnrollment, ...state.myEnrollments],
            activities: state.activities.map((a) =>
              a.id === activityId ? { 
                ...a, 
                enrolled: newEnrolled,
                status: newEnrolled >= a.capacity ? 'full' as const : a.status
              } : a
            )
          }));
          console.log('[AppStore] enrollActivity - success', { newEnrolled, capacity: activity.capacity });
          resolve(true);
        } else {
          console.log('[AppStore] enrollActivity - failed', { enrolled: activity?.enrolled, capacity: activity?.capacity });
          resolve(false);
        }
      }, 500);
    });
  },

  cancelEnrollment: (enrollmentId: string) => {
    console.log('[AppStore] cancelEnrollment', { enrollmentId });
    const enrollment = get().myEnrollments.find((e) => e.id === enrollmentId);
    if (enrollment) {
      set((state) => ({
        myEnrollments: state.myEnrollments.map((e) =>
          e.id === enrollmentId ? { ...e, status: 'cancelled' as const } : e
        ),
        activities: state.activities.map((a) =>
          a.id === enrollment.activityId ? { 
            ...a, 
            enrolled: Math.max(0, a.enrolled - enrollment.peopleCount),
            status: a.enrolled - enrollment.peopleCount < a.capacity && a.status === 'full' ? 'upcoming' as const : a.status
          } : a
        )
      }));
    }
  },

  addReview: (review: ReviewData): boolean => {
    console.log('[AppStore] addReview', { orderId: review.orderId, venueId: review.venueId, rating: review.rating });
    const newReview: UserReview = {
      id: `r${Date.now()}`,
      venueId: review.venueId,
      venueName: review.venueName,
      venueImage: review.venueImage,
      rating: review.rating,
      content: review.content,
      date: new Date().toISOString().split('T')[0]
    };
    set((state) => ({
      myReviews: [newReview, ...state.myReviews],
      orders: state.orders.map((o) =>
        o.id === review.orderId ? { ...o, reviewId: newReview.id } : o
      ),
      venues: state.venues.map((v) => {
        if (v.id === review.venueId) {
          const newReviewCount = v.reviewCount + 1;
          const oldTotal = v.rating * v.reviewCount;
          const newRating = (oldTotal + review.rating) / newReviewCount;
          return {
            ...v,
            rating: Math.round(newRating * 10) / 10,
            reviewCount: newReviewCount
          };
        }
        return v;
      })
    }));
    console.log('[AppStore] addReview - success', { reviewId: newReview.id });
    return true;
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

  updateFamilyMember: (memberId: string, member: Partial<Omit<FamilyMember, 'id' | 'totalBookings'>>) => {
    console.log('[AppStore] updateFamilyMember', { memberId, updates: member });
    set((state) => ({
      familyMembers: state.familyMembers.map((m) =>
        m.id === memberId ? { ...m, ...member } : m
      )
    }));
  },

  removeFamilyMember: (memberId: string) => {
    console.log('[AppStore] removeFamilyMember', { memberId });
    set((state) => ({
      familyMembers: state.familyMembers.filter((m) => m.id !== memberId)
    }));
  },

  getOrderById: (orderId: string) => {
    return get().orders.find((o) => o.id === orderId);
  },

  getActivityById: (activityId: string) => {
    return get().activities.find((a) => a.id === activityId);
  },

  getFamilyMembersByIds: (ids: string[]) => {
    return get().familyMembers.filter((m) => ids.includes(m.id));
  },

  getReviewById: (reviewId: string) => {
    return get().myReviews.find((r) => r.id === reviewId);
  },

  getAvailableTimeSlots: (venueId: string, courtId: string, date: string) => {
    const state = get();
    
    const bookedSlots = state.orders
      .filter((o) => 
        o.venueId === venueId &&
        o.courtId === courtId &&
        o.date === date &&
        o.status !== 'cancelled'
      )
      .map((o) => o.startTime);
    
    return timeSlots.map((slot) => {
      const isBooked = bookedSlots.includes(slot.startTime);
      const isPast = new Date(`${date}T${slot.startTime}`) < new Date();
      
      let status: 'available' | 'fullyBooked' | 'peak' = slot.status;
      if (isBooked || isPast) {
        status = 'fullyBooked';
      }
      
      return {
        ...slot,
        status
      };
    });
  },

  addToWaitList: (data) => {
    const state = get();
    const newRecord: WaitListRecord = {
      ...data,
      id: `wl${Date.now()}`,
      status: 'waiting',
      createdAt: new Date().toISOString()
    };
    
    set((state) => ({
      waitLists: [newRecord, ...state.waitLists],
      venues: state.venues.map((v) =>
        v.id === data.venueId ? { ...v, waitListCount: (v.waitListCount || 0) + 1 } : v
      )
    }));
    
    console.log('[AppStore] addToWaitList - success', { waitListId: newRecord.id });
    return true;
  },

  cancelWaitList: (waitListId: string) => {
    const state = get();
    const record = state.waitLists.find((w) => w.id === waitListId);
    
    if (!record) return;
    
    set((state) => ({
      waitLists: state.waitLists.map((w) =>
        w.id === waitListId ? { ...w, status: 'cancelled' as const } : w
      ),
      venues: state.venues.map((v) =>
        v.id === record.venueId ? { ...v, waitListCount: Math.max(0, (v.waitListCount || 0) - 1) } : v
      )
    }));
    
    console.log('[AppStore] cancelWaitList - success', { waitListId });
  }
}));
