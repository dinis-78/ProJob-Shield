import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { UnreadMessageCount, MessageDraft, ChatNotificationPreferences } from '@/types';

interface TypingUser {
  jobId: string;
  userId: string;
  userName: string;
  timestamp: number;
}

interface OnlineUser {
  id: string;
  name: string;
  lastSeen: string;
}

interface ChatContextType {
  totalUnreadCount: number;
  unreadByJob: UnreadMessageCount[];
  typingUsers: TypingUser[];
  onlineUsers: OnlineUser[];
  drafts: Record<string, MessageDraft>;
  notificationPrefs: Record<string, ChatNotificationPreferences>;
  setTyping: (jobId: string, isTyping: boolean) => void;
  markJobAsRead: (jobId: string) => void;
  refreshUnreadCounts: () => void;
  saveDraft: (jobId: string, content: string, replyToId?: string) => void;
  getDraft: (jobId: string) => MessageDraft | null;
  clearDraft: (jobId: string) => void;
  updateNotificationPrefs: (jobId: string, prefs: Partial<ChatNotificationPreferences>) => void;
  getNotificationPrefs: (jobId: string) => ChatNotificationPreferences | null;
  exportChat: (jobId: string, jobTitle: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// Demo user
const demoUser = {
  id: 'demo-user-1',
  full_name: 'John Builder',
};

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const currentUser = demoUser;
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [unreadByJob, setUnreadByJob] = useState<UnreadMessageCount[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [drafts, setDrafts] = useState<Record<string, MessageDraft>>({});
  const [notificationPrefs, setNotificationPrefs] = useState<Record<string, ChatNotificationPreferences>>({});

  // Fetch unread counts
  const refreshUnreadCounts = useCallback(async () => {
    if (!currentUser) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .select('job_id, id, read_by')
        .eq('is_deleted', false)
        .not('sender_id', 'eq', currentUser.id);

      if (error) throw error;

      // Count only unread messages (where current user is not in read_by)
      const countsByJob: Record<string, number> = {};
      (data || []).forEach((msg) => {
        const readBy = msg.read_by || [];
        if (!readBy.includes(currentUser.id)) {
          countsByJob[msg.job_id] = (countsByJob[msg.job_id] || 0) + 1;
        }
      });

      const unreadCounts = Object.entries(countsByJob).map(([job_id, count]) => ({
        job_id,
        count,
      }));

      setUnreadByJob(unreadCounts);
      setTotalUnreadCount(unreadCounts.reduce((sum, item) => sum + item.count, 0));
    } catch (error) {
      console.error('Error fetching unread counts:', error);
      // Set demo data
      setUnreadByJob([
        { job_id: 'job-1', count: 3 },
        { job_id: 'job-2', count: 2 },
      ]);
      setTotalUnreadCount(5);
    }
  }, [currentUser]);

  // Mark job messages as read
  const markJobAsRead = useCallback(async (jobId: string) => {
    if (!currentUser) return;

    try {
      // Get all unread messages for this job
      const { data: messages } = await supabase
        .from('messages')
        .select('id, read_by')
        .eq('job_id', jobId)
        .not('sender_id', 'eq', currentUser.id);

      // Update each message to add current user to read_by
      for (const msg of messages || []) {
        const readBy = msg.read_by || [];
        if (!readBy.includes(currentUser.id)) {
          await supabase
            .from('messages')
            .update({ read_by: [...readBy, currentUser.id] })
            .eq('id', msg.id);
        }
      }

      // Update local state
      setUnreadByJob((prev) => prev.filter((item) => item.job_id !== jobId));
      setTotalUnreadCount((prev) => {
        const jobCount = unreadByJob.find((item) => item.job_id === jobId)?.count || 0;
        return Math.max(0, prev - jobCount);
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  }, [currentUser, unreadByJob]);

  // Set typing status
  const setTyping = useCallback(async (jobId: string, isTyping: boolean) => {
    if (!currentUser) return;

    try {
      const channel = supabase.channel(`typing:${jobId}`);
      
      if (isTyping) {
        await channel.send({
          type: 'broadcast',
          event: 'typing',
          payload: {
            userId: currentUser.id,
            userName: currentUser.full_name,
            jobId,
          },
        });
      } else {
        await channel.send({
          type: 'broadcast',
          event: 'stopped_typing',
          payload: {
            userId: currentUser.id,
            jobId,
          },
        });
      }
    } catch (error) {
      console.error('Error setting typing status:', error);
    }
  }, [currentUser]);

  // Draft management
  const saveDraft = useCallback(async (jobId: string, content: string, replyToId?: string) => {
    if (!currentUser) return;

    const draft: MessageDraft = {
      id: `draft-${jobId}`,
      job_id: jobId,
      user_id: currentUser.id,
      content,
      reply_to_id: replyToId,
      updated_at: new Date().toISOString(),
    };

    setDrafts((prev) => ({ ...prev, [jobId]: draft }));

    try {
      await supabase.from('message_drafts').upsert({
        job_id: jobId,
        user_id: currentUser.id,
        content,
        reply_to_id: replyToId,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'job_id,user_id' });
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  }, [currentUser]);

  const getDraft = useCallback((jobId: string): MessageDraft | null => {
    return drafts[jobId] || null;
  }, [drafts]);

  const clearDraft = useCallback(async (jobId: string) => {
    if (!currentUser) return;

    setDrafts((prev) => {
      const newDrafts = { ...prev };
      delete newDrafts[jobId];
      return newDrafts;
    });

    try {
      await supabase
        .from('message_drafts')
        .delete()
        .eq('job_id', jobId)
        .eq('user_id', currentUser.id);
    } catch (error) {
      console.error('Error clearing draft:', error);
    }
  }, [currentUser]);

  // Notification preferences
  const updateNotificationPrefs = useCallback(async (jobId: string, prefs: Partial<ChatNotificationPreferences>) => {
    if (!currentUser) return;

    const existingPrefs = notificationPrefs[jobId] || {
      id: `prefs-${jobId}`,
      user_id: currentUser.id,
      job_id: jobId,
      muted: false,
      priority: 'normal' as const,
      email_notifications: true,
      push_notifications: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const updatedPrefs = { ...existingPrefs, ...prefs, updated_at: new Date().toISOString() };
    setNotificationPrefs((prev) => ({ ...prev, [jobId]: updatedPrefs }));

    try {
      await supabase.from('chat_notification_preferences').upsert({
        user_id: currentUser.id,
        job_id: jobId,
        ...prefs,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,job_id' });
    } catch (error) {
      console.error('Error updating notification preferences:', error);
    }
  }, [currentUser, notificationPrefs]);

  const getNotificationPrefs = useCallback((jobId: string): ChatNotificationPreferences | null => {
    return notificationPrefs[jobId] || null;
  }, [notificationPrefs]);

  // Export chat
  const exportChat = useCallback(async (jobId: string, jobTitle: string) => {
    if (!currentUser) return;

    try {
      const { data, error } = await supabase.functions.invoke('export-chat-pdf', {
        body: { jobId, jobTitle, userId: currentUser.id },
      });

      if (error) throw error;

      if (data?.html) {
        // Open in new window for printing/saving
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(data.html);
          printWindow.document.close();
          printWindow.focus();
          // Auto-trigger print dialog
          setTimeout(() => printWindow.print(), 500);
        }
      }
    } catch (error) {
      console.error('Error exporting chat:', error);
      // Fallback: export as text file
      try {
        const { data: messages } = await supabase
          .from('messages')
          .select('*')
          .eq('job_id', jobId)
          .eq('is_deleted', false)
          .order('created_at', { ascending: true });

        const chatContent = (messages || []).map((m: any) => 
          `[${new Date(m.created_at).toLocaleString()}] ${m.sender_name}: ${m.content || `[${m.message_type}]`}`
        ).join('\n');
        
        const blob = new Blob([chatContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat_${jobTitle}_${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (fallbackError) {
        console.error('Fallback export failed:', fallbackError);
      }
    }
  }, [currentUser]);

  // Load drafts and preferences on mount
  useEffect(() => {
    const loadDraftsAndPrefs = async () => {
      if (!currentUser) return;

      try {
        // Load drafts
        const { data: draftData } = await supabase
          .from('message_drafts')
          .select('*')
          .eq('user_id', currentUser.id);

        if (draftData) {
          const draftsMap: Record<string, MessageDraft> = {};
          draftData.forEach((d) => {
            draftsMap[d.job_id] = d;
          });
          setDrafts(draftsMap);
        }

        // Load notification preferences
        const { data: prefsData } = await supabase
          .from('chat_notification_preferences')
          .select('*')
          .eq('user_id', currentUser.id);

        if (prefsData) {
          const prefsMap: Record<string, ChatNotificationPreferences> = {};
          prefsData.forEach((p) => {
            prefsMap[p.job_id] = p;
          });
          setNotificationPrefs(prefsMap);
        }
      } catch (error) {
        console.error('Error loading drafts and preferences:', error);
      }
    };

    loadDraftsAndPrefs();
  }, [currentUser]);

  // Subscribe to real-time updates
  useEffect(() => {
    refreshUnreadCounts();

    // Subscribe to new messages
    const messagesChannel = supabase
      .channel('global-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const newMessage = payload.new as any;
          if (newMessage.sender_id !== currentUser?.id && !newMessage.is_deleted) {
            // Check if this job is muted
            const prefs = notificationPrefs[newMessage.job_id];
            if (!prefs?.muted) {
              setTotalUnreadCount((prev) => prev + 1);
              setUnreadByJob((prev) => {
                const existing = prev.find((item) => item.job_id === newMessage.job_id);
                if (existing) {
                  return prev.map((item) =>
                    item.job_id === newMessage.job_id
                      ? { ...item, count: item.count + 1 }
                      : item
                  );
                }
                return [...prev, { job_id: newMessage.job_id, count: 1 }];
              });
            }
          }
        }
      )
      .subscribe();

    // Subscribe to presence for online status
    const presenceChannel = supabase.channel('online-users', {
      config: {
        presence: {
          key: currentUser?.id || 'anonymous',
        },
      },
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const users: OnlineUser[] = [];
        Object.entries(state).forEach(([key, value]) => {
          const presenceData = value as any[];
          if (presenceData.length > 0) {
            users.push({
              id: key,
              name: presenceData[0].name || 'Unknown',
              lastSeen: new Date().toISOString(),
            });
          }
        });
        setOnlineUsers(users);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && currentUser) {
          await presenceChannel.track({
            name: currentUser.full_name,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, [currentUser, refreshUnreadCounts, notificationPrefs]);

  // Clean up stale typing indicators
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setTypingUsers((prev) =>
        prev.filter((user) => now - user.timestamp < 3000)
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <ChatContext.Provider
      value={{
        totalUnreadCount,
        unreadByJob,
        typingUsers,
        onlineUsers,
        drafts,
        notificationPrefs,
        setTyping,
        markJobAsRead,
        refreshUnreadCounts,
        saveDraft,
        getDraft,
        clearDraft,
        updateNotificationPrefs,
        getNotificationPrefs,
        exportChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};

export default ChatContext;
