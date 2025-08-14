import React, { useState, useEffect } from 'react';
import { useWebSocket } from '@/contexts/WebSocketContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Bell, 
  UserPlus, 
  Check, 
  X, 
  Clock, 
  MessageCircle,
  Settings,
  Trash2
} from 'lucide-react';
import connectionService from '@/services/connectionService';

// Types
interface ConnectionNotification {
  id: number;
  type: 'connection_request' | 'connection_accepted' | 'connection_rejected' | 'connection_removed';
  sender_id: number;
  receiver_id: number;
  connection_id: number;
  message?: string;
  created_at: string;
  read: boolean;
  sender?: {
    id: number;
    first_name: string;
    last_name: string;
    role: string;
    profile_image?: string;
  };
}

interface ConnectionNotificationsProps {
  className?: string;
  maxNotifications?: number;
  showUnreadOnly?: boolean;
}

export const ConnectionNotifications: React.FC<ConnectionNotificationsProps> = ({
  className = '',
  maxNotifications = 10,
  showUnreadOnly = false
}) => {
  const { user } = useAuth();
  const { onConnectionEvent } = useWebSocket();
  const { toast } = useToast();
  
  const [notifications, setNotifications] = useState<ConnectionNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load initial notifications
  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  // Listen for real-time connection events
  useEffect(() => {
    const unsubscribe = onConnectionEvent((event) => {
      console.log('🔍 [CONNECTION NOTIFICATIONS] Received connection event:', event);
      
      handleConnectionEvent(event);
    });

    return unsubscribe;
  }, [onConnectionEvent]);

  // Load notifications from API
  const loadNotifications = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // In a real app, you'd have a dedicated notifications API
      // For now, we'll simulate by checking pending requests
      const pendingResponse = await connectionService.getPendingRequests();
      
      if (pendingResponse.success && pendingResponse.data?.connections) {
        const connectionNotifications: ConnectionNotification[] = pendingResponse.data.connections.map((connection, index) => ({
          id: index + 1,
          type: 'connection_request',
          sender_id: connection.sender_id,
          receiver_id: connection.receiver_id,
          connection_id: connection.id,
          message: `${connection.sender?.first_name || 'Someone'} wants to connect with you`,
          created_at: connection.created_at,
          read: false,
          sender: connection.sender
        }));
        
        setNotifications(connectionNotifications);
        setUnreadCount(connectionNotifications.filter(n => !n.read).length);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
      toast({
        title: "Error",
        description: "Failed to load notifications",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle real-time connection events
  const handleConnectionEvent = (event: any) => {
    const newNotification: ConnectionNotification = {
      id: Date.now(),
      type: event.type,
      sender_id: event.sender_id,
      receiver_id: event.receiver_id,
      connection_id: event.connection_id,
      message: getNotificationMessage(event),
      created_at: new Date().toISOString(),
      read: false,
      sender: event.sender
    };

    setNotifications(prev => [newNotification, ...prev.slice(0, maxNotifications - 1)]);
    setUnreadCount(prev => prev + 1);

    // Show toast notification
    toast({
      title: getNotificationTitle(event.type),
      description: newNotification.message,
    });
  };

  // Get notification message based on event type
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

  // Handle accept connection request
  const handleAcceptRequest = async (notification: ConnectionNotification) => {
    try {
      const response = await connectionService.acceptConnectionRequest(notification.connection_id);
      
      if (response.success) {
        // Update notification
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, type: 'connection_accepted', read: true }
              : n
          )
        );
        
        // Update unread count
        setUnreadCount(prev => Math.max(0, prev - 1));
        
        toast({
          title: "Connection Accepted",
          description: "You are now connected!",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to accept connection request",
        variant: "destructive"
      });
    }
  };

  // Handle reject connection request
  const handleRejectRequest = async (notification: ConnectionNotification) => {
    try {
      const response = await connectionService.rejectConnectionRequest(notification.connection_id);
      
      if (response.success) {
        // Update notification
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, type: 'connection_rejected', read: true }
              : n
          )
        );
        
        // Update unread count
        setUnreadCount(prev => Math.max(0, prev - 1));
        
        toast({
          title: "Connection Declined",
          description: "Connection request has been declined",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to reject connection request",
        variant: "destructive"
      });
    }
  };

  // Handle mark as read
  const handleMarkAsRead = (notificationId: number) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Handle delete notification
  const handleDeleteNotification = (notificationId: number) => {
    const notification = notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
    
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'connection_request':
        return <UserPlus className="h-4 w-4" />;
      case 'connection_accepted':
        return <Check className="h-4 w-4" />;
      case 'connection_rejected':
        return <X className="h-4 w-4" />;
      case 'connection_removed':
        return <Trash2 className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  // Get notification badge variant
  const getNotificationBadgeVariant = (type: string) => {
    switch (type) {
      case 'connection_request':
        return 'default';
      case 'connection_accepted':
        return 'default';
      case 'connection_rejected':
        return 'destructive';
      case 'connection_removed':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  // Filter notifications
  const filteredNotifications = showUnreadOnly 
    ? notifications.filter(n => !n.read)
    : notifications;

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <CardTitle className="text-lg">Connection Notifications</CardTitle>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 text-xs">
                {unreadCount}
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <Separator />

      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full">
          <div className="space-y-1">
            {isLoading ? (
              <div className="p-4 text-center">
                <p className="text-muted-foreground">Loading notifications...</p>
              </div>
            ) : filteredNotifications.length > 0 ? (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-muted/50 transition-colors ${
                    !notification.read ? 'bg-muted/30' : ''
                  }`}
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={notification.sender?.profile_image} />
                      <AvatarFallback>
                        {notification.sender?.first_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {getNotificationIcon(notification.type)}
                          <Badge 
                            variant={getNotificationBadgeVariant(notification.type)}
                            className="text-xs"
                          >
                            {notification.type.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-xs text-muted-foreground">
                            {formatTimestamp(notification.created_at)}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNotification(notification.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      <p className="text-sm mt-1">
                        {notification.message}
                      </p>
                      
                      {/* Action buttons for connection requests */}
                      {notification.type === 'connection_request' && !notification.read && (
                        <div className="flex items-center space-x-2 mt-2">
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAcceptRequest(notification);
                            }}
                          >
                            <Check className="h-3 w-3 mr-1" />
                            Accept
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRejectRequest(notification);
                            }}
                          >
                            <X className="h-3 w-3 mr-1" />
                            Decline
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {showUnreadOnly ? 'No unread notifications' : 'No connection notifications'}
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}; 