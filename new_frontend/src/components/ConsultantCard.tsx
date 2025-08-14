
import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MapPin, Clock, DollarSign, Star, MessageSquare, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { connectionService, ConnectionStatus } from '@/services/connectionService';
import { messagingService } from '@/services/messagingService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface ConsultantCardProps {
  id: string;
  user_id?: string; // Add user_id for messaging
  name: string;
  title: string;
  avatarUrl?: string;
  location: string;
  hourlyRate: string;
  availability: string;
  expertise: string[];
  description?: string;
  rating: number;
  reviews: number;
  viewType: 'find' | 'request' | 'connection';
  onSave?: (id: string) => void;
  isSaved?: boolean;
  recommendationScore?: number;
}

const ConsultantCard: React.FC<ConsultantCardProps> = (props) => {
  const { user } = useAuth();
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  console.log('ConsultantCard received all props:', props);
  console.log('ConsultantCard received viewType:', props.viewType);
  console.log('ConsultantCard received name:', props.name);

  const {
    id,
    user_id,
    name,
    title,
    avatarUrl,
    location,
    hourlyRate,
    availability,
    expertise,
    description,
    rating,
    reviews,
    viewType,
    onSave,
    isSaved,
    recommendationScore
  } = props;

  console.log('After destructuring - viewType:', viewType);
  console.log('After destructuring - name:', name);

<<<<<<< HEAD
  // Check if user is organization (can send connection requests)
  const isOrganization = user?.role === 'organization';

  // Debug user authentication
  console.log('Full user object:', JSON.stringify(user, null, 2));
  console.log('User debug:', {
    user: user,
    userRole: user?.role,
    isOrganization: user?.role === 'organization',
    viewType: viewType
  });

  // Load connection status when component mounts
  useEffect(() => {
    console.log('useEffect triggered:', {
      isOrganization,
      viewType,
      id,
      shouldLoad: isOrganization && viewType === 'find'
    });
    
    if (isOrganization && viewType === 'find') {
      console.log('Loading connection status for consultant:', id);
      loadConnectionStatus();
    }
  }, [id, isOrganization, viewType]);

  const loadConnectionStatus = async () => {
    console.log('loadConnectionStatus called for consultant:', id);
    try {
      setIsLoading(true);
      console.log('Calling getConnectionStatus API...');
      const status = await connectionService.getConnectionStatus(id);
      console.log('Connection status received:', status);
      setConnectionStatus(status);
    } catch (error) {
      console.error('Error loading connection status:', error);
      console.log('Error details:', {
        message: error.message,
        response: error.response?.data
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      await connectionService.sendConnectionRequest(id);
      setConnectionStatus({ status: 'pending' });
      toast({
        title: "Connection Request Sent",
        description: `Your connection request has been sent to ${name}.`,
      });
    } catch (error: any) {
      console.error('Error sending connection request:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to send connection request",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleMessage = async (consultantId: string) => {
    console.log('handleMessage called for consultant:', consultantId);
    console.log('Using user_id for messaging:', user_id);
    
    // Use user_id for messaging instead of consultant profile id
    const messagingUserId = user_id || consultantId;
    
    try {
      // Create or get conversation with the consultant
      const messageData = {
        recipient_id: parseInt(messagingUserId),
        content: "Hello! I'd like to start a conversation.",
        message_type: 'text' as const
      };
      
      console.log('Sending initial message to create conversation with user_id:', messagingUserId);
      await messagingService.sendMessage(messageData);
      
      console.log('Conversation created successfully, navigating to messages...');
      
      // Navigate to messages page with consultant ID
      window.location.href = `/organization/messages?consultant=${consultantId}`;
      
      toast({
        title: "Conversation Started",
        description: `Started conversation with ${name}`,
      });
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast({
        title: "Error",
        description: "Failed to start conversation",
        variant: "destructive",
      });
    }
  };

  const truncatedDescription = description.length > 100
=======
  const truncatedDescription = description && description.length > 100
>>>>>>> 6cf3b6f672e9fb12391c1fa833aec045dc69a761
    ? `${description.substring(0, 100)}...`
    : description || 'No description available';

  const renderButtons = () => {
    console.log('renderButtons called:', {
      viewType,
      connectionStatus,
      isLoading,
      isConnecting,
      name
    });
    switch (viewType) {
      case 'find':
        // Show different button states based on connection status
        if (isLoading) {
          return (
            <div className="flex w-full gap-3">
              <Button variant="outline" className="w-full" disabled>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading...
              </Button>
              <Button 
                className={`w-full ${
                  isSaved 
                    ? 'bg-red-100 text-red-700 border border-red-300 hover:bg-red-200' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`} 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSave && onSave(id);
                }}
              >
                {isSaved ? 'Unsave' : 'Save'}
              </Button>
            </div>
          );
        }

        if (connectionStatus?.status === 'pending') {
          return (
            <div className="flex w-full gap-3">
              <Button variant="outline" className="w-full" disabled>
                <MessageSquare className="mr-2 h-4 w-4" />Request Sent
              </Button>
              <Button 
                className={`w-full ${
                  isSaved 
                    ? 'bg-red-100 text-red-700 border border-red-300 hover:bg-red-200' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`} 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSave && onSave(id);
                }}
              >
                {isSaved ? 'Unsave' : 'Save'}
              </Button>
            </div>
          );
        }

        if (connectionStatus?.status === 'accepted') {
          return (
            <div className="flex w-full gap-3">
              <Button 
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleMessage(id);
                }}
              >
                <MessageSquare className="mr-2 h-4 w-4" />Message
              </Button>
              <Button 
                className={`w-full ${
                  isSaved 
                    ? 'bg-red-100 text-red-700 border border-red-300 hover:bg-red-200' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`} 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSave && onSave(id);
                }}
              >
                {isSaved ? 'Unsave' : 'Save'}
              </Button>
            </div>
          );
        }

        return (
          <div className="flex w-full gap-3">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleConnect();
              }}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <MessageSquare className="mr-2 h-4 w-4" />
              )}
              {isConnecting ? 'Sending...' : 'Connect'}
            </Button>
            <Button 
              className={`w-full ${
                isSaved 
                  ? 'bg-red-100 text-red-700 border border-red-300 hover:bg-red-200' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`} 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSave && onSave(id);
              }}
            >
              {isSaved ? 'Unsave' : 'Save'}
            </Button>
          </div>
        );
      case 'request':
        return (
            <div className="flex w-full gap-3">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    // Handle decline action here
                  }}
                >
                  <XCircle className="mr-2 h-4 w-4" />Decline
                </Button>
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    // Handle accept action here
                  }}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />Accept
                </Button>
            </div>
        );
      case 'connection':
        return (
          <Button 
            className="w-full"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleMessage(id);
            }}
          >
            <MessageSquare className="mr-2 h-4 w-4" />Message
          </Button>
        );
      default:
        console.log('No matching viewType found for:', viewType);
        return <div className="bg-red-100 p-2 text-center text-red-600">Debug: viewType = "{viewType}"</div>;
    }
  };

  return (
    <Link to={`/organization/consultant/${id}`} className="block hover:shadow-lg transition-shadow duration-300 rounded-lg">
      <Card className="border-gray-200/80 transition-all duration-300 rounded-lg overflow-hidden flex flex-col h-full">
        <CardContent className="p-5 flex-grow">
            <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-20 w-20">
                    <AvatarImage src={avatarUrl} alt={name} />
                    <AvatarFallback className="bg-blue-100 text-blue-600 font-bold text-xl">
                        {name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                </Avatar>
                <div className="flex-grow">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-gray-900">{name}</h3>
                        {recommendationScore && (
                            <Badge variant="outline" className="ml-2 text-xs bg-blue-50 text-blue-700 border-blue-200">
                                {recommendationScore}% match
                            </Badge>
                        )}
                    </div>
                    <p className="text-sm text-gray-600">{title}</p>
                    <div className="flex items-center gap-1 mt-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-bold text-gray-700">{rating}</span>
                        <span className="text-xs text-gray-500">({reviews} reviews)</span>
                    </div>
                </div>
            </div>
            <p className="text-sm text-gray-700 mb-4">{truncatedDescription}</p>
            <div className="flex flex-wrap gap-2 mb-4">
                {expertise.slice(0, 3).map((skill, index) => (
                    <Badge key={index} variant="secondary">{skill}</Badge>
                ))}
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center"><MapPin className="mr-2 h-4 w-4 text-gray-400" />{location}</div>
              <div className="flex items-center"><DollarSign className="mr-2 h-4 w-4 text-gray-400" />{hourlyRate} / hour</div>
              <div className="flex items-center"><Clock className="mr-2 h-4 w-4 text-gray-400" />{availability}</div>
            </div>
        </CardContent>
        <CardFooter className="p-4 bg-gray-50 border-t" onClick={(e) => e.preventDefault()}>
          {renderButtons()}
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ConsultantCard;
