import React from 'react';
import { useNotification } from '@/contexts/NotificationContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Bell, MessageCircle, UserPlus, Check, X, Trash2, Volume2, Monitor } from 'lucide-react';

export const NotificationSettings: React.FC = () => {
  const { preferences, updatePreferences } = useNotification();

  const handleToggle = (key: keyof typeof preferences) => {
    updatePreferences({ [key]: !preferences[key] });
  };

  const notificationTypes = [
    {
      key: 'connectionRequests' as const,
      label: 'Connection Requests',
      description: 'Get notified when someone wants to connect with you',
      icon: <UserPlus className="h-4 w-4" />
    },
    {
      key: 'connectionAccepted' as const,
      label: 'Connection Accepted',
      description: 'Get notified when someone accepts your connection request',
      icon: <Check className="h-4 w-4" />
    },
    {
      key: 'connectionRejected' as const,
      label: 'Connection Declined',
      description: 'Get notified when someone declines your connection request',
      icon: <X className="h-4 w-4" />
    },
    {
      key: 'connectionRemoved' as const,
      label: 'Connection Removed',
      description: 'Get notified when someone removes you from their connections',
      icon: <Trash2 className="h-4 w-4" />
    },
    {
      key: 'messages' as const,
      label: 'New Messages',
      description: 'Get notified when you receive new messages',
      icon: <MessageCircle className="h-4 w-4" />
    }
  ];

  const notificationMethods = [
    {
      key: 'sound' as const,
      label: 'Sound Notifications',
      description: 'Play a sound when receiving notifications',
      icon: <Volume2 className="h-4 w-4" />
    },
    {
      key: 'desktop' as const,
      label: 'Desktop Notifications',
      description: 'Show desktop notifications (requires permission)',
      icon: <Monitor className="h-4 w-4" />
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <CardTitle>Notification Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Connection Notifications */}
          <div>
            <h3 className="text-lg font-medium mb-4">Connection Notifications</h3>
            <div className="space-y-4">
              {notificationTypes.map((type) => (
                <div key={type.key} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-muted-foreground">
                      {type.icon}
                    </div>
                    <div>
                      <Label htmlFor={type.key} className="text-sm font-medium">
                        {type.label}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {type.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id={type.key}
                    checked={preferences[type.key]}
                    onCheckedChange={() => handleToggle(type.key)}
                  />
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Notification Methods */}
          <div>
            <h3 className="text-lg font-medium mb-4">Notification Methods</h3>
            <div className="space-y-4">
              {notificationMethods.map((method) => (
                <div key={method.key} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-muted-foreground">
                      {method.icon}
                    </div>
                    <div>
                      <Label htmlFor={method.key} className="text-sm font-medium">
                        {method.label}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {method.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id={method.key}
                    checked={preferences[method.key]}
                    onCheckedChange={() => handleToggle(method.key)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Notification Permission Status */}
          <Separator />
          
          <div>
            <h3 className="text-lg font-medium mb-4">Permission Status</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Desktop Notifications</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  'Notification' in window && Notification.permission === 'granted'
                    ? 'bg-green-100 text-green-800'
                    : 'Notification' in window && Notification.permission === 'denied'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {'Notification' in window ? Notification.permission : 'Not Supported'}
                </span>
              </div>
              {('Notification' in window && Notification.permission === 'default') && (
                <p className="text-xs text-muted-foreground">
                  Click "Allow" when prompted to enable desktop notifications
                </p>
              )}
              {('Notification' in window && Notification.permission === 'denied') && (
                <p className="text-xs text-muted-foreground">
                  Desktop notifications are blocked. Please enable them in your browser settings.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}; 