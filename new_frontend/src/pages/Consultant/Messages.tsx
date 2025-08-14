
import React, { useState, useRef, useEffect } from 'react';
import ConsultantTopNav from '@/components/ConsultantTopNav';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  MessageSquare, 
  Users, 
  Mail, 
  Search, 
  Send, 
  Paperclip, 
  MoreVertical,
  Check,
  CheckCheck,
  Clock,
  Phone,
  Video,
  Star,
  Archive,
  UserPlus,
  UserCheck,
  UserX,
  Smile,
  Image,
  File,
  Calendar,
  Settings,
  Filter,
  ChevronLeft,
  Zap,
  Circle,
  Loader2,
  CheckCircle,
  XCircle,
  Building2
} from 'lucide-react';
import { connectionService, ConnectionRequest } from '@/services/connectionService';
import { messagingService, Message, Conversation } from '@/services/messagingService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

const ConsultantMessages = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [activeSection, setActiveSection] = useState<'requests' | 'connections' | 'messages'>('requests');
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Add debugging logs
  useEffect(() => {
    console.log('Auth Debug Info:', {
      user: user,
      token: token ? 'Token exists' : 'No token',
      isAuthenticated: isAuthenticated,
      localStorage: localStorage.getItem('token') ? 'Token in localStorage' : 'No token in localStorage',
      sessionStorage: sessionStorage.getItem('token') ? 'Token in sessionStorage' : 'No token in sessionStorage'
    });
  }, [user, token, isAuthenticated]);

  // Connection requests state
  const [connectionRequests, setConnectionRequests] = useState<ConnectionRequest[]>([]);
  const [connectionRequestsLoading, setConnectionRequestsLoading] = useState(true);
  const [processingRequest, setProcessingRequest] = useState<string | null>(null);

  // Accepted connections state
  const [acceptedConnections, setAcceptedConnections] = useState<ConnectionRequest[]>([]);
  const [acceptedConnectionsLoading, setAcceptedConnectionsLoading] = useState(true);

  // Messaging state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<number | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load connection requests when component mounts or when switching to requests section
  useEffect(() => {
    if (activeSection === 'requests') {
      loadConnectionRequests();
    }
  }, [activeSection]);

  // Load accepted connections when switching to connections section
  useEffect(() => {
    if (activeSection === 'connections') {
      loadAcceptedConnections();
    }
  }, [activeSection]);

  // Load conversations when switching to messages section
  useEffect(() => {
    if (activeSection === 'messages') {
      loadConversations();
    }
  }, [activeSection]);

  // Load messages when a chat is selected
  useEffect(() => {
    if (selectedOrganizationId && activeSection === 'messages') {
      loadMessages(selectedOrganizationId);
    }
  }, [selectedOrganizationId, activeSection]);

  const loadConnectionRequests = async () => {
    try {
      setConnectionRequestsLoading(true);
      const requests = await connectionService.getConsultantConnectionRequests('pending');
      setConnectionRequests(requests);
    } catch (error) {
      console.error('Error loading connection requests:', error);
      toast({
        title: "Error",
        description: "Failed to load connection requests",
        variant: "destructive",
      });
    } finally {
      setConnectionRequestsLoading(false);
    }
  };

  const loadAcceptedConnections = async () => {
    try {
      setAcceptedConnectionsLoading(true);
      const connections = await connectionService.getConsultantConnectionRequests('accepted');
      setAcceptedConnections(connections);
    } catch (error) {
      console.error('Error loading accepted connections:', error);
      toast({
        title: "Error",
        description: "Failed to load accepted connections",
        variant: "destructive",
      });
    } finally {
      setAcceptedConnectionsLoading(false);
    }
  };

  const loadConversations = async () => {
    try {
      setConversationsLoading(true);
      const conversationsData = await messagingService.getConversations();
      setConversations(conversationsData);
      
      // If no chat is selected and we have conversations, select the first one
      if (!selectedChat && conversationsData.length > 0) {
        const firstConversation = conversationsData[0];
        const otherUserId = firstConversation.participant_1_id === user?.id 
          ? firstConversation.participant_2_id 
          : firstConversation.participant_1_id;
        
        setSelectedOrganizationId(otherUserId);
        setSelectedChat({
          id: firstConversation.id,
          organization: {
            name: `Organization ${otherUserId}`, // We'll need to fetch organization details
            title: 'Connected Organization',
            avatarUrl: undefined,
            isOnline: true
          },
          lastMessage: {
            text: firstConversation.last_message_content || 'Start your conversation!',
            timestamp: new Date(firstConversation.last_message_at || firstConversation.created_at),
            isFromMe: false
          },
          unreadCount: firstConversation.participant_1_id === user?.id 
            ? firstConversation.unread_count_participant_1 
            : firstConversation.unread_count_participant_2
        });
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      });
    } finally {
      setConversationsLoading(false);
    }
  };

  const loadMessages = async (organizationId: number) => {
    try {
      setMessagesLoading(true);
      const messagesData = await messagingService.getConversation(organizationId);
      setMessages(messagesData);
    } catch (error) {
      console.error('Error loading messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      setProcessingRequest(requestId);
      await connectionService.acceptConnectionRequest(requestId);
      toast({
        title: "Connection Accepted",
        description: "You have accepted the connection request.",
      });
      loadConnectionRequests(); // Reload to update the list
      loadAcceptedConnections(); // Also refresh accepted connections
    } catch (error) {
      console.error('Error accepting connection request:', error);
      toast({
        title: "Error",
        description: "Failed to accept connection request",
        variant: "destructive",
      });
    } finally {
      setProcessingRequest(null);
    }
  };

  const handleDeclineRequest = async (requestId: string) => {
    try {
      setProcessingRequest(requestId);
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
    } finally {
      setProcessingRequest(null);
    }
  };

  const handleMessageConnection = (connection: ConnectionRequest) => {
    // Switch to messages section
    setActiveSection('messages');
    
    // Use the organization's user ID for messaging (not the organization profile ID)
    const organizationUserId = connection.organization?.user?.id;
    
    if (!organizationUserId) {
      toast({
        title: "Error",
        description: "Organization user ID not found",
        variant: "destructive",
      });
      return;
    }
    
    // Create chat object from connection
    const chat = {
      id: connection.id,
      organization: {
        name: connection.organization?.company_name || 'Organization',
        title: connection.organization?.user.first_name + ' ' + connection.organization?.user.last_name,
        avatarUrl: undefined,
        isOnline: true
      },
      lastMessage: {
        text: 'Connection established. Start your conversation!',
        timestamp: new Date(connection.updated_at),
        isFromMe: false
      },
      unreadCount: 0
    };
    
    setSelectedChat(chat);
    setSelectedOrganizationId(parseInt(organizationUserId));
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedOrganizationId || !user) return;

    try {
      setSendingMessage(true);
      const messageData = {
        recipient_id: selectedOrganizationId,
        content: newMessage.trim()
      };

      const sentMessage = await messagingService.sendMessage(messageData);
      
      // Add the new message to the messages list
      setMessages(prev => [...prev, sentMessage]);
      setNewMessage('');
      
      toast({
        title: "Message Sent",
        description: "Your message has been sent successfully.",
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Convert conversations to chat format for display
  const conversationsList = conversations.map(conversation => {
    const otherUserId = conversation.participant_1_id === user?.id 
      ? conversation.participant_2_id 
      : conversation.participant_1_id;
    
    const unreadCount = conversation.participant_1_id === user?.id 
      ? conversation.unread_count_participant_1 
      : conversation.unread_count_participant_2;

    // Safely handle timestamp
    let timestamp;
    try {
      timestamp = conversation.last_message_at || conversation.created_at;
      if (timestamp) {
        timestamp = new Date(timestamp);
      }
    } catch (error) {
      console.warn('Invalid timestamp for conversation:', conversation.id, error);
      timestamp = undefined;
    }

    return {
      id: conversation.id,
      organization: {
        name: `Organization ${otherUserId}`, // We'll need to fetch organization details
        title: 'Connected Organization',
        avatarUrl: undefined,
        isOnline: true
      },
      lastMessage: {
        text: conversation.last_message_content || 'Start your conversation!',
        timestamp: timestamp,
        isFromMe: conversation.last_message_sender_id === user?.id
      },
      unreadCount: unreadCount || 0,
      otherUserId
    };
  });

  const filteredChats = conversationsList.filter(chat =>
    chat.organization.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.organization.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (date: Date | string | undefined) => {
    if (!date) return '';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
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

  const getStatusIcon = (isRead: boolean) => {
    if (isRead) {
      return <CheckCheck className="h-3 w-3 text-blue-500" />;
    } else {
      return <Check className="h-3 w-3 text-gray-400" />;
    }
  };

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat);
    setSelectedOrganizationId(chat.otherUserId);
  };

  const renderSection = () => {
    if (activeSection === 'requests') {
        return (
          <div className="p-8 h-full">
            <div className="mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Connection Requests
              </h2>
              <p className="text-gray-600">Review and manage incoming connection requests from organizations</p>
            </div>
            
            {connectionRequestsLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
                  <p className="text-gray-600">Loading connection requests...</p>
                </div>
              </div>
            ) : connectionRequests.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Mail className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No connection requests</h3>
                  <p className="text-gray-600 text-center">
                    You don't have any pending connection requests at the moment.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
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
                              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                <Clock className="w-3 h-3 mr-1" />Pending
                              </Badge>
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
                        
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeclineRequest(request.id)}
                            disabled={processingRequest === request.id}
                            className="text-red-600 border-red-300 hover:bg-red-50"
                          >
                            {processingRequest === request.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <XCircle className="w-4 h-4 mr-1" />
                            )}
                            {processingRequest === request.id ? 'Declining...' : 'Decline'}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleAcceptRequest(request.id)}
                            disabled={processingRequest === request.id}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {processingRequest === request.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4 mr-1" />
                            )}
                            {processingRequest === request.id ? 'Accepting...' : 'Accept'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        );
    } else if (activeSection === 'connections') {
        return (
            <div className="p-8 h-full">
                <div className="mb-8">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Connections
                  </h2>
                  <p className="text-gray-600">Manage your established connections with organizations</p>
                </div>
                
                {acceptedConnectionsLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
                      <p className="text-gray-600">Loading connections...</p>
                    </div>
                  </div>
                ) : acceptedConnections.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Users className="h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No connections yet</h3>
                      <p className="text-gray-600 text-center">
                        You don't have any accepted connections yet. Accept connection requests to see them here.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
                    {acceptedConnections.map((connection) => (
                      <Card key={connection.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src="" alt={connection.organization?.user.first_name || 'Organization'} />
                              <AvatarFallback className="bg-green-100 text-green-600">
                                <Building2 className="h-6 w-6" />
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {connection.organization?.user.first_name} {connection.organization?.user.last_name}
                                </h3>
                                <Badge variant="secondary" className="bg-green-100 text-green-800">
                                  <CheckCircle className="w-3 h-3 mr-1" />Connected
                                </Badge>
                              </div>
                              
                              <p className="text-sm text-gray-600 mb-1">
                                <Building2 className="inline w-4 h-4 mr-1" />
                                {connection.organization?.company_name || 'Organization'}
                              </p>
                              
                              <p className="text-sm text-gray-600 mb-3">
                                {connection.organization?.user.email}
                              </p>
                              
                              <p className="text-xs text-gray-500">
                                Connected on {formatDate(connection.updated_at)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full text-blue-600 border-blue-300 hover:bg-blue-50"
                              onClick={() => handleMessageConnection(connection)}
                            >
                              <MessageSquare className="w-4 h-4 mr-1" />
                              Message
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
            </div>
        );
    } else if (activeSection === 'messages') {
        return (
          <div className="flex h-full">
            {/* Chat List */}
            <div className="w-96 border-r border-gray-200/50 flex flex-col h-full bg-gradient-to-b from-gray-50/50 to-white/50">
              {/* Header */}
              <div className="p-6 border-b border-gray-200/50 bg-white/50 backdrop-blur-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Conversations</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search conversations..."
                    className="pl-10 h-11 rounded-xl border-gray-200/50 bg-white/80 backdrop-blur-sm focus:bg-white transition-all duration-200"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              {/* Chat List */}
              <div className="flex-1 overflow-y-auto">
                {conversationsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  </div>
                ) : filteredChats.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                    <MessageSquare className="h-8 w-8 mb-2" />
                    <p className="text-sm">No conversations found</p>
                  </div>
                ) : (
                  filteredChats.map((chat, index) => (
                    <div
                      key={chat.id || `chat-${index}`}
                      className={`p-4 mx-3 my-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedChat?.id === chat.id 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-[1.02]' 
                          : 'hover:bg-white/80 hover:shadow-md'
                      }`}
                      onClick={() => handleChatSelect(chat)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative">
                          <Avatar className="h-12 w-12 ring-2 ring-white/20">
                            <AvatarImage src={chat.organization.avatarUrl} alt={chat.organization.name} />
                            <AvatarFallback className={selectedChat?.id === chat.id ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-600'}>
                              {chat.organization.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          {chat.organization.isOnline && (
                            <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className={`font-semibold truncate text-sm ${
                              selectedChat?.id === chat.id ? 'text-white' : 'text-gray-900'
                            }`}>{chat.organization.name}</h3>
                            <span className={`text-xs flex-shrink-0 ${
                              selectedChat?.id === chat.id ? 'text-white/80' : 'text-gray-500'
                            }`}>{formatTime(chat.lastMessage?.timestamp)}</span>
                          </div>
                          <p className={`text-sm truncate ${
                            selectedChat?.id === chat.id ? 'text-white/90' : 'text-gray-600'
                          }`}>{chat.organization.title}</p>
                          <p className={`text-sm truncate ${
                            selectedChat?.id === chat.id ? 'text-white/80' : 'text-gray-500'
                          }`}>{chat.lastMessage.text}</p>
                        </div>
                        {chat.unreadCount > 0 && (
                          <Badge className={`ml-2 flex-shrink-0 ${
                            selectedChat?.id === chat.id 
                              ? 'bg-white/20 text-white border-white/30' 
                              : 'bg-blue-500 text-white'
                          }`}>
                            {chat.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-gradient-to-b from-white to-gray-50/30">
              {selectedChat ? (
                <>
                  {/* Chat Header */}
                  <div className="p-6 border-b border-gray-200/50 flex items-center justify-between flex-shrink-0 bg-white/80 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12 ring-2 ring-blue-100">
                        <AvatarImage src={selectedChat?.organization.avatarUrl} alt={selectedChat?.organization.name} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
                          {selectedChat?.organization.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{selectedChat?.organization.name}</h3>
                        <p className="text-sm text-gray-600">{selectedChat?.organization.title}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="h-10 w-10 rounded-xl hover:bg-blue-50 hover:text-blue-600">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-10 w-10 rounded-xl hover:bg-blue-50 hover:text-blue-600">
                          <Video className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-10 w-10 rounded-xl hover:bg-blue-50 hover:text-blue-600">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-6">
                    {messagesLoading ? (
                      <div className="flex items-center justify-center h-32">
                        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                        <MessageSquare className="h-8 w-8 mb-2" />
                        <p className="text-sm">No messages yet</p>
                        <p className="text-xs">Start your conversation!</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-xs lg:max-w-md px-5 py-3 rounded-2xl shadow-sm ${
                              message.sender_id === user?.id 
                                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' 
                                : 'bg-white border border-gray-200/50 text-gray-900 shadow-md'
                            }`}>
                              <p className="text-sm leading-relaxed">{message.content}</p>
                              <div className={`flex items-center justify-end gap-2 mt-2 ${
                                message.sender_id === user?.id ? 'text-blue-100' : 'text-gray-500'
                              }`}>
                                <span className="text-xs font-medium">{formatTime(message.created_at)}</span>
                                {message.sender_id === user?.id && getStatusIcon(message.is_read)}
                              </div>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>

                  {/* Message Input */}
                  <div className="p-6 border-t border-gray-200/50 flex-shrink-0 bg-white/80 backdrop-blur-sm">
                    <div className="flex items-center space-x-3">
                      <Button variant="ghost" size="sm" className="h-11 w-11 rounded-xl hover:bg-blue-50 hover:text-blue-600">
                          <Paperclip className="h-4 w-4" />
                      </Button>
                      <Input
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        disabled={sendingMessage}
                        className="flex-1 h-11 rounded-xl border-gray-200/50 bg-white/90 backdrop-blur-sm focus:bg-white transition-all duration-200 px-4"
                      />
                      <Button 
                          onClick={handleSendMessage} 
                          disabled={!newMessage.trim() || sendingMessage}
                          className="h-11 px-6 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
                        >
                          {sendingMessage ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4 mr-2" />
                          )}
                          {sendingMessage ? 'Sending...' : 'Send'}
                        </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a conversation</h3>
                    <p className="text-gray-600">Choose a connection to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-50/30 via-white to-purple-50/30">
      <ConsultantTopNav />
      <div className="flex-1 flex overflow-hidden px-4 py-2 gap-2">
        {/* Modern Sidebar */}
        <nav className="w-64 bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200/50 p-3 space-y-1 flex-shrink-0 shadow-lg">
              <div className="mb-3">
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Messages Hub
                </h1>
                <p className="text-xs text-gray-600 mt-1">Manage your connections and conversations</p>
              </div>

              <Button 
                variant={activeSection === 'requests' ? 'default' : 'ghost'} 
                className={`w-full justify-start h-9 rounded-xl transition-all duration-200 ${
                  activeSection === 'requests' 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg hover:shadow-xl' 
                    : 'hover:bg-blue-50 hover:text-blue-600 text-gray-600'
                }`}
                onClick={() => setActiveSection('requests')}
              >
                <Mail className="mr-3 h-5 w-5" />
                Connection Requests
                <Badge className={`ml-auto ${
                  activeSection === 'requests' 
                    ? 'bg-white/20 text-white border-white/30' 
                    : 'bg-blue-100 text-blue-600'
                }`}>
                  {connectionRequests.length}
                </Badge>
              </Button>

              <Button 
                variant={activeSection === 'connections' ? 'default' : 'ghost'} 
                className={`w-full justify-start h-9 rounded-xl transition-all duration-200 ${
                  activeSection === 'connections' 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg hover:shadow-xl' 
                    : 'hover:bg-blue-50 hover:text-blue-600 text-gray-600'
                }`}
                onClick={() => setActiveSection('connections')}
              >
                <Users className="mr-3 h-5 w-5" />
                Connections
                <Badge className={`ml-auto ${
                  activeSection === 'connections' 
                    ? 'bg-white/20 text-white border-white/30' 
                    : 'bg-blue-100 text-blue-600'
                }`}>
                  {acceptedConnections.length}
                </Badge>
              </Button>

              <Button 
                variant={activeSection === 'messages' ? 'default' : 'ghost'} 
                className={`w-full justify-start h-9 rounded-xl transition-all duration-200 ${
                  activeSection === 'messages' 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg hover:shadow-xl' 
                    : 'hover:bg-blue-50 hover:text-blue-600 text-gray-600'
                }`}
                onClick={() => setActiveSection('messages')}
              >
                <MessageSquare className="mr-3 h-5 w-5" />
                Messages
              </Button>
            </nav>

            {/* Main Content */}
            <main className="flex-1 bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200/50 overflow-hidden shadow-lg">
              <div className="h-full">
                {renderSection()}
              </div>
            </main>
      </div>
    </div>
  );
};

export default ConsultantMessages;

