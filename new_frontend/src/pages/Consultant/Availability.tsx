// new_frontend/src/pages/Consultant/Availability.tsx

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
// Dialog components import - includes DialogTrigger for the Add Time Off button
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Clock, Plus, Trash2, Edit, Globe, Settings, User, CheckCircle, XCircle, AlertCircle, MapPin, Phone, Mail, Loader2 } from 'lucide-react';
import ConsultantLayout from '@/components/ConsultantLayout';
import availabilityService from '@/services/availabilityService';

const ConsultantAvailability = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [newBlockedDate, setNewBlockedDate] = useState({ startDate: '', endDate: '', reason: '' });
  const [editingBlockedDate, setEditingBlockedDate] = useState<any>(null);
  
  // State for availability settings
  const [availabilitySettings, setAvailabilitySettings] = useState({
    isActive: true,
    timezone: 'America/New_York',
    bufferTime: 15,
    maxBookingsPerDay: 8,
    advanceBookingDays: 30,
    minimumNotice: 2,
  });

  // State for weekly schedule - mapping day names to numbers
  const dayMapping = {
    'Sunday': 0,
    'Monday': 1,
    'Tuesday': 2,
    'Wednesday': 3,
    'Thursday': 4,
    'Friday': 5,
    'Saturday': 6
  };

  const [weeklySchedule, setWeeklySchedule] = useState([
    { day: 'Monday', dayNum: 1, available: true, start: '09:00', end: '17:00' },
    { day: 'Tuesday', dayNum: 2, available: true, start: '09:00', end: '17:00' },
    { day: 'Wednesday', dayNum: 3, available: true, start: '09:00', end: '17:00' },
    { day: 'Thursday', dayNum: 4, available: true, start: '09:00', end: '17:00' },
    { day: 'Friday', dayNum: 5, available: true, start: '09:00', end: '17:00' },
    { day: 'Saturday', dayNum: 6, available: false, start: '09:00', end: '17:00' },
    { day: 'Sunday', dayNum: 0, available: false, start: '09:00', end: '17:00' },
  ]);

  // State for blocked dates
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  
  // State for bookings
  const [upcomingBookings, setUpcomingBookings] = useState<any[]>([]);
  const [bookingStats, setBookingStats] = useState<any>(null);

  // Load initial data
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      
      // Load all data individually with error handling for each
      const [availabilityData, preferences, timeOff, bookings, analytics] = await Promise.allSettled([
        availabilityService.getMyAvailability(),
        availabilityService.getPreferences(),
        availabilityService.getTimeOff(),
        availabilityService.getMyBookings({ status: 'confirmed' }),
        availabilityService.getBookingAnalytics()
      ]);

      // Process weekly availability
      if (availabilityData.status === 'fulfilled' && availabilityData.value?.weeklyAvailability) {
        const processedSchedule = weeklySchedule.map(day => {
          const slots = availabilityData.value.weeklyAvailability.filter(
            slot => slot.day_of_week === day.dayNum
          );
          if (slots.length > 0) {
            return {
              ...day,
              available: slots[0].is_available,
              start: slots[0].start_time,
              end: slots[0].end_time
            };
          }
          return day;
        });
        setWeeklySchedule(processedSchedule);
      } else if (availabilityData.status === 'rejected') {
        console.error('Failed to load availability data:', availabilityData.reason);
      }

      // Set blocked dates
      if (timeOff.status === 'fulfilled') {
        setBlockedDates(timeOff.value || []);
      } else {
        console.error('Failed to load time off:', timeOff.reason);
        setBlockedDates([]);
      }

      // Set bookings
      if (bookings.status === 'fulfilled') {
        setUpcomingBookings(bookings.value || []);
      } else {
        console.error('Failed to load bookings:', bookings.reason);
        setUpcomingBookings([]);
      }

      // Set preferences
      if (preferences.status === 'fulfilled' && preferences.value) {
        setAvailabilitySettings({
          isActive: true,
          timezone: preferences.value.timezone || 'America/New_York',
          bufferTime: 15,
          maxBookingsPerDay: 8,
          advanceBookingDays: preferences.value.max_booking_advance || 30,
          minimumNotice: preferences.value.min_booking_notice || 2,
        });
      } else if (preferences.status === 'rejected') {
        console.error('Failed to load preferences:', preferences.reason);
      }

      // Set analytics
      if (analytics.status === 'fulfilled') {
        setBookingStats(analytics.value);
      } else {
        console.error('Failed to load analytics:', analytics.reason);
        setBookingStats(null);
      }

      // Show warning if some data failed to load
      const failedCalls = [availabilityData, preferences, timeOff, bookings, analytics]
        .filter(result => result.status === 'rejected');
      
      if (failedCalls.length > 0) {
        toast({
          title: "Warning",
          description: `Some data could not be loaded. ${failedCalls.length} of 5 API calls failed.`,
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Error loading availability data:', error);
      toast({
        title: "Error",
        description: "Failed to load availability data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle save weekly schedule
  const handleSaveWeeklySchedule = async () => {
    try {
      setSaving(true);
      
      // Convert schedule to API format
      const scheduleData: Record<number, any[]> = {};
      weeklySchedule.forEach(day => {
        if (day.available) {
          scheduleData[day.dayNum] = [{
            startTime: day.start,
            endTime: day.end,
            isAvailable: true
          }];
        }
      });

      await availabilityService.updateWeeklySchedule(scheduleData);
      
      toast({
        title: "Success",
        description: "Weekly schedule updated successfully",
      });
    } catch (error) {
      console.error('Error saving weekly schedule:', error);
      toast({
        title: "Error",
        description: "Failed to update weekly schedule",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle day toggle
  const toggleDayAvailability = (dayIndex: number) => {
    const newSchedule = [...weeklySchedule];
    newSchedule[dayIndex].available = !newSchedule[dayIndex].available;
    setWeeklySchedule(newSchedule);
  };

  // Handle time change
  const updateDayTime = (dayIndex: number, field: 'start' | 'end', value: string) => {
    const newSchedule = [...weeklySchedule];
    newSchedule[dayIndex][field] = value;
    setWeeklySchedule(newSchedule);
  };

  // Handle add blocked date
  const handleAddBlockedDate = async () => {
    if (!newBlockedDate.startDate || !newBlockedDate.endDate) {
      toast({
        title: "Error",
        description: "Please select both start and end dates",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);
      await availabilityService.createTimeOff({
        start_date: newBlockedDate.startDate,
        end_date: newBlockedDate.endDate,
        reason: newBlockedDate.reason
      });
      
      await loadAllData(); // Reload data
      setNewBlockedDate({ startDate: '', endDate: '', reason: '' });
      setIsDialogOpen(false);
      
      toast({
        title: "Success",
        description: "Time off added successfully",
      });
    } catch (error) {
      console.error('Error adding time off:', error);
      toast({
        title: "Error",
        description: "Failed to add time off",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle update blocked date
  const handleUpdateBlockedDate = async () => {
    if (!editingBlockedDate) return;

    try {
      setSaving(true);
      await availabilityService.updateTimeOff(editingBlockedDate.id, {
        start_date: editingBlockedDate.start_date,
        end_date: editingBlockedDate.end_date,
        reason: editingBlockedDate.reason
      });
      
      await loadAllData();
      setEditingBlockedDate(null);
      
      toast({
        title: "Success",
        description: "Time off updated successfully",
      });
    } catch (error) {
      console.error('Error updating time off:', error);
      toast({
        title: "Error",
        description: "Failed to update time off",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle delete blocked date
  const handleDeleteBlockedDate = async (id: number) => {
    try {
      setSaving(true);
      await availabilityService.deleteTimeOff(id);
      
      await loadAllData();
      
      toast({
        title: "Success",
        description: "Time off removed successfully",
      });
    } catch (error) {
      console.error('Error deleting time off:', error);
      toast({
        title: "Error",
        description: "Failed to remove time off",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle save preferences
  const handleSavePreferences = async () => {
    try {
      setSaving(true);
      await availabilityService.updatePreferences({
        timezone: availabilitySettings.timezone,
        min_booking_notice: availabilitySettings.minimumNotice,
        max_booking_advance: availabilitySettings.advanceBookingDays,
      });
      
      toast({
        title: "Success",
        description: "Preferences updated successfully",
      });
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast({
        title: "Error",
        description: "Failed to update preferences",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle booking actions
  const handleConfirmBooking = async (bookingId: number) => {
    try {
      await availabilityService.confirmBooking(bookingId);
      await loadAllData();
      toast({
        title: "Success",
        description: "Booking confirmed",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to confirm booking",
        variant: "destructive",
      });
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    try {
      await availabilityService.cancelBooking(bookingId, "Cancelled by consultant");
      await loadAllData();
      toast({
        title: "Success",
        description: "Booking cancelled",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel booking",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <ConsultantLayout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </ConsultantLayout>
    );
  }

  return (
    <ConsultantLayout>
      <main className="p-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Availability Management</h2>
          <p className="text-gray-600">
            Set your work hours and manage when you're available for projects.
          </p>
        </div>
        
        <Tabs defaultValue="overview" className="space-y-6" onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="weekly">Weekly Schedule</TabsTrigger>
            <TabsTrigger value="blocked">Time Off</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{bookingStats?.total || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {bookingStats?.pending || 0} pending confirmation
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">This Week</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{upcomingBookings.length}</div>
                  <p className="text-xs text-muted-foreground">Upcoming appointments</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Availability Status</CardTitle>
                  <Settings className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <Badge variant={availabilitySettings.isActive ? "default" : "secondary"}>
                      {availabilitySettings.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{availabilitySettings.timezone}</p>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Bookings */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Bookings</CardTitle>
                <CardDescription>Your next scheduled appointments</CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingBookings.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No upcoming bookings</p>
                ) : (
                  <div className="space-y-4">
                    {upcomingBookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="h-5 w-5 text-gray-600" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {booking.organization.first_name} {booking.organization.last_name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(booking.scheduled_date).toLocaleDateString()} at {booking.start_time}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                            {booking.status}
                          </Badge>
                          {booking.status === 'pending' && (
                            <div className="flex space-x-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleConfirmBooking(booking.id)}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleCancelBooking(booking.id)}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="weekly" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Schedule</CardTitle>
                <CardDescription>
                  Set your regular working hours for each day of the week.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {weeklySchedule.map((day, index) => (
                  <div key={day.day} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Switch
                        checked={day.available}
                        onCheckedChange={() => toggleDayAvailability(index)}
                      />
                      <Label className="w-24">{day.day}</Label>
                    </div>
                    {day.available && (
                      <div className="flex items-center space-x-2">
                        <Input
                          type="time"
                          value={day.start}
                          onChange={(e) => updateDayTime(index, 'start', e.target.value)}
                          className="w-24"
                        />
                        <span>to</span>
                        <Input
                          type="time"
                          value={day.end}
                          onChange={(e) => updateDayTime(index, 'end', e.target.value)}
                          className="w-24"
                        />
                      </div>
                    )}
                  </div>
                ))}
                
                <div className="flex justify-end mt-6">
                  <Button onClick={handleSaveWeeklySchedule} disabled={saving}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Schedule
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="blocked" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Time Off</CardTitle>
                    <CardDescription>
                      Mark dates when you won't be available for bookings.
                    </CardDescription>
                  </div>
                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Time Off
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Time Off</DialogTitle>
                        <DialogDescription>
                          Block out dates when you'll be unavailable.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="start-date">Start Date</Label>
                          <Input
                            id="start-date"
                            type="date"
                            value={newBlockedDate.startDate}
                            onChange={(e) => setNewBlockedDate({ ...newBlockedDate, startDate: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="end-date">End Date</Label>
                          <Input
                            id="end-date"
                            type="date"
                            value={newBlockedDate.endDate}
                            onChange={(e) => setNewBlockedDate({ ...newBlockedDate, endDate: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reason">Reason (Optional)</Label>
                          <Textarea
                            id="reason"
                            placeholder="e.g., Vacation, Personal time, Conference..."
                            value={newBlockedDate.reason}
                            onChange={(e) => setNewBlockedDate({ ...newBlockedDate, reason: e.target.value })}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddBlockedDate} disabled={saving}>
                          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Add Time Off
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {blockedDates.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No time off scheduled</p>
                ) : (
                  <div className="space-y-2">
                    {blockedDates.map((blocked) => (
                      <div key={blocked.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">
                            {new Date(blocked.start_date).toLocaleDateString()} - {new Date(blocked.end_date).toLocaleDateString()}
                          </p>
                          {blocked.reason && (
                            <p className="text-sm text-muted-foreground">{blocked.reason}</p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteBlockedDate(blocked.id)}
                          disabled={saving}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Bookings</CardTitle>
                <CardDescription>Manage your appointments and meetings</CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingBookings.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No bookings yet</p>
                ) : (
                  <div className="space-y-4">
                    {upcomingBookings.map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="h-5 w-5 text-gray-600" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {booking.organization.first_name} {booking.organization.last_name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {booking.organization.email}
                            </p>
                            <p className="text-sm">
                              {new Date(booking.scheduled_date).toLocaleDateString()} • {booking.start_time} - {booking.end_time}
                            </p>
                            {booking.title && (
                              <p className="text-sm text-muted-foreground mt-1">{booking.title}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={
                            booking.status === 'confirmed' ? 'default' : 
                            booking.status === 'pending' ? 'secondary' :
                            booking.status === 'cancelled' ? 'destructive' : 'outline'
                          }>
                            {booking.status}
                          </Badge>
                          {booking.status === 'pending' && (
                            <div className="flex space-x-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleConfirmBooking(booking.id)}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleCancelBooking(booking.id)}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Availability Settings</CardTitle>
                <CardDescription>
                  Configure your booking preferences and constraints.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Availability Status</Label>
                    <p className="text-sm text-muted-foreground">
                      Toggle whether you're accepting new bookings
                    </p>
                  </div>
                  <Switch
                    checked={availabilitySettings.isActive}
                    onCheckedChange={(checked) => 
                      setAvailabilitySettings(prev => ({ ...prev, isActive: checked }))
                    }
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select 
                    value={availabilitySettings.timezone}
                    onValueChange={(value) => 
                      setAvailabilitySettings(prev => ({ ...prev, timezone: value }))
                    }
                  >
                    <SelectTrigger id="timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                      <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="buffer">Buffer Time Between Meetings (minutes)</Label>
                  <Input
                    id="buffer"
                    type="number"
                    value={availabilitySettings.bufferTime}
                    onChange={(e) => 
                      setAvailabilitySettings(prev => ({ ...prev, bufferTime: parseInt(e.target.value) }))
                    }
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="max-bookings">Maximum Bookings Per Day</Label>
                  <Input
                    id="max-bookings"
                    type="number"
                    value={availabilitySettings.maxBookingsPerDay}
                    onChange={(e) => 
                      setAvailabilitySettings(prev => ({ ...prev, maxBookingsPerDay: parseInt(e.target.value) }))
                    }
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="advance">Advance Booking Window (days)</Label>
                  <Input
                    id="advance"
                    type="number"
                    value={availabilitySettings.advanceBookingDays}
                    onChange={(e) => 
                      setAvailabilitySettings(prev => ({ ...prev, advanceBookingDays: parseInt(e.target.value) }))
                    }
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notice">Minimum Notice Required (hours)</Label>
                  <Input
                    id="notice"
                    type="number"
                    value={availabilitySettings.minimumNotice}
                    onChange={(e) => 
                      setAvailabilitySettings(prev => ({ ...prev, minimumNotice: parseInt(e.target.value) }))
                    }
                  />
                </div>
                
                <div className="flex justify-end">
                  <Button onClick={handleSavePreferences} disabled={saving}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </ConsultantLayout>
  );
};

export default ConsultantAvailability;