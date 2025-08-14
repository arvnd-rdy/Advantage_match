import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, XCircle, MessageSquare, Clock, Building2, User } from 'lucide-react';
import { connectionService, ConnectionRequest } from '@/services/connectionService';
import { toast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const ConnectionRequests = () => {
  const [connectionRequests, setConnectionRequests] = useState<ConnectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const navigate = useNavigate();

  useEffect(() => {
    loadConnectionRequests();
  }, [activeTab]);

  const loadConnectionRequests = async () => {
    try {
      setLoading(true);
      const requests = await connectionService.getConsultantConnectionRequests(activeTab as any);
      setConnectionRequests(requests);
    } catch (error) {
      console.error('Error loading connection requests:', error);
      toast({
        title: "Error",
        description: "Failed to load connection requests",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId: string) => {
    try {
      await connectionService.acceptConnectionRequest(requestId);
      toast({
        title: "Connection Accepted",
        description: "You have accepted the connection request.",
      });
      loadConnectionRequests(); // Reload to update the list
    } catch (error) {
      console.error('Error accepting connection request:', error);
      toast({
        title: "Error",
        description: "Failed to accept connection request",
        variant: "destructive",
      });
    }
  };

  const handleDecline = async (requestId: string) => {
    try {
      await connectionService.declineConnectionRequest(requestId);
      toast({
        title: "Connection Declined",
        description: "You have declined the connection request.",
      });
      loadConnectionRequests(); // Reload to update the list
    } catch (error) {
      console.error('Error declining connection request:', error);
      toast({
        title: "Error",
        description: "Failed to decline connection request",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'accepted':
        return <Badge variant="secondary" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Accepted</Badge>;
      case 'declined':
        return <Badge variant="secondary" className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Declined</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleMessage = (organizationUserId: string) => {
    // Navigate to the messages page with the organization user
    navigate(`/consultant/messages?contact=${organizationUserId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading connection requests...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Connection Requests</h1>
        <p className="text-gray-600">Manage your incoming connection requests from organizations</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">Pending ({connectionRequests.filter(r => r.status === 'pending').length})</TabsTrigger>
          <TabsTrigger value="accepted">Accepted ({connectionRequests.filter(r => r.status === 'accepted').length})</TabsTrigger>
          <TabsTrigger value="all">All ({connectionRequests.length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {connectionRequests.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <MessageSquare className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No connection requests</h3>
                <p className="text-gray-600 text-center">
                  {activeTab === 'pending' && "You don't have any pending connection requests."}
                  {activeTab === 'accepted' && "You don't have any accepted connections yet."}
                  {activeTab === 'all' && "You don't have any connection requests yet."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {connectionRequests.map((request) => (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src="" alt={request.organization?.user.first_name || 'Organization'} />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <Building2 className="h-6 w-6" />
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {request.organization?.user.first_name} {request.organization?.user.last_name}
                            </h3>
                            {getStatusBadge(request.status)}
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-1">
                            <Building2 className="inline w-4 h-4 mr-1" />
                            {request.organization?.company_name || 'Organization'}
                          </p>
                          
                          <p className="text-sm text-gray-600 mb-3">
                            {request.organization?.user.email}
                          </p>
                          
                          {request.message && (
                            <div className="bg-gray-50 rounded-lg p-3 mb-3">
                              <p className="text-sm text-gray-700">{request.message}</p>
                            </div>
                          )}
                          
                          <p className="text-xs text-gray-500">
                            Requested on {formatDate(request.created_at)}
                          </p>
                        </div>
                      </div>
                      
                      {request.status === 'pending' && (
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDecline(request.id)}
                            className="text-red-600 border-red-300 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Decline
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleAccept(request.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Accept
                          </Button>
                        </div>
                      )}
                      
                      {request.status === 'accepted' && (
                        <div className="flex space-x-2">
<Button
                            onClick={() => handleMessage(request.organization?.user.id)}
                            variant="outline"
                            size="sm"
                            className="text-blue-600 border-blue-300 hover:bg-blue-50"
                          >
                            <MessageSquare className="w-4 h-4 mr-1" />
                            Message
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ConnectionRequests; 