import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';
import connectionService, { Connection } from '../services/connectionService';
import { UserPlus, Check, X, Clock, MessageCircle } from 'lucide-react';

interface ConnectionRequestButtonProps {
  targetUserId: number;
  targetUserName: string;
  className?: string;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
  onConnectionChange?: (status: string) => void;
}

type ConnectionStatus = 'none' | 'pending_sent' | 'pending_received' | 'accepted' | 'rejected';

const ConnectionRequestButton: React.FC<ConnectionRequestButtonProps> = ({
  targetUserId,
  targetUserName,
  className = '',
  size = 'default',
  variant = 'default',
  onConnectionChange
}) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('none');
  const [isLoading, setIsLoading] = useState(false);
  const [connectionId, setConnectionId] = useState<number | null>(null);
  const { toast } = useToast();

  // Check connection status on component mount
  useEffect(() => {
    checkConnectionStatus();
  }, [targetUserId]);

  const checkConnectionStatus = async () => {
    try {
      const response = await connectionService.checkConnectionStatus(targetUserId);
      if (response.success && response.data?.connection) {
        const connection = response.data.connection;
        setConnectionId(connection.id);
        
        if (connection.status === 'pending') {
          // Determine if we sent or received the request
          const currentUserId = getCurrentUserId();
          if (connection.sender_id === currentUserId) {
            setConnectionStatus('pending_sent');
          } else {
            setConnectionStatus('pending_received');
          }
        } else {
          setConnectionStatus(connection.status as ConnectionStatus);
        }
      } else {
        setConnectionStatus('none');
      }
    } catch (error) {
      console.error('Error checking connection status:', error);
      setConnectionStatus('none');
    }
  };

  const getCurrentUserId = (): number => {
    // Get current user ID from localStorage or context
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      return user.id;
    }
    return 0;
  };

  const handleSendRequest = async () => {
    setIsLoading(true);
    try {
      const response = await connectionService.sendConnectionRequest(targetUserId);
      if (response.success) {
        setConnectionStatus('pending_sent');
        setConnectionId(response.data?.connection?.id || null);
        onConnectionChange?.('pending_sent');
        toast({
          title: 'Connection Request Sent',
          description: `Your connection request to ${targetUserName} has been sent.`,
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to send connection request',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptRequest = async () => {
    if (!connectionId) return;
    
    setIsLoading(true);
    try {
      const response = await connectionService.acceptConnectionRequest(connectionId);
      if (response.success) {
        setConnectionStatus('accepted');
        onConnectionChange?.('accepted');
        toast({
          title: 'Connection Accepted',
          description: `You are now connected with ${targetUserName}.`,
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to accept connection request',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectRequest = async () => {
    if (!connectionId) return;
    
    setIsLoading(true);
    try {
      const response = await connectionService.rejectConnectionRequest(connectionId);
      if (response.success) {
        setConnectionStatus('rejected');
        onConnectionChange?.('rejected');
        toast({
          title: 'Connection Rejected',
          description: `You rejected the connection request from ${targetUserName}.`,
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject connection request',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveConnection = async () => {
    if (!connectionId) return;
    
    setIsLoading(true);
    try {
      const response = await connectionService.removeConnection(connectionId);
      if (response.success) {
        setConnectionStatus('none');
        setConnectionId(null);
        onConnectionChange?.('none');
        toast({
          title: 'Connection Removed',
          description: `You are no longer connected with ${targetUserName}.`,
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to remove connection',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Render different button states based on connection status
  const renderButton = () => {
    const baseProps = {
      className,
      size: size as 'sm' | 'default' | 'lg',
      disabled: isLoading,
      onClick: () => {}
    };

    switch (connectionStatus) {
      case 'none':
        return (
          <Button
            {...baseProps}
            variant={variant}
            onClick={handleSendRequest}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Connect
          </Button>
        );

      case 'pending_sent':
        return (
          <Button
            {...baseProps}
            variant="outline"
            disabled={true}
          >
            <Clock className="w-4 h-4 mr-2" />
            Request Sent
          </Button>
        );

      case 'pending_received':
        return (
          <div className="flex gap-2">
            <Button
              {...baseProps}
              variant="default"
              onClick={handleAcceptRequest}
            >
              <Check className="w-4 h-4 mr-2" />
              Accept
            </Button>
            <Button
              {...baseProps}
              variant="outline"
              onClick={handleRejectRequest}
            >
              <X className="w-4 h-4 mr-2" />
              Decline
            </Button>
          </div>
        );

      case 'accepted':
        return (
          <div className="flex gap-2">
            <Button
              {...baseProps}
              variant="outline"
              disabled={true}
            >
              <Check className="w-4 h-4 mr-2" />
              Connected
            </Button>
            <Button
              {...baseProps}
              variant="ghost"
              onClick={handleRemoveConnection}
            >
              <X className="w-4 h-4 mr-2" />
              Remove
            </Button>
          </div>
        );

      case 'rejected':
        return (
          <Button
            {...baseProps}
            variant="outline"
            disabled={true}
          >
            <X className="w-4 h-4 mr-2" />
            Request Rejected
          </Button>
        );

      default:
        return (
          <Button
            {...baseProps}
            variant={variant}
            onClick={handleSendRequest}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Connect
          </Button>
        );
    }
  };

  return (
    <div className="flex items-center">
      {renderButton()}
    </div>
  );
};

export default ConnectionRequestButton; 