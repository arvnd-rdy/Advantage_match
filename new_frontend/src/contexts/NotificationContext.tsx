import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useWebSocket } from './WebSocketContext';
import { useToast } from '@/hooks/use-toast';

// Types
interface NotificationPreferences {
  connectionRequests: boolean;
  connectionAccepted: boolean;
  connectionRejected: boolean;
  connectionRemoved: boolean;
  messages: boolean;
  sound: boolean;
  desktop: boolean;
}

interface NotificationContextType {
  preferences: NotificationPreferences;
  updatePreferences: (newPreferences: Partial<NotificationPreferences>) => void;
  showNotification: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
  isNotificationEnabled: (type: keyof NotificationPreferences) => boolean;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

// Default notification preferences
const defaultPreferences: NotificationPreferences = {
  connectionRequests: true,
  connectionAccepted: true,
  connectionRejected: true,
  connectionRemoved: true,
  messages: true,
  sound: true,
  desktop: true,
};

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const { onConnectionEvent, onNotification } = useWebSocket();
  const { toast } = useToast();
  
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultPreferences);

  // Load notification preferences from localStorage
  useEffect(() => {
    if (user) {
      const savedPreferences = localStorage.getItem(`notification_preferences_${user.id}`);
      if (savedPreferences) {
        try {
          const parsed = JSON.parse(savedPreferences);
          setPreferences({ ...defaultPreferences, ...parsed });
        } catch (error) {
          console.error('Error loading notification preferences:', error);
        }
      }
    }
  }, [user]);

  // Save preferences to localStorage when they change
  useEffect(() => {
    if (user) {
      localStorage.setItem(`notification_preferences_${user.id}`, JSON.stringify(preferences));
    }
  }, [preferences, user]);

  // Listen for connection events
  useEffect(() => {
    const unsubscribe = onConnectionEvent((event) => {
      console.log('🔍 [NOTIFICATION CONTEXT] Connection event:', event);
      
      if (isNotificationEnabled(event.type as keyof NotificationPreferences)) {
        const title = getNotificationTitle(event.type);
        const message = getNotificationMessage(event);
        
        showNotification(title, message, getNotificationType(event.type));
      }
    });

    return unsubscribe;
  }, [onConnectionEvent, preferences]);

  // Listen for message notifications
  useEffect(() => {
    const unsubscribe = onNotification((data) => {
      console.log('🔍 [NOTIFICATION CONTEXT] Message notification:', data);
      
      if (isNotificationEnabled('messages')) {
        const title = 'New Message';
        const message = `${data.sender.type === 'consultant' ? 'Consultant' : 'Organization'}: ${data.message.content.substring(0, 50)}${data.message.content.length > 50 ? '...' : ''}`;
        
        showNotification(title, message, 'info');
      }
    });

    return unsubscribe;
  }, [onNotification, preferences]);

  // Update notification preferences
  const updatePreferences = (newPreferences: Partial<NotificationPreferences>) => {
    setPreferences(prev => ({ ...prev, ...newPreferences }));
  };

  // Show notification
  const showNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    // Show toast notification
    toast({
      title,
      description: message,
      variant: type === 'error' ? 'destructive' : 'default',
    });

    // Show desktop notification if enabled
    if (preferences.desktop && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/favicon.ico',
        tag: 'connection-notification',
      });
    }

    // Play sound if enabled
    if (preferences.sound) {
      // In a real app, you'd play a notification sound
      console.log('🔊 Playing notification sound');
    }
  };

  // Check if notification type is enabled
  const isNotificationEnabled = (type: keyof NotificationPreferences): boolean => {
    return preferences[type] || false;
  };

  // Get notification title based on event type
  const getNotificationTitle = (type: string): string => {
    switch (type) {
      case 'connection_request':
        return 'New Connection Request';
      case 'connection_accepted':
        return 'Connection Accepted';
      case 'connection_rejected':
        return 'Connection Declined';
      case 'connection_removed':
        return 'Connection Removed';
      default:
        return 'Connection Update';
    }
  };

  // Get notification message based on event
  const getNotificationMessage = (event: any): string => {
    switch (event.type) {
      case 'connection_request':
        return `${event.sender?.first_name || 'Someone'} wants to connect with you`;
      case 'connection_accepted':
        return `${event.sender?.first_name || 'Someone'} accepted your connection request`;
      case 'connection_rejected':
        return `${event.sender?.first_name || 'Someone'} declined your connection request`;
      case 'connection_removed':
        return `${event.sender?.first_name || 'Someone'} removed you from their connections`;
      default:
        return 'New connection activity';
    }
  };

  // Get notification type based on event type
  const getNotificationType = (type: string): 'info' | 'success' | 'warning' | 'error' => {
    switch (type) {
      case 'connection_request':
        return 'info';
      case 'connection_accepted':
        return 'success';
      case 'connection_rejected':
        return 'warning';
      case 'connection_removed':
        return 'error';
      default:
        return 'info';
    }
  };

  // Request notification permissions on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const contextValue: NotificationContextType = {
    preferences,
    updatePreferences,
    showNotification,
    isNotificationEnabled,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook to use notification context
export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}; 