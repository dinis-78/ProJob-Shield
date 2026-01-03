import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  SendIcon, 
  UserIcon, 
  XIcon, 
  LockIcon, 
  MessageSquareIcon, 
  SearchIcon, 
  FilterIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@/components/icons/Icons';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Simple message type for text-only chat
export interface JobMessage {
  id: string;
  job_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  // Joined from users table or passed in
  sender_name?: string;
  sender_type?: 'contractor' | 'client';
}

interface SearchFilters {
  senderType: 'all' | 'client' | 'contractor';
  dateFrom: string;
  dateTo: string;
}

interface JobTextChatProps {
  jobId: string;
  jobTitle: string;
  jobStatus: 'pending' | 'in_progress' | 'completed' | 'disputed' | 'active' | 'cancelled';
  currentUserId: string;
  currentUserName: string;
  currentUserType?: 'contractor' | 'client';
  clientName?: string;
  contractorName?: string;
  onClose?: () => void;
}

export const JobTextChat: React.FC<JobTextChatProps> = ({
  jobId,
  jobTitle,
  jobStatus,
  currentUserId,
  currentUserName,
  currentUserType = 'contractor',
  clientName = 'Client',
  contractorName = 'Contractor',
  onClose,
}) => {
  const [messages, setMessages] = useState<JobMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Search state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    senderType: 'all',
    dateFrom: '',
    dateTo: '',
  });
  
  const searchInputRef = useRef<HTMLInputElement>(null);
  const messageRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Determine chat access based on job status
  const getChatAccess = useCallback(() => {
    switch (jobStatus) {
      case 'pending':
        return { canRead: false, canWrite: false, message: 'Chat is disabled until job is awarded' };
      case 'in_progress':
      case 'active':
        return { canRead: true, canWrite: true, message: null };
      case 'completed':
        return { canRead: true, canWrite: false, message: 'Chat is read-only for completed jobs' };
      case 'disputed':
        return { canRead: true, canWrite: false, message: 'Chat is read-only during dispute resolution' };
      case 'cancelled':
        return { canRead: true, canWrite: false, message: 'Chat is read-only for cancelled jobs' };
      default:
        return { canRead: false, canWrite: false, message: 'Chat unavailable' };
    }
  }, [jobStatus]);

  const chatAccess = getChatAccess();

  // Filter messages based on search and filters
  const filteredMessages = useMemo(() => {
    return messages.filter(msg => {
      // Filter by sender type
      if (filters.senderType !== 'all' && msg.sender_type !== filters.senderType) {
        return false;
      }
      
      // Filter by date range
      if (filters.dateFrom) {
        const msgDate = new Date(msg.created_at);
        const fromDate = new Date(filters.dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        if (msgDate < fromDate) return false;
      }
      
      if (filters.dateTo) {
        const msgDate = new Date(msg.created_at);
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999);
        if (msgDate > toDate) return false;
      }
      
      return true;
    });
  }, [messages, filters]);

  // Search results - messages that match the search query
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return filteredMessages.filter(msg => 
      msg.message.toLowerCase().includes(query)
    );
  }, [filteredMessages, searchQuery]);

  // Get the current search result message
  const currentSearchResult = searchResults[currentSearchIndex];

  // Check if filters are active
  const hasActiveFilters = filters.senderType !== 'all' || filters.dateFrom || filters.dateTo;

  // Scroll to bottom when messages change
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Scroll to a specific message
  const scrollToMessage = useCallback((messageId: string) => {
    const element = messageRefs.current.get(messageId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Add a brief highlight effect
      element.classList.add('ring-2', 'ring-yellow-400');
      setTimeout(() => {
        element.classList.remove('ring-2', 'ring-yellow-400');
      }, 2000);
    }
  }, []);

  // Navigate to next search result
  const goToNextResult = useCallback(() => {
    if (searchResults.length === 0) return;
    const nextIndex = (currentSearchIndex + 1) % searchResults.length;
    setCurrentSearchIndex(nextIndex);
    scrollToMessage(searchResults[nextIndex].id);
  }, [searchResults, currentSearchIndex, scrollToMessage]);

  // Navigate to previous search result
  const goToPrevResult = useCallback(() => {
    if (searchResults.length === 0) return;
    const prevIndex = currentSearchIndex === 0 ? searchResults.length - 1 : currentSearchIndex - 1;
    setCurrentSearchIndex(prevIndex);
    scrollToMessage(searchResults[prevIndex].id);
  }, [searchResults, currentSearchIndex, scrollToMessage]);

  // Handle search input change
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setCurrentSearchIndex(0);
  }, []);

  // Toggle search panel
  const toggleSearch = useCallback(() => {
    setIsSearchOpen(prev => {
      if (!prev) {
        // Opening search - focus input after render
        setTimeout(() => searchInputRef.current?.focus(), 100);
      } else {
        // Closing search - clear query
        setSearchQuery('');
        setCurrentSearchIndex(0);
      }
      return !prev;
    });
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({
      senderType: 'all',
      dateFrom: '',
      dateTo: '',
    });
  }, []);

  // Keyboard shortcuts for search navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isSearchOpen) return;
      
      if (e.key === 'Enter' && searchResults.length > 0) {
        if (e.shiftKey) {
          goToPrevResult();
        } else {
          goToNextResult();
        }
        e.preventDefault();
      }
      
      if (e.key === 'Escape') {
        toggleSearch();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, searchResults.length, goToNextResult, goToPrevResult, toggleSearch]);

  // Scroll to current search result when it changes
  useEffect(() => {
    if (currentSearchResult) {
      scrollToMessage(currentSearchResult.id);
    }
  }, [currentSearchResult, scrollToMessage]);

  // Fetch messages from database
  const fetchMessages = useCallback(async () => {
    if (!chatAccess.canRead) {
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('job_messages')
        .select('*')
        .eq('job_id', jobId)
        .order('created_at', { ascending: true });

      if (fetchError) throw fetchError;

      // Map messages with sender names (in production, join with users table)
      const mappedMessages: JobMessage[] = (data || []).map(msg => ({
        ...msg,
        sender_name: msg.sender_id === currentUserId ? currentUserName : 
          (currentUserType === 'contractor' ? clientName : contractorName),
        sender_type: msg.sender_id === currentUserId ? currentUserType : 
          (currentUserType === 'contractor' ? 'client' : 'contractor'),
      }));

      setMessages(mappedMessages);
    } catch (err) {
      console.error('Error fetching messages:', err);
      setError('Failed to load messages');
      // Use demo messages for development
      setMessages(getDemoMessages());
    } finally {
      setIsLoading(false);
    }
  }, [jobId, chatAccess.canRead, currentUserId, currentUserName, currentUserType, clientName, contractorName]);

  // Demo messages for development/testing
  const getDemoMessages = (): JobMessage[] => {
    if (!chatAccess.canRead) return [];
    
    const now = Date.now();
    return [
      {
        id: '1',
        job_id: jobId,
        sender_id: 'contractor-1',
        sender_name: contractorName,
        sender_type: 'contractor',
        message: 'Hi! I wanted to update you on the project progress. We completed the foundation work today.',
        created_at: new Date(now - 86400000 * 3).toISOString(), // 3 days ago
      },
      {
        id: '2',
        job_id: jobId,
        sender_id: 'client-1',
        sender_name: clientName,
        sender_type: 'client',
        message: 'That sounds great! Can you share when you expect to start the framing?',
        created_at: new Date(now - 86400000 * 3 + 3600000).toISOString(),
      },
      {
        id: '3',
        job_id: jobId,
        sender_id: 'contractor-1',
        sender_name: contractorName,
        sender_type: 'contractor',
        message: 'We should be able to start framing by next Monday. The materials are already on order.',
        created_at: new Date(now - 86400000 * 2).toISOString(), // 2 days ago
      },
      {
        id: '4',
        job_id: jobId,
        sender_id: 'client-1',
        sender_name: clientName,
        sender_type: 'client',
        message: 'Perfect! I was wondering about the budget for the electrical work. Can we discuss that?',
        created_at: new Date(now - 86400000 * 2 + 7200000).toISOString(),
      },
      {
        id: '5',
        job_id: jobId,
        sender_id: 'contractor-1',
        sender_name: contractorName,
        sender_type: 'contractor',
        message: 'Absolutely. The electrical budget is within the original estimate. I\'ll send you a detailed breakdown tomorrow.',
        created_at: new Date(now - 86400000).toISOString(), // 1 day ago
      },
      {
        id: '6',
        job_id: jobId,
        sender_id: 'client-1',
        sender_name: clientName,
        sender_type: 'client',
        message: 'Thanks! Also, I noticed the weather forecast shows rain next week. Will that affect the framing schedule?',
        created_at: new Date(now - 3600000 * 5).toISOString(), // 5 hours ago
      },
      {
        id: '7',
        job_id: jobId,
        sender_id: 'contractor-1',
        sender_name: contractorName,
        sender_type: 'contractor',
        message: 'Good question! We\'ve planned for that. We have tarps ready and the framing should be covered before any heavy rain.',
        created_at: new Date(now - 3600000 * 2).toISOString(), // 2 hours ago
      },
    ];
  };

  // Subscribe to real-time updates
  useEffect(() => {
    fetchMessages();

    if (!chatAccess.canRead) return;

    // Subscribe to new messages
    const channel = supabase
      .channel(`job_messages:${jobId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'job_messages',
          filter: `job_id=eq.${jobId}`,
        },
        (payload) => {
          const newMsg = payload.new as JobMessage;
          // Add sender info
          newMsg.sender_name = newMsg.sender_id === currentUserId ? currentUserName : 
            (currentUserType === 'contractor' ? clientName : contractorName);
          newMsg.sender_type = newMsg.sender_id === currentUserId ? currentUserType : 
            (currentUserType === 'contractor' ? 'client' : 'contractor');
          
          setMessages((prev) => [...prev, newMsg]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [jobId, fetchMessages, chatAccess.canRead, currentUserId, currentUserName, currentUserType, clientName, contractorName]);

  // Scroll to bottom when messages change (only if not searching)
  useEffect(() => {
    if (!isSearchOpen) {
      scrollToBottom();
    }
  }, [messages, scrollToBottom, isSearchOpen]);

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !chatAccess.canWrite || isSending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    try {
      const { error: insertError } = await supabase
        .from('job_messages')
        .insert({
          job_id: jobId,
          sender_id: currentUserId,
          message: messageText,
        });

      if (insertError) throw insertError;
    } catch (err) {
      console.error('Error sending message:', err);
      // Add message locally for demo mode
      const demoMessage: JobMessage = {
        id: Date.now().toString(),
        job_id: jobId,
        sender_id: currentUserId,
        sender_name: currentUserName,
        sender_type: currentUserType,
        message: messageText,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, demoMessage]);
    } finally {
      setIsSending(false);
    }
  };

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Format timestamp
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Format date for date separators
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Check if we should show date separator
  const shouldShowDateSeparator = (index: number, messageList: JobMessage[]) => {
    if (index === 0) return true;
    const currentDate = new Date(messageList[index].created_at).toDateString();
    const prevDate = new Date(messageList[index - 1].created_at).toDateString();
    return currentDate !== prevDate;
  };

  // Highlight search text in message
  const highlightText = (text: string, query: string, isCurrentResult: boolean) => {
    if (!query.trim()) return text;
    
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    
    return parts.map((part, index) => {
      if (part.toLowerCase() === query.toLowerCase()) {
        return (
          <mark 
            key={index} 
            className={`px-0.5 rounded ${
              isCurrentResult 
                ? 'bg-yellow-400 text-yellow-900' 
                : 'bg-yellow-200 text-yellow-800'
            }`}
          >
            {part}
          </mark>
        );
      }
      return part;
    });
  };

  // Render single message
  const renderMessage = (message: JobMessage, index: number, messageList: JobMessage[]) => {
    const isOwnMessage = message.sender_id === currentUserId;
    const showDateSeparator = shouldShowDateSeparator(index, messageList);
    const isSearchMatch = searchQuery && message.message.toLowerCase().includes(searchQuery.toLowerCase());
    const isCurrentSearchResult = currentSearchResult?.id === message.id;

    return (
      <React.Fragment key={message.id}>
        {showDateSeparator && (
          <div className="flex justify-center my-4">
            <span className="px-3 py-1 text-xs text-gray-500 bg-gray-100 rounded-full">
              {formatDate(message.created_at)}
            </span>
          </div>
        )}
        
        <div 
          ref={(el) => {
            if (el) messageRefs.current.set(message.id, el);
          }}
          className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-3 transition-all duration-300`}
        >
          <div
            className={`max-w-[75%] ${
              isOwnMessage
                ? 'bg-blue-600 text-white rounded-l-xl rounded-tr-xl'
                : 'bg-gray-100 text-gray-900 rounded-r-xl rounded-tl-xl'
            } px-4 py-2 shadow-sm ${
              isCurrentSearchResult ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
            } ${isSearchMatch && !isCurrentSearchResult ? 'ring-1 ring-yellow-300' : ''}`}
          >
            {/* Sender name for messages from others */}
            {!isOwnMessage && (
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-blue-600">
                  {message.sender_name}
                </span>
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1 py-0 ${
                    message.sender_type === 'contractor'
                      ? 'border-blue-300 text-blue-600'
                      : 'border-green-300 text-green-600'
                  }`}
                >
                  {message.sender_type === 'contractor' ? 'Contractor' : 'Client'}
                </Badge>
              </div>
            )}

            {/* Message text with highlighting */}
            <p className="text-sm whitespace-pre-wrap break-words">
              {highlightText(message.message, searchQuery, isCurrentSearchResult)}
            </p>

            {/* Timestamp */}
            <div
              className={`flex items-center justify-end mt-1 ${
                isOwnMessage ? 'text-blue-200' : 'text-gray-400'
              }`}
            >
              <span className="text-[10px]">{formatTime(message.created_at)}</span>
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  };

  // Render chat disabled state
  if (!chatAccess.canRead) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-gray-600 to-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-full">
              <LockIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white">{jobTitle}</h3>
              <p className="text-xs text-gray-300">Chat Disabled</p>
            </div>
          </div>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <XIcon className="w-5 h-5" />
            </Button>
          )}
        </div>

        {/* Disabled message */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <LockIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-medium text-gray-700 mb-2">Chat Unavailable</h4>
          <p className="text-sm text-gray-500 max-w-xs">{chatAccess.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-full">
              <MessageSquareIcon className="w-5 h-5 text-white" />
            </div>
            {chatAccess.canWrite && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-blue-600 rounded-full" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-white">{jobTitle}</h3>
            <p className="text-xs text-blue-200">
              {chatAccess.canWrite ? 'Active Chat' : 'Read Only'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Search button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSearch}
            className={`text-white hover:bg-white/20 ${isSearchOpen ? 'bg-white/20' : ''}`}
            title="Search messages (Ctrl+F)"
          >
            <SearchIcon className="w-5 h-5" />
          </Button>
          
          {/* Filter button */}
          <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={`text-white hover:bg-white/20 relative ${hasActiveFilters ? 'bg-white/20' : ''}`}
                title="Filter messages"
              >
                <FilterIcon className="w-5 h-5" />
                {hasActiveFilters && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-yellow-400 rounded-full" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-4" align="end">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">Filter Messages</h4>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-xs text-gray-500 hover:text-gray-700 h-auto p-1"
                    >
                      Clear all
                    </Button>
                  )}
                </div>
                
                {/* Sender type filter */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-600">Sender</label>
                  <Select
                    value={filters.senderType}
                    onValueChange={(value: 'all' | 'client' | 'contractor') => 
                      setFilters(prev => ({ ...prev, senderType: value }))
                    }
                  >
                    <SelectTrigger className="w-full h-9">
                      <SelectValue placeholder="All senders" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All senders</SelectItem>
                      <SelectItem value="client">Client only</SelectItem>
                      <SelectItem value="contractor">Contractor only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Date range filter */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-600">Date Range</label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-gray-500">From</label>
                      <Input
                        type="date"
                        value={filters.dateFrom}
                        onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500">To</label>
                      <Input
                        type="date"
                        value={filters.dateTo}
                        onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Filter summary */}
                {hasActiveFilters && (
                  <div className="pt-2 border-t">
                    <p className="text-xs text-gray-500">
                      Showing {filteredMessages.length} of {messages.length} messages
                    </p>
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
          
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <XIcon className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Search bar - collapsible */}
      {isSearchOpen && (
        <div className="px-4 py-3 bg-gray-50 border-b animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-9 pr-4 h-9"
              />
            </div>
            
            {/* Search navigation */}
            {searchQuery && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-500 whitespace-nowrap min-w-[60px] text-center">
                  {searchResults.length > 0 
                    ? `${currentSearchIndex + 1} of ${searchResults.length}`
                    : 'No results'
                  }
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={goToPrevResult}
                  disabled={searchResults.length === 0}
                  className="h-8 w-8"
                  title="Previous result (Shift+Enter)"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={goToNextResult}
                  disabled={searchResults.length === 0}
                  className="h-8 w-8"
                  title="Next result (Enter)"
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </Button>
              </div>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSearch}
              className="h-8 w-8"
              title="Close search (Esc)"
            >
              <XIcon className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Search tips */}
          {!searchQuery && (
            <p className="text-xs text-gray-400 mt-2">
              Press Enter to jump to next result, Shift+Enter for previous
            </p>
          )}
        </div>
      )}

      {/* Read-only banner */}
      {!chatAccess.canWrite && chatAccess.message && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-200">
          <div className="flex items-center gap-2 text-amber-700">
            <LockIcon className="w-4 h-4" />
            <span className="text-sm">{chatAccess.message}</span>
          </div>
        </div>
      )}

      {/* Filter active indicator */}
      {hasActiveFilters && !isSearchOpen && (
        <div className="px-4 py-2 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-700">
              <FilterIcon className="w-4 h-4" />
              <span className="text-sm">
                Showing {filteredMessages.length} of {messages.length} messages
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-xs text-blue-600 hover:text-blue-800 h-auto p-1"
            >
              Clear filters
            </Button>
          </div>
        </div>
      )}

      {/* Messages area */}
      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-4 border-blue-600 rounded-full animate-spin border-t-transparent" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="text-sm text-red-500">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchMessages}
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageSquareIcon className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-sm">
              {hasActiveFilters ? 'No messages match your filters' : 'No messages yet'}
            </p>
            {chatAccess.canWrite && !hasActiveFilters && (
              <p className="text-xs text-gray-400 mt-1">Start the conversation!</p>
            )}
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="mt-2"
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <>
            {filteredMessages.map((message, index) => renderMessage(message, index, filteredMessages))}
            <div ref={messagesEndRef} />
          </>
        )}
      </ScrollArea>

      {/* Input area - only show if can write */}
      {chatAccess.canWrite && (
        <div className="p-4 border-t">
          <div className="flex items-center gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1"
              disabled={isSending}
              maxLength={2000}
            />
            <Button
              onClick={handleSendMessage}
              disabled={isSending || !newMessage.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSending ? (
                <div className="w-5 h-5 border-2 border-white rounded-full animate-spin border-t-transparent" />
              ) : (
                <SendIcon className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobTextChat;
