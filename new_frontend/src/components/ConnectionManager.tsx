import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { useToast } from '../hooks/use-toast';
import connectionService, { Connection } from '../services/connectionService';
import { UserPlus, Check, X, Clock, MessageCircle, Users, UserCheck, UserX } from 'lucide-react';

interface ConnectionManagerProps {
  className?: string;
}

const ConnectionManager: React.FC<ConnectionManagerProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState('connections');
  const [connections, setConnections] = useState<Connection[]>([]);
  const [pendingRequests, setPendingRequests] = useState<Connection[]>([]);
  const [sentRequests, setSentRequests] = useState<Connection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadConnections();
  }, [activeTab]);

  const loadConnections = async () => {
    setIsLoading(true);
    try {
      switch (activeTab) {
        case 'connections':
          const connectionsResponse = await connectionService.getConnections();
          if (connectionsResponse.success) {
            setConnections(connectionsResponse.data?.connections || []);
          }
          break;
        case 'pending':
          const pendingResponse = await connectionService.getPendingRequests();
          if (pendingResponse.success) {
            setPendingRequests(pendingResponse.data?.connections || []);
          }
          break;
        case 'sent':
          const sentResponse = await connectionService.getSentRequests();
          if (sentResponse.success) {
            setSentRequests(sentResponse.data?.connections || []);
          }
          break;
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load connections',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptRequest = async (connectionId: number, userName: string) => {
    try {
      const response = await connectionService.acceptConnectionRequest(connectionId);
      if (response.success) {
        toast({
          title: 'Connection Accepted',
          description: `You are now connected with ${userName}.`,
        });
        loadConnections();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to accept connection request',
        variant: 'destructive',
      });
    }
  };

  const handleRejectRequest = async (connectionId: number, userName: string) => {
    try {
      const response = await connectionService.rejectConnectionRequest(connectionId);
      if (response.success) {
        toast({
          title: 'Connection Rejected',
          description: `You rejected the connection request from ${userName}.`,
        });
        loadConnections();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject connection request',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveConnection = async (connectionId: number, userName: string) => {
    try {
      const response = await connectionService.removeConnection(connectionId);
      if (response.success) {
        toast({
          title: 'Connection Removed',
          description: `You are no longer connected with ${userName}.`,
        });
        loadConnections();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to remove connection',
        variant: 'destructive',
      });
    }
  };

  const getUserDisplayName = (connection: Connection, isSender: boolean) => {
    const user = isSender ? connection.sender : connection.receiver;
    if (user) {
      return `${user.first_name} ${user.last_name}`;
    }
    return 'Unknown User';
  };

  const getUserInitials = (connection: Connection, isSender: boolean) => {
    const user = isSender ? connection.sender : connection.receiver;
    if (user) {
      return `${user.first_name[0]}${user.last_name[0]}`;
    }
    return 'U';
  };

  const renderConnectionCard = (connection: Connection, type: 'connection' | 'pending' | 'sent') => {
    const isSender = type === 'sent';
    const userName = getUserDisplayName(connection, isSender);
    const userInitials = getUserInitials(connection, isSender);
    const user = isSender ? connection.sender : connection.receiver;

    return (
      <Card key={connection.id} className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.profile_image} alt={userName} />
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{userName}</div>
                <div className="text-sm text-muted-foreground capitalize">
                  {user?.role || 'User'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(connection.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {type === 'connection' && (
                <>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <UserCheck className="w-3 h-3" />
                    Connected
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveConnection(connection.id, userName)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </>
              )}
              
              {type === 'pending' && (
                <>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Pending
                  </Badge>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleAcceptRequest(connection.id, userName)}
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRejectRequest(connection.id, userName)}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Decline
                  </Button>
                </>
              )}
              
              {type === 'sent' && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Request Sent
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Connections
          </CardTitle>
          <CardDescription>
            Manage your professional connections and requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="connections" className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Connections ({connections.length})
              </TabsTrigger>
              <TabsTrigger value="pending" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Pending ({pendingRequests.length})
              </TabsTrigger>
              <TabsTrigger value="sent" className="flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                Sent ({sentRequests.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="connections" className="mt-6">
              {isLoading ? (
                <div className="text-center py-8">Loading connections...</div>
              ) : connections.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No connections yet</p>
                  <p className="text-sm">Start connecting with other professionals</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {connections.map(connection => renderConnectionCard(connection, 'connection'))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending" className="mt-6">
              {isLoading ? (
                <div className="text-center py-8">Loading pending requests...</div>
              ) : pendingRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No pending requests</p>
                  <p className="text-sm">You have no connection requests to review</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map(connection => renderConnectionCard(connection, 'pending'))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="sent" className="mt-6">
              {isLoading ? (
                <div className="text-center py-8">Loading sent requests...</div>
              ) : sentRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <UserPlus className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No sent requests</p>
                  <p className="text-sm">You haven't sent any connection requests yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sentRequests.map(connection => renderConnectionCard(connection, 'sent'))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConnectionManager; 