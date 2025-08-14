// new_frontend/src/services/availabilityService.ts

import api from './api';

export interface WeeklyScheduleSlot {
  id?: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

export interface TimeOff {
  id?: number;
  start_date: string;
  end_date: string;
  reason?: string;
}

export interface Meeting {
  id: number;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  organization: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  title?: string;
  description?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  meeting_type: string;
}

export interface AvailabilityPreferences {
  timezone?: string;
  min_booking_notice?: number;
  max_booking_advance?: number;
  availability_preferences?: any;
}

export interface AvailabilityData {
  weeklyAvailability: WeeklyScheduleSlot[];
  calendarAvailability: any[];
  blockedDates: TimeOff[];
}

class AvailabilityService {
  // Get my availability
  async getMyAvailability(): Promise<AvailabilityData> {
    const response = await api.get('/consultant-availability/me');
    return response.data.data;
  }

  // Get weekly schedule
  async getWeeklySchedule() {
    const response = await api.get('/consultant-availability/me/schedule');
    return response.data.data;
  }

  // Update weekly schedule
  async updateWeeklySchedule(schedule: Record<number, WeeklyScheduleSlot[]>) {
    const response = await api.put('/consultant-availability/me/schedule', { schedule });
    return response.data;
  }

  // Get time off
  async getTimeOff(): Promise<TimeOff[]> {
    const response = await api.get('/consultant-availability/me/time-off');
    return response.data.data;
  }

  // Create time off
  async createTimeOff(timeOff: Omit<TimeOff, 'id'>) {
    const response = await api.post('/consultant-availability/me/time-off', {
      startDate: timeOff.start_date,
      endDate: timeOff.end_date,
      reason: timeOff.reason
    });
    return response.data.data;
  }

  // Update time off
  async updateTimeOff(id: number, timeOff: Partial<TimeOff>) {
    const response = await api.put(`/consultant-availability/me/time-off/${id}`, {
      startDate: timeOff.start_date,
      endDate: timeOff.end_date,
      reason: timeOff.reason
    });
    return response.data.data;
  }

  // Delete time off
  async deleteTimeOff(id: number) {
    const response = await api.delete(`/consultant-availability/me/time-off/${id}`);
    return response.data;
  }

  // Get bookings
  async getMyBookings(params?: { status?: string; startDate?: string; endDate?: string }): Promise<Meeting[]> {
    const response = await api.get('/consultant-availability/me/bookings', { params });
    return response.data.data;
  }

  // Confirm booking
  async confirmBooking(id: number) {
    const response = await api.put(`/consultant-availability/bookings/${id}/confirm`);
    return response.data;
  }

  // Reschedule booking
  async rescheduleBooking(id: number, data: { date?: string; startTime?: string; endTime?: string }) {
    const response = await api.put(`/consultant-availability/bookings/${id}/reschedule`, data);
    return response.data;
  }

  // Cancel booking
  async cancelBooking(id: number, reason?: string) {
    const response = await api.delete(`/consultant-availability/bookings/${id}`, { data: { reason } });
    return response.data;
  }

  // Get preferences
  async getPreferences(): Promise<AvailabilityPreferences> {
    const response = await api.get('/consultant-availability/me/preferences');
    return response.data.data;
  }

  // Update preferences
  async updatePreferences(preferences: AvailabilityPreferences) {
    const response = await api.put('/consultant-availability/me/preferences', {
      preferences: preferences.availability_preferences,
      timezone: preferences.timezone,
      minBookingNotice: preferences.min_booking_notice,
      maxBookingAdvance: preferences.max_booking_advance
    });
    return response.data;
  }

  // Get booking analytics
  async getBookingAnalytics(params?: { startDate?: string; endDate?: string }) {
    const response = await api.get('/consultant-availability/me/booking-analytics', { params });
    return response.data.data;
  }

  // Create availability
  async createAvailability(type: 'weekly' | 'calendar' | 'blocked', data: any) {
    const response = await api.post('/consultant-availability/me', { type, data });
    return response.data;
  }

  // Update availability
  async updateAvailability(type: 'weekly' | 'calendar' | 'blocked', id: number, data: any) {
    const response = await api.put('/consultant-availability/me', { type, id, data });
    return response.data;
  }

  // Delete availability
  async deleteAvailability(id: number, type: 'weekly' | 'calendar' | 'blocked') {
    const response = await api.delete(`/consultant-availability/me/${id}?type=${type}`);
    return response.data;
  }
}

export default new AvailabilityService();