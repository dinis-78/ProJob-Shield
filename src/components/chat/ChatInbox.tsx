import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { Job, ChatMessage } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  MessageCircleIcon,
  SearchIcon,
  UserIcon,
  ImageIcon,
  DocumentIcon,
  ShieldCheckIcon,
  FilterIcon,
  PinFilledIcon,
  BellOffIcon,
  MicrophoneIcon,
  ChevronDownIcon,
} from '@/components/icons/Icons';

interface ChatInboxProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  selectedJobId?: string;
}

interface ConversationPreview {
  jobId: string;
  jobTitle: string;
  clientName: string;
  lastMessage?: ChatMessage;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  hasUnreadMentions: boolean;
}

const demoUser = {
  id: 'demo-user-1',
  full_name: 'John Builder',
};

export const ChatInbox: React.FC<ChatInboxProps> = ({
  jobs,
  onSelectJob,
  selectedJobId,
}) => {
  const currentUser = demoUser;
  const [conversations, setConversations] = useState<ConversationPreview[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'pinned' | 'muted'>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'unread' | 'name'>('recent');

  useEffect(() => {
    fetchConversations();
  }, [jobs]);

  const fetchConversations = async () => {
    setIsLoading(true);
    try {
      const conversationPreviews: ConversationPreview[] = await Promise.all(
        jobs.map(async (job) => {
          try {
            // Get last message
            const { data: messages } = await supabase
              .from('messages')
              .select('*')
              .eq('job_id', job.id)
              .eq('is_deleted', false)
              .order('created_at', { ascending: false })
              .limit(1);

            // Get unread count
            const { count } = await supabase
              .from('messages')
              .select('id', { count: 'exact' })
              .eq('job_id', job.id)
              .eq('is_deleted', false)
              .not('sender_id', 'eq', currentUser?.id || '')
              .not('read_by', 'cs', `{${currentUser?.id}}`);

            // Get notification preferences
            const { data: prefs } = await supabase
              .from('chat_notification_preferences')
              .select('*')
              .eq('job_id', job.id)
              .eq('user_id', currentUser?.id || '')
              .single();

            // Check for unread mentions
            const { count: mentionCount } = await supabase
              .from('messages')
              .select('id', { count: 'exact' })
              .eq('job_id', job.id)
              .contains('mentions', [currentUser?.id || ''])
              .not('read_by', 'cs', `{${currentUser?.id}}`);

            return {
              jobId: job.id,
              jobTitle: job.title,
              clientName: job.client_name,
              lastMessage: messages?.[0] ? {
                ...messages[0],
                reactions: messages[0].reactions || {},
                read_by: messages[0].read_by || [],
                delivered_to: messages[0].delivered_to || [],
                mentions: messages[0].mentions || [],
              } : undefined,
              unreadCount: count || 0,
              isPinned: false, // Could be stored in preferences
              isMuted: prefs?.muted || false,
              hasUnreadMentions: (mentionCount || 0) > 0,
            };
          } catch (error) {
            return {
              jobId: job.id,
              jobTitle: job.title,
              clientName: job.client_name,
              lastMessage: undefined,
              unreadCount: 0,
              isPinned: false,
              isMuted: false,
              hasUnreadMentions: false,
            };
          }
        })
      );

      setConversations(conversationPreviews);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      // Demo data
      setConversations(
        jobs.map((job, index) => ({
          jobId: job.id,
          jobTitle: job.title,
          clientName: job.client_name,
          lastMessage: {
            id: `demo-${index}`,
            job_id: job.id,
            sender_id: index % 2 === 0 ? 'client-1' : currentUser?.id || '',
            sender_name: index % 2 === 0 ? job.client_name : currentUser?.full_name || '',
            sender_type: index % 2 === 0 ? 'client' : 'contractor',
            content: index % 2 === 0 ? 'Thanks for the update!' : 'Work is progressing well.',
            message_type: 'text',
            read_by: [],
            delivered_to: [],
            reactions: {},
            is_pinned: false,
            is_deleted: false,
            mentions: [],
            created_at: new Date(Date.now() - index * 3600000).toISOString(),
            updated_at: new Date(Date.now() - index * 3600000).toISOString(),
          },
          unreadCount: index % 3 === 0 ? 2 : 0,
          isPinned: index === 0,
          isMuted: index === 2,
          hasUnreadMentions: index === 1,
        }))
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and sort conversations
  const filteredConversations = useMemo(() => {
    let filtered = conversations;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (conv) =>
          conv.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conv.lastMessage?.content?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply type filter
    switch (filterType) {
      case 'unread':
        filtered = filtered.filter((conv) => conv.unreadCount > 0);
        break;
      case 'pinned':
        filtered = filtered.filter((conv) => conv.isPinned);
        break;
      case 'muted':
        filtered = filtered.filter((conv) => conv.isMuted);
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => {
          if (!a.lastMessage && !b.lastMessage) return 0;
          if (!a.lastMessage) return 1;
          if (!b.lastMessage) return -1;
          return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime();
        });
        break;
      case 'unread':
        filtered.sort((a, b) => b.unreadCount - a.unreadCount);
        break;
      case 'name':
        filtered.sort((a, b) => a.jobTitle.localeCompare(b.jobTitle));
        break;
    }

    // Always show pinned at top
    const pinned = filtered.filter((c) => c.isPinned);
    const unpinned = filtered.filter((c) => !c.isPinned);
    return [...pinned, ...unpinned];
  }, [conversations, searchQuery, filterType, sortBy]);

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getMessagePreview = (message?: ChatMessage) => {
    if (!message) return 'No messages yet';

    const isOwnMessage = message.sender_id === currentUser?.id;
    const prefix = isOwnMessage ? 'You: ' : '';

    switch (message.message_type) {
      case 'image':
        return `${prefix}Sent a photo`;
      case 'document':
        return `${prefix}Sent a document`;
      case 'proof_reference':
        return `${prefix}Shared proof entry`;
      case 'voice':
        return `${prefix}Sent a voice message`;
      case 'forwarded':
        return `${prefix}Forwarded a message`;
      default:
        const content = message.content || '';
        return `${prefix}${content.substring(0, 50)}${content.length > 50 ? '...' : ''}`;
    }
  };

  const getMessageIcon = (message?: ChatMessage) => {
    if (!message) return null;

    switch (message.message_type) {
      case 'image':
        return <ImageIcon className="w-4 h-4 text-blue-500 flex-shrink-0" />;
      case 'document':
        return <DocumentIcon className="w-4 h-4 text-orange-500 flex-shrink-0" />;
      case 'proof_reference':
        return <ShieldCheckIcon className="w-4 h-4 text-green-500 flex-shrink-0" />;
      case 'voice':
        return <MicrophoneIcon className="w-4 h-4 text-purple-500 flex-shrink-0" />;
      default:
        return null;
    }
  };

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <MessageCircleIcon className="w-5 h-5" />
            Messages
          </h2>
          {totalUnread > 0 && (
            <Badge className="bg-red-500 text-white">
              {totalUnread} unread
            </Badge>
          )}
        </div>
        <p className="text-sm text-blue-200">
          {filteredConversations.length} conversation{filteredConversations.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Search and Filter */}
      <div className="p-3 border-b space-y-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-9 pr-4 py-2 bg-gray-100 border-0 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Dropdown */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => setShowFilterMenu(!showFilterMenu)}
            >
              <FilterIcon className="w-3 h-3 mr-1" />
              {filterType === 'all' ? 'All' : filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              <ChevronDownIcon className="w-3 h-3 ml-1" />
            </Button>
            {showFilterMenu && (
              <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
                {(['all', 'unread', 'pinned', 'muted'] as const).map((filter) => (
                  <button
                    key={filter}
                    className={`w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100 ${filterType === filter ? 'bg-blue-50 text-blue-600' : ''}`}
                    onClick={() => {
                      setFilterType(filter);
                      setShowFilterMenu(false);
                    }}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs border rounded-lg px-2 py-1.5 bg-white"
          >
            <option value="recent">Most Recent</option>
            <option value="unread">Most Unread</option>
            <option value="name">By Name</option>
          </select>
        </div>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-blue-600 rounded-full animate-spin border-t-transparent" />
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <MessageCircleIcon className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-sm">
              {searchQuery ? 'No conversations found' : 'No conversations yet'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredConversations.map((conv) => {
              const job = jobs.find((j) => j.id === conv.jobId);
              if (!job) return null;

              return (
                <button
                  key={conv.jobId}
                  onClick={() => onSelectJob(job)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    selectedJobId === conv.jobId ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                        {conv.clientName.charAt(0).toUpperCase()}
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                          {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {conv.isPinned && (
                            <PinFilledIcon className="w-3 h-3 text-amber-500" />
                          )}
                          <h3 className={`font-semibold truncate ${conv.unreadCount > 0 ? 'text-black' : 'text-gray-900'}`}>
                            {conv.jobTitle}
                          </h3>
                          {conv.isMuted && (
                            <BellOffIcon className="w-3 h-3 text-gray-400" />
                          )}
                        </div>
                        <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {formatTime(conv.lastMessage?.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate mb-1">
                        {conv.clientName}
                      </p>
                      <div className="flex items-center gap-1">
                        {getMessageIcon(conv.lastMessage)}
                        <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                          {getMessagePreview(conv.lastMessage)}
                        </p>
                      </div>
                      {conv.hasUnreadMentions && (
                        <Badge variant="outline" className="mt-1 text-[10px] border-blue-300 text-blue-600">
                          @mentioned you
                        </Badge>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

export default ChatInbox;
