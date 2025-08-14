import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import OrganizationNavBar from '@/components/OrganizationNavBar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { messagingService, Message, Conversation } from '@/services/messagingService';
import { connectionService, ConnectionRequest } from '@/services/connectionService';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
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
  XCircle
} from 'lucide-react';
import RequestCard from '@/components/RequestCard';
import ConnectionCard from '@/components/ConnectionCard';

// Real data will be loaded from API

interface ChatData {
  conversation_id: number;
  other_user_id: number;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
  is_archived: boolean;
}

interface TransformedChatData {
  id: string;
  consultant: {
    name: string;
    title: string;
    avatarUrl?: string;
    isOnline: boolean;
  };
  lastMessage: {
    text: string;
    timestamp: Date | undefined;
    isFromMe: boolean;
  };
  unreadCount: number;
  otherUserId: number;
}

interface MessageData {
  id: string;
  text: string;
  timestamp: string;
  isFromMe: boolean;
  status: string;
}

const OrganizationMessages = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState('messages');
  const [conversations, setConversations] = useState<ChatData[]>([]);
  const [selectedChat, setSelectedChat] = useState<TransformedChatData | null>(null);
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [connections, setConnections] = useState<ConnectionRequest[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get consultant ID from URL parameters
  const consultantId = searchParams.get('consultant');

  // Load connections when component mounts
  useEffect(() => {
    console.log('=== COMPONENT MOUNT DEBUG ===');
    console.log('OrganizationMessages component mounted');
    console.log('Initial user state:', user);
    console.log('=============================');
    loadConnections();
  }, []);

  // Load conversations when switching to messages section
  useEffect(() => {
    if (activeSection === 'messages') {
      // Ensure connections are loaded first, then conversations
      if (connections.length === 0) {
        loadConnections().then(() => {
          loadConversations();
        });
      } else {
        loadConversations();
      }
    }
  }, [activeSection, connections.length]);

  // Handle consultant parameter from URL
  useEffect(() => {
    if (consultantId && user?.id) {
      console.log('Loading conversation with consultant:', consultantId);
      loadConversationWithConsultant(parseInt(consultantId));
    }
  }, [consultantId, user?.id]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (activeSection === 'messages') {
      scrollToBottom();
    }
  }, [messages, activeSection]);

  // Debug user changes
  useEffect(() => {
    console.log('=== USER STATE CHANGE DEBUG ===');
    console.log('User state changed:', user);
    console.log('================================');
  }, [user]);

  const loadConnections = async () => {
    try {
      setConnectionsLoading(true);
      setError(null);
      const realConnections = await connectionService.getOrganizationConnections();
      setConnections(realConnections);
    } catch (error) {
      console.error('Error loading connections:', error);
      setError('Failed to load connections');
      toast({
        title: "Error",
        description: "Failed to load connections",
        variant: "destructive",
      });
    } finally {
      setConnectionsLoading(false);
    }
  };

  const loadConversations = async () => {
    try {
      setConversationsLoading(true);
      setError(null);
      
      // Log current user information
      console.log('=== USER DEBUG INFO ===');
      console.log('Current User ID:', user?.id);
      console.log('Current User Email:', user?.email);
      console.log('Current User Name:', user?.firstName, user?.lastName);
      console.log('Full User Object:', user);
      console.log('========================');
      
      const conversationsData = await messagingService.getConversations();
      console.log('=== CONVERSATIONS DEBUG ===');
      console.log('Raw conversations data:', conversationsData);
      console.log('Number of conversations:', conversationsData.length);
      
      if (conversationsData.length > 0) {
        conversationsData.forEach((conv, index) => {
          console.log(`Conversation ${index + 1}:`, {
            id: conv.id,
            participant_1_id: conv.participant_1_id,
            participant_2_id: conv.participant_2_id,
            last_message_content: conv.last_message_content,
            last_message_at: conv.last_message_at,
            last_message_sender_id: conv.last_message_sender_id,
            unread_count_participant_1: conv.unread_count_participant_1,
            unread_count_participant_2: conv.unread_count_participant_2
          });
        });
      }
      console.log('==========================');
      
      // Use existing connections instead of loading again
      console.log('=== CONNECTIONS DEBUG ===');
      console.log('Existing connections:', connections);
      console.log('Number of connections:', connections.length);
      console.log('==========================');
      
      // Get connected consultant IDs
      const connectedConsultantIds = connections.map(conn => 
        Number(conn.consultant?.id || conn.consultant_id)
      ).filter(id => !isNaN(id));
      
      console.log('Connected consultant IDs:', connectedConsultantIds);
      
      // Filter conversations to only include those with connected consultants
      const filteredConversations = conversationsData.filter(conv => {
        const otherUserId = conv.participant_1_id === user?.id 
          ? conv.participant_2_id 
          : conv.participant_1_id;
        return connectedConsultantIds.includes(otherUserId);
      });
      
      console.log('Filtered conversations:', filteredConversations);
      console.log('Number of filtered conversations:', filteredConversations.length);
      
      // Transform the data to match the expected structure
      const transformedConversations: ChatData[] = filteredConversations.map(conv => {
        const otherUserId = conv.participant_1_id === user?.id 
          ? conv.participant_2_id 
          : conv.participant_1_id;
        
        const unreadCount = conv.participant_1_id === user?.id 
          ? conv.unread_count_participant_1 
          : conv.unread_count_participant_2;
        
        return {
          conversation_id: typeof conv.id === 'string' ? parseInt(conv.id) : Number(conv.id),
          other_user_id: otherUserId,
          last_message: conv.last_message_content || '',
          last_message_time: conv.last_message_at,
          unread_count: unreadCount,
          is_archived: conv.participant_1_id === user?.id 
            ? conv.is_archived_participant_1 
            : conv.is_archived_participant_2
        };
      });
      
      setConversations(transformedConversations);
       
       // If no chat is selected and we have conversations, select the first one
       if (!selectedChat && transformedConversations.length > 0 && user?.id) {
         const firstConversation = transformedConversations[0];
         const otherUserId = firstConversation.other_user_id;
         
         // Validate otherUserId before calling loadConversationWithConsultant
         if (otherUserId && !isNaN(otherUserId)) {
           // Load messages for this conversation
           await loadConversationWithConsultant(otherUserId);
         }
       }
    } catch (error) {
      console.error('Error loading conversations:', error);
      setError('Failed to load conversations');
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      });
    } finally {
      setConversationsLoading(false);
    }
  };

  const loadConversationWithConsultant = async (consultantId: number) => {
    try {
      // Validate consultant ID
      if (!consultantId || isNaN(consultantId)) {
        console.error('Invalid consultant ID:', consultantId);
        toast({
          title: "Error",
          description: "Invalid consultant ID",
          variant: "destructive",
        });
        return;
      }

      setMessagesLoading(true);
      setError(null);
      console.log('=== LOADING CONVERSATION DEBUG ===');
      console.log('Loading conversation with consultant ID:', consultantId);
      console.log('Current user ID:', user?.id);
      console.log('Expected conversation participants:', `${user?.id} <-> ${consultantId}`);
      
      // Load messages for this conversation
      const conversationMessages = await messagingService.getConversation(consultantId);
      console.log('Conversation messages loaded:', conversationMessages);
      console.log('Number of messages:', conversationMessages.length);
      
      if (conversationMessages.length > 0) {
        conversationMessages.forEach((msg, index) => {
          console.log(`Message ${index + 1}:`, {
            id: msg.id,
            sender_id: msg.sender_id,
            receiver_id: msg.receiver_id,
            content: msg.content,
            created_at: msg.created_at,
            is_read: msg.is_read
          });
        });
      }
      console.log('==================================');
      
      // Convert to MessageData format
      const formattedMessages: MessageData[] = conversationMessages.map((msg: any) => ({
        id: msg.id.toString(),
        text: msg.content,
        timestamp: msg.created_at,
        isFromMe: msg.sender_id === user?.id,
        status: msg.is_read ? 'read' : 'sent'
      }));
      
      setMessages(formattedMessages);
      
             // Find the conversation data for this consultant and transform it
       const conversationData = conversations.find(conv => 
         conv.other_user_id === consultantId
       );
       
       if (conversationData) {
         // Transform the conversation data to match the new structure
         const otherUserId = conversationData.other_user_id;
         const unreadCount = conversationData.unread_count;

         let timestamp;
         try {
           timestamp = conversationData.last_message_time;
           if (timestamp) {
             timestamp = new Date(timestamp);
           }
         } catch (error) {
           console.warn('Invalid timestamp for conversation:', conversationData.conversation_id, error);
           timestamp = undefined;
         }

         const transformedChat = {
           id: conversationData.conversation_id.toString(),
           consultant: {
             name: `Consultant ${otherUserId}`,
             title: 'Connected Consultant',
             avatarUrl: undefined,
             isOnline: true
           },
           lastMessage: {
             text: conversationData.last_message || 'Start your conversation!',
             timestamp: timestamp,
             isFromMe: false // We'll need to determine this from the actual message sender
           },
           unreadCount: unreadCount || 0,
           otherUserId
         };
         setSelectedChat(transformedChat);
       } else {
         // Create a mock selectedChat if conversation not found
         const mockChat = {
           id: `chat_${consultantId}`,
           consultant: {
             name: `Consultant ${consultantId}`,
             title: 'Connected Consultant',
             avatarUrl: undefined,
             isOnline: true
           },
           lastMessage: {
             text: 'Start your conversation!',
             timestamp: new Date(),
             isFromMe: false
           },
           unreadCount: 0,
           otherUserId: consultantId
         };
         setSelectedChat(mockChat);
       }
      setActiveSection('messages');
      
      console.log('Conversation loaded successfully');
    } catch (error) {
      console.error('Error loading conversation:', error);
      setError('Failed to load conversation');
      toast({
        title: "Error",
        description: "Failed to load conversation",
        variant: "destructive",
      });
    } finally {
      setMessagesLoading(false);
    }
  };

  // New function to load conversation from connection data
  const loadConversationFromConnection = async (connection: ConnectionRequest) => {
    try {
      const consultantId = connection.consultant?.id || connection.consultant_id;
      
      if (!consultantId) {
        console.error('No consultant ID found in connection:', connection);
        toast({
          title: "Error",
          description: "No consultant ID found",
          variant: "destructive",
        });
        return;
      }

      // Convert to number if it's a string
      const numericConsultantId = typeof consultantId === 'string' ? parseInt(consultantId, 10) : consultantId;
      
      if (isNaN(numericConsultantId)) {
        console.error('Invalid consultant ID:', consultantId);
        toast({
          title: "Error",
          description: "Invalid consultant ID",
          variant: "destructive",
        });
        return;
      }

      console.log('Loading conversation from connection with consultant ID:', numericConsultantId);
      await loadConversationWithConsultant(numericConsultantId);
    } catch (error) {
      console.error('Error loading conversation from connection:', error);
      toast({
        title: "Error",
        description: "Failed to load conversation from connection",
        variant: "destructive",
      });
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Initialize with empty data when component loads
  useEffect(() => {
    if (activeSection === 'messages') {
      setSelectedChat(null);
      setMessages([]);
    }
  }, [activeSection]);

  const handleSendMessage = async () => {
    if (newMessage.trim() && selectedChat) {
      try {
        setSendingMessage(true);
        
        // Get the consultant ID from the selected chat
        const consultantId = selectedChat.otherUserId;
        
        // Send the message via API
        await messagingService.sendMessage({
          recipient_id: consultantId,
          content: newMessage
        });
        
        // Add the message to the local state
        const newMsg: MessageData = {
          id: `msg_${Date.now()}`,
          text: newMessage,
          timestamp: new Date().toISOString(),
          isFromMe: true,
          status: 'sent'
        };
        
        setMessages(prev => [...prev, newMsg]);
        setNewMessage('');
        
        // Reload conversations to update the last message
        await loadConversations();
        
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
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Convert conversations to chat format for display (using actual API response structure)
  const conversationsList = conversations.map(conversation => {
    // Use the actual API response structure
    const otherUserId = conversation.other_user_id;
    const unreadCount = conversation.unread_count;

    // Find the connection to get consultant details
    const connection = connections.find(conn => 
      Number(conn.consultant?.id || conn.consultant_id) === otherUserId
    );
    
    // Get consultant name from connection or fallback to generic name
    let consultantName = `Consultant ${otherUserId}`;
    if (connection?.consultant?.user?.first_name && connection?.consultant?.user?.last_name) {
      consultantName = `${connection.consultant.user.first_name} ${connection.consultant.user.last_name}`;
    } else if (connection?.consultant?.user?.first_name) {
      consultantName = connection.consultant.user.first_name;
    }

    // Safely handle timestamp
    let timestamp;
    try {
      timestamp = conversation.last_message_time;
      if (timestamp) {
        timestamp = new Date(timestamp);
      }
    } catch (error) {
      console.warn('Invalid timestamp for conversation:', conversation.conversation_id, error);
      timestamp = undefined;
    }

    return {
      id: conversation.conversation_id.toString(),
      consultant: {
        name: consultantName,
        title: connection?.consultant?.title || 'Connected Consultant',
        avatarUrl: undefined,
        isOnline: true
      },
      lastMessage: {
        text: conversation.last_message || 'Start your conversation!',
        timestamp: timestamp,
        isFromMe: false // We'll need to determine this from the actual message sender
      },
      unreadCount: unreadCount || 0,
      otherUserId
    };
  });

  const filteredChats = conversationsList.filter(chat =>
    chat.consultant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.consultant.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (timestamp: string | undefined) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <Check className="h-4 w-4 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="h-4 w-4 text-gray-500" />;
      case 'read':
        return <CheckCheck className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const renderSection = () => {
    if (activeSection === 'requests') {
        return (
          <div className="p-8 h-full">
            <div className="mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Connection Requests
              </h2>
              <p className="text-gray-600">Review and manage incoming connection requests from consultants</p>
            </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
               <div className="col-span-full flex justify-center items-center py-12">
                 <div className="text-center">
                   <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                   <h3 className="text-lg font-medium text-gray-900 mb-2">No connection requests</h3>
                   <p className="text-gray-600">You don't have any pending connection requests at the moment.</p>
                 </div>
               </div>
             </div>
          </div>
        );
    } else if (activeSection === 'connections') {
        return (
          <div className="p-8 h-full">
            <div className="mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Connections
              </h2>
              <p className="text-gray-600">Manage your established connections with consultants</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
              {connectionsLoading ? (
                <div className="col-span-full flex justify-center items-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading connections...</p>
                  </div>
                </div>
                             ) : error ? (
                 <div className="col-span-full flex justify-center items-center py-12">
                   <div className="text-center">
                     <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
                     <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading connections</h3>
                     <p className="text-gray-600 mb-4">{error}</p>
                     <Button onClick={loadConnections} variant="outline">
                       Try Again
                     </Button>
                   </div>
                 </div>
               ) : connections.length === 0 ? (
                 <div className="col-span-full flex justify-center items-center py-12">
                   <div className="text-center">
                     <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                     <h3 className="text-lg font-medium text-gray-900 mb-2">No connections yet</h3>
                     <p className="text-gray-600">You don't have any accepted connections yet. Send connection requests to see them here.</p>
                   </div>
                 </div>
               ) : (
                connections.map(connection => (
                  <ConnectionCard 
                    key={connection.id}
                    id={connection.consultant?.id || connection.consultant_id}
                    name={`${connection.consultant?.user?.first_name || ''} ${connection.consultant?.user?.last_name || ''}`}
                    title={connection.consultant?.title || 'Consultant'}
                    location="Location not available"
                    description="Connected consultant"
                    expertise={[]}
                    rating={0}
                    reviews={0}
                    hourlyRate="0"
                    availability={`Connected on ${new Date(connection.created_at).toLocaleDateString()}`}
                    avatarUrl={undefined}
                                         onMessage={(id) => {
                       console.log('Message connection:', id);
                       loadConversationFromConnection(connection);
                     }}
                  />
                ))
              )}
            </div>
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
                       <div className="flex justify-center items-center py-12">
                         <div className="text-center">
                           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                           <p className="text-gray-600">Loading conversations...</p>
                         </div>
                       </div>
                     ) : filteredChats.length === 0 ? (
                       <div className="flex justify-center items-center py-12">
                         <div className="text-center">
                           <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                           <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations yet</h3>
                           <p className="text-gray-600">Start a conversation by clicking "Message" on a connection.</p>
                         </div>
                       </div>
                                           ) : (
                        <>
                                                     {/* Show conversations if available */}
                           {filteredChats.length > 0 && filteredChats.map((chat) => {
                             return (
                               <div
                                 key={chat.id}
                                 onClick={() => loadConversationWithConsultant(chat.otherUserId)}
                                 className={`p-4 border-b border-gray-100 cursor-pointer transition-all duration-200 hover:bg-blue-50 ${
                                   selectedChat?.id === chat.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                                 }`}
                               >
                                 <div className="flex items-center space-x-3">
                                   <Avatar className="h-12 w-12">
                                     <AvatarImage src="" alt="Consultant" />
                                     <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
                                       {chat.consultant.name.charAt(0)}
                                     </AvatarFallback>
                                   </Avatar>
                                   <div className="flex-1 min-w-0">
                                     <div className="flex items-center justify-between">
                                       <h4 className="text-sm font-semibold text-gray-900 truncate">
                                         {chat.consultant.name}
                                       </h4>
                                       {chat.unreadCount > 0 && (
                                         <Badge className="bg-blue-500 text-white text-xs px-2 py-1">
                                           {chat.unreadCount}
                                         </Badge>
                                       )}
                                     </div>
                                     <p className="text-sm text-gray-600 truncate mt-1">
                                       {chat.lastMessage.text}
                                     </p>
                                     {chat.lastMessage.timestamp && (
                                       <p className="text-xs text-gray-400 mt-1">
                                         {formatTime(chat.lastMessage.timestamp.toISOString())}
                                       </p>
                                     )}
                                   </div>
                                 </div>
                               </div>
                             );
                           })}
                          
                          {/* Show connections as fallback if no conversations */}
                          {filteredChats.length === 0 && connections.length > 0 && (
                            <div className="p-4">
                              <h4 className="text-sm font-semibold text-gray-700 mb-3">Your Connections</h4>
                              {connections.map((connection) => {
                                const consultantId = connection.consultant?.id || connection.consultant_id;
                                const consultantName = connection.consultant?.user?.first_name && connection.consultant?.user?.last_name 
                                  ? `${connection.consultant.user.first_name} ${connection.consultant.user.last_name}`
                                  : `Consultant ${consultantId}`;
                                
                                return (
                                  <div
                                    key={connection.id}
                                    onClick={() => loadConversationFromConnection(connection)}
                                    className="p-3 border border-gray-200 rounded-lg cursor-pointer transition-all duration-200 hover:bg-blue-50 mb-2"
                                  >
                                    <div className="flex items-center space-x-3">
                                      <Avatar className="h-10 w-10">
                                        <AvatarImage src="" alt="Consultant" />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold text-sm">
                                          {consultantName.charAt(0)}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-semibold text-gray-900 truncate">
                                          {consultantName}
                                        </h4>
                                        <p className="text-xs text-gray-600 truncate mt-1">
                                          Click to start conversation
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </>
                      )}
                   </div>
                </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-gradient-to-b from-white to-gray-50/30">
            {selectedChat ? (
              <>
                                 {/* Chat Header */}
                 <div className="p-6 border-b border-gray-200/50 flex items-center justify-between flex-shrink-0 bg-white/80 backdrop-blur-sm">
                   <div className="flex items-center">
                                           <Avatar className="h-12 w-12 ring-2 ring-blue-100">
                        <AvatarImage src="" alt="Consultant" />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
                          {selectedChat?.consultant?.name?.charAt(0) || 'C'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="ml-4">
                        <h3 className="font-bold text-gray-900 text-lg">
                          {selectedChat?.consultant?.name || 'Consultant'}
                        </h3>
                        <p className="text-sm text-gray-600">{selectedChat?.consultant?.title || 'Connected Consultant'}</p>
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
                   <div className="space-y-6">
                     {messagesLoading ? (
                       <div className="flex justify-center items-center py-12">
                         <div className="text-center">
                           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                           <p className="text-gray-600">Loading messages...</p>
                         </div>
                       </div>
                     ) : messages.length === 0 ? (
                       <div className="flex justify-center items-center py-12">
                         <div className="text-center">
                           <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                           <h3 className="text-lg font-medium text-gray-900 mb-2">No messages yet</h3>
                           <p className="text-gray-600">Start the conversation by sending a message.</p>
                         </div>
                       </div>
                     ) : (
                       messages.map((message) => (
                         <div
                           key={message.id}
                           className={`flex ${message.isFromMe ? 'justify-end' : 'justify-start'}`}
                         >
                           <div
                             className={`max-w-xs lg:max-w-md px-5 py-3 rounded-2xl shadow-sm ${
                               message.isFromMe
                                 ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                                 : 'bg-white border border-gray-200/50 text-gray-900 shadow-md'
                             }`}
                           >
                             <p className="text-sm leading-relaxed">{message.text}</p>
                             <div className={`flex items-center justify-end mt-2 space-x-2 ${
                               message.isFromMe ? 'text-blue-100' : 'text-gray-500'
                             }`}>
                               <span className="text-xs font-medium">{formatTime(message.timestamp)}</span>
                               {message.isFromMe && (
                                 <div className="flex items-center">
                                   {getStatusIcon(message.status)}
                                 </div>
                               )}
                             </div>
                           </div>
                         </div>
                       ))
                     )}
                     <div ref={messagesEndRef} />
                   </div>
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
                      className="flex-1 h-11 rounded-xl border-gray-200/50 bg-white/90 backdrop-blur-sm focus:bg-white transition-all duration-200 px-4"
                    />
                    <Button 
                      onClick={handleSendMessage} 
                      disabled={!newMessage.trim() || sendingMessage}
                      className="h-11 px-6 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
                    >
                      {sendingMessage ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MessageSquare className="h-12 w-12 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No conversation selected</h3>
                  <p className="text-gray-600">Choose a conversation from the sidebar to start messaging</p>
                </div>
            </div>
            )}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <OrganizationNavBar />
      <div className="flex-1 flex overflow-hidden px-4 py-2 gap-2">
        {/* Left Sidebar */}
        <nav className="w-64 bg-white border-r border-gray-200 p-3 space-y-1 flex-shrink-0 rounded-lg">
          <div className="mb-3">
            <h1 className="text-lg font-bold text-gray-900">Messages Hub</h1>
            <p className="text-xs text-gray-600 mt-1">Manage your connections and conversations</p>
          </div>
          
          <Button 
            onClick={() => setActiveSection('requests')} 
            variant={activeSection === 'requests' ? 'default' : 'ghost'} 
            className={`w-full justify-start h-9 rounded-lg transition-all duration-200 ${
              activeSection === 'requests' 
                ? 'bg-blue-600 text-white' 
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <Mail className="mr-3 h-4 w-4" />
            Connection Requests
                         <Badge className={`ml-auto ${
               activeSection === 'requests' 
                 ? 'bg-white/20 text-white' 
                 : 'bg-blue-100 text-blue-600'
             }`}>
               0
             </Badge>
          </Button>
          
          <Button 
            onClick={() => setActiveSection('connections')} 
            variant={activeSection === 'connections' ? 'default' : 'ghost'} 
            className={`w-full justify-start h-9 rounded-lg transition-all duration-200 ${
              activeSection === 'connections' 
                ? 'bg-blue-600 text-white' 
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <Users className="mr-3 h-4 w-4" />
            Connections
                         <Badge className={`ml-auto ${
               activeSection === 'connections' 
                 ? 'bg-white/20 text-white' 
                 : 'bg-blue-100 text-blue-600'
             }`}>
               {connections.length}
             </Badge>
          </Button>
          
          <Button 
            onClick={() => setActiveSection('messages')} 
            variant={activeSection === 'messages' ? 'default' : 'ghost'} 
            className={`w-full justify-start h-9 rounded-lg transition-all duration-200 ${
              activeSection === 'messages' 
                ? 'bg-blue-600 text-white' 
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <MessageSquare className="mr-3 h-4 w-4" />
            Messages
          </Button>
        </nav>
        
        {/* Right Main Content */}
        <main className="flex-1 bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="h-full">
            {renderSection()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default OrganizationMessages;

