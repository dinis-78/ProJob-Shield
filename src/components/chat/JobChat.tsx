import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { uploadChatAttachment, getChatAttachmentUrl } from '@/lib/storage';
import { ChatMessage, ProofEntry, MessageReaction, LinkPreview, ChatNotificationPreferences } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import {
  SendIcon, PaperclipIcon, ImageIcon, DocumentIcon, XIcon, CheckIcon, CheckDoubleIcon,
  ShieldCheckIcon, UserIcon, PhoneIcon, VideoIcon, SearchIcon, MicrophoneIcon,
  PinIcon, PinFilledIcon, ReplyIcon, ForwardIcon, SmileIcon, TrashIcon, CopyIcon,
  DownloadIcon, AtSymbolIcon, SettingsIcon, BellIcon, BellOffIcon, FilterIcon,
  ClockIcon, PlayIcon, PauseIcon, ExportIcon, SparklesIcon, RefreshIcon,
  TranslateIcon, LanguageIcon, MailIcon,
} from '@/components/icons/Icons';

import { MessageActions } from './MessageActions';
import { VoiceRecorder } from './VoiceRecorder';
import { FilePreviewModal } from './FilePreviewModal';
import { contractorImages, homeownerImages, subcontractorImages, teamMemberData } from '@/data/sampleData';

interface JobChatProps {
  jobId: string;
  jobTitle: string;
  jobStatus?: string;
  jobType?: string;
  clientName?: string;
  proofEntries?: ProofEntry[];
  participants?: { id: string; name: string; type: string; image?: string }[];
  onClose?: () => void;
}

const demoUser = {
  id: 'demo-user-1',
  full_name: 'John Builder',
  image: contractorImages[0],
};

// Map sender IDs to user images for demo
const userImageMap: Record<string, string> = {
  'demo-user-1': contractorImages[0],
  'contractor-1': contractorImages[0],
  'contractor-2': contractorImages[1],
  'client-1': homeownerImages[0],
  'client-2': homeownerImages[1],
  'sub-1': subcontractorImages[0],
  'sub-2': subcontractorImages[1],
  'team-1': teamMemberData[0].image,
  'team-2': teamMemberData[1].image,
  'team-3': teamMemberData[2].image,
};

// Get user image by sender ID or type
const getUserImage = (senderId: string, senderType?: string): string => {
  if (userImageMap[senderId]) {
    return userImageMap[senderId];
  }
  // Fallback based on type
  if (senderType === 'contractor') {
    return contractorImages[Math.abs(senderId.charCodeAt(0)) % contractorImages.length];
  }
  if (senderType === 'client') {
    return homeownerImages[Math.abs(senderId.charCodeAt(0)) % homeownerImages.length];
  }
  if (senderType === 'subcontractor') {
    return subcontractorImages[Math.abs(senderId.charCodeAt(0)) % subcontractorImages.length];
  }
  return contractorImages[0];
};

interface TypingIndicator {
  userId: string;
  userName: string;
  userImage?: string;
  timestamp: number;
}

interface SmartReplySuggestion {
  text: string;
  isLoading?: boolean;
}

interface TranslationResult {
  translatedText: string;
  detectedLanguage: string;
  detectedLanguageName: string;
  isTranslated: boolean;
}

// Supported languages for translation
const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ru', name: 'Russian' },
  { code: 'nl', name: 'Dutch' },
  { code: 'pl', name: 'Polish' },
  { code: 'vi', name: 'Vietnamese' },
];

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

// URL regex for link detection
const URL_REGEX = /(https?:\/\/[^\s]+)/g;

export const JobChat: React.FC<JobChatProps> = ({
  jobId,
  jobTitle,
  jobStatus = 'in_progress',
  jobType = 'general',
  clientName = 'Client',
  proofEntries = [],
  participants = [],
  onClose,
}) => {
  const currentUser = demoUser;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [showProofSelector, setShowProofSelector] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [typingUsers, setTypingUsers] = useState<TypingIndicator[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  // Enhanced features state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [forwardingMessage, setForwardingMessage] = useState<ChatMessage | null>(null);
  const [pinnedMessages, setPinnedMessages] = useState<ChatMessage[]>([]);
  const [showPinnedMessages, setShowPinnedMessages] = useState(false);
  const [filePreview, setFilePreview] = useState<{ url: string; name: string; type: 'image' | 'document' | 'pdf' } | null>(null);
  const [showMentionSuggestions, setShowMentionSuggestions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState<ChatNotificationPreferences | null>(null);
  const [firstUnreadIndex, setFirstUnreadIndex] = useState<number | null>(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [messageFilter, setMessageFilter] = useState<'all' | 'images' | 'documents' | 'links'>('all');
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  
  // Smart Reply state
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const [isLoadingSmartReplies, setIsLoadingSmartReplies] = useState(false);
  const [showSmartReplies, setShowSmartReplies] = useState(true);
  
  // Translation state
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [autoTranslate, setAutoTranslate] = useState(false);
  const [messageTranslations, setMessageTranslations] = useState<Record<string, TranslationResult>>({});
  const [translatingMessageId, setTranslatingMessageId] = useState<string | null>(null);
  const [detectedLanguages, setDetectedLanguages] = useState<Record<string, { code: string; name: string }>>({});
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const firstUnreadRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const draftTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const smartReplyTimeoutRef = useRef<NodeJS.Timeout | null>(null);


  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Auto-save draft
  const saveDraft = useCallback(async (content: string) => {
    if (!currentUser) return;
    try {
      await supabase.from('message_drafts').upsert({
        job_id: jobId,
        user_id: currentUser.id,
        content,
        reply_to_id: replyingTo?.id || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'job_id,user_id' });
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  }, [jobId, currentUser, replyingTo]);

  // Load draft and language preference on mount
  useEffect(() => {
    const loadDraft = async () => {
      if (!currentUser) return;
      try {
        const { data } = await supabase
          .from('message_drafts')
          .select('*')
          .eq('job_id', jobId)
          .eq('user_id', currentUser.id)
          .single();
        
        if (data?.content) {
          setNewMessage(data.content);
        }
      } catch (error) {
        // No draft found
      }
    };
    
    // Load saved language preference from localStorage
    const savedLanguage = localStorage.getItem('chat_preferred_language');
    if (savedLanguage) {
      setPreferredLanguage(savedLanguage);
    }
    const savedAutoTranslate = localStorage.getItem('chat_auto_translate');
    if (savedAutoTranslate) {
      setAutoTranslate(savedAutoTranslate === 'true');
    }
    
    loadDraft();
  }, [jobId, currentUser]);

  // Save language preference when changed
  useEffect(() => {
    localStorage.setItem('chat_preferred_language', preferredLanguage);
  }, [preferredLanguage]);

  useEffect(() => {
    localStorage.setItem('chat_auto_translate', String(autoTranslate));
  }, [autoTranslate]);

  // Detect language of incoming messages
  const detectMessageLanguage = useCallback(async (messageId: string, text: string) => {
    if (!text || text.trim().length < 3) return;
    
    try {
      const { data, error } = await supabase.functions.invoke('translate-message', {
        body: {
          text,
          detectOnly: true,
          targetLanguage: preferredLanguage,
        },
      });

      if (error) throw error;
      
      if (data?.detected_language_code && data.is_foreign) {
        setDetectedLanguages(prev => ({
          ...prev,
          [messageId]: {
            code: data.detected_language_code,
            name: data.detected_language_name,
          },
        }));
        
        // Auto-translate if enabled
        if (autoTranslate) {
          handleTranslateMessage(messageId, text);
        }
      }
    } catch (error) {
      console.error('Error detecting language:', error);
    }
  }, [preferredLanguage, autoTranslate]);

  // Translate a message
  const handleTranslateMessage = useCallback(async (messageId: string, text: string) => {
    if (!text || messageTranslations[messageId]) return;
    
    setTranslatingMessageId(messageId);
    
    try {
      const { data, error } = await supabase.functions.invoke('translate-message', {
        body: {
          text,
          targetLanguage: preferredLanguage,
        },
      });

      if (error) throw error;
      
      if (data?.translated_text) {
        setMessageTranslations(prev => ({
          ...prev,
          [messageId]: {
            translatedText: data.translated_text,
            detectedLanguage: data.detected_language_code,
            detectedLanguageName: data.detected_language_name,
            isTranslated: data.is_translated,
          },
        }));
      }
    } catch (error) {
      console.error('Error translating message:', error);
    } finally {
      setTranslatingMessageId(null);
    }
  }, [preferredLanguage, messageTranslations]);

  // Clear translation for a message (show original)
  const handleShowOriginal = useCallback((messageId: string) => {
    setMessageTranslations(prev => {
      const newTranslations = { ...prev };
      delete newTranslations[messageId];
      return newTranslations;
    });
  }, []);

  // Handle typing indicator
  const handleTyping = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      const channel = supabase.channel(`typing:${jobId}`);
      channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId: currentUser.id, userName: currentUser.full_name },
      });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      const channel = supabase.channel(`typing:${jobId}`);
      channel.send({
        type: 'broadcast',
        event: 'stopped_typing',
        payload: { userId: currentUser.id },
      });
    }, 2000);
  }, [isTyping, jobId, currentUser]);

  // Handle message input change with draft saving and mention detection
  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewMessage(value);
    handleTyping();

    // Check for @mentions
    const lastAtIndex = value.lastIndexOf('@');
    if (lastAtIndex !== -1) {
      const query = value.slice(lastAtIndex + 1).split(' ')[0];
      if (query.length > 0) {
        setMentionQuery(query);
        setShowMentionSuggestions(true);
      } else {
        setShowMentionSuggestions(false);
      }
    } else {
      setShowMentionSuggestions(false);
    }

    // Auto-save draft
    if (draftTimeoutRef.current) clearTimeout(draftTimeoutRef.current);
    draftTimeoutRef.current = setTimeout(() => saveDraft(value), 1000);
  };

  // Insert mention
  const insertMention = (name: string, id: string) => {
    const lastAtIndex = newMessage.lastIndexOf('@');
    const beforeMention = newMessage.slice(0, lastAtIndex);
    setNewMessage(`${beforeMention}@${name} `);
    setShowMentionSuggestions(false);
  };

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('job_id', jobId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      const msgs = (data || []).map(msg => ({
        ...msg,
        reactions: msg.reactions || {},
        read_by: msg.read_by || [],
        delivered_to: msg.delivered_to || [],
        mentions: msg.mentions || [],
        is_pinned: msg.is_pinned || false,
        is_deleted: msg.is_deleted || false,
      }));
      
      setMessages(msgs);
      
      // Find first unread message
      const firstUnread = msgs.findIndex(
        msg => msg.sender_id !== currentUser?.id && !msg.read_by?.includes(currentUser?.id || '')
      );
      setFirstUnreadIndex(firstUnread >= 0 ? firstUnread : null);
      
      // Get pinned messages
      setPinnedMessages(msgs.filter(m => m.is_pinned));
      
      // Detect languages for messages from other users
      msgs.forEach(msg => {
        if (msg.sender_id !== currentUser?.id && msg.content) {
          detectMessageLanguage(msg.id, msg.content);
        }
      });
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages(getSampleMessages());
    } finally {
      setIsLoading(false);
    }
  }, [jobId, currentUser, detectMessageLanguage]);

  // Subscribe to real-time updates
  useEffect(() => {
    fetchMessages();

    const messagesChannel = supabase
      .channel(`messages:${jobId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `job_id=eq.${jobId}` },
        (payload) => {
          const newMsg = {
            ...payload.new,
            reactions: payload.new.reactions || {},
            read_by: payload.new.read_by || [],
            delivered_to: payload.new.delivered_to || [],
            mentions: payload.new.mentions || [],
          } as ChatMessage;
          setMessages((prev) => [...prev, newMsg]);
          
          // Detect language for new message from others
          if (newMsg.sender_id !== currentUser?.id && newMsg.content) {
            detectMessageLanguage(newMsg.id, newMsg.content);
          }
        }
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: `job_id=eq.${jobId}` },
        (payload) => {
          setMessages((prev) =>
            prev.map((msg) => msg.id === payload.new.id ? { ...msg, ...payload.new } as ChatMessage : msg)
          );
          // Update pinned messages
          if (payload.new.is_pinned) {
            setPinnedMessages(prev => {
              if (!prev.find(m => m.id === payload.new.id)) {
                return [...prev, payload.new as ChatMessage];
              }
              return prev;
            });
          } else {
            setPinnedMessages(prev => prev.filter(m => m.id !== payload.new.id));
          }
        }
      )
      .subscribe();

    const typingChannel = supabase
      .channel(`typing:${jobId}`)
      .on('broadcast', { event: 'typing' }, (payload) => {
        const { userId, userName } = payload.payload;
        if (userId !== currentUser.id) {
          setTypingUsers((prev) => {
            const existing = prev.find((u) => u.userId === userId);
            if (existing) {
              return prev.map((u) => u.userId === userId ? { ...u, timestamp: Date.now() } : u);
            }
            return [...prev, { userId, userName, timestamp: Date.now() }];
          });
        }
      })
      .on('broadcast', { event: 'stopped_typing' }, (payload) => {
        setTypingUsers((prev) => prev.filter((u) => u.userId !== payload.payload.userId));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(typingChannel);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (draftTimeoutRef.current) clearTimeout(draftTimeoutRef.current);
    };
  }, [jobId, fetchMessages, currentUser.id, detectMessageLanguage]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Clean up stale typing indicators
  useEffect(() => {
    const interval = setInterval(() => {
      setTypingUsers((prev) => prev.filter((u) => Date.now() - u.timestamp < 3000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Mark messages as read
  useEffect(() => {
    const markAsRead = async () => {
      if (!currentUser) return;
      const unreadMessages = messages.filter(
        (msg) => msg.sender_id !== currentUser.id && !msg.read_by?.includes(currentUser.id)
      );
      for (const msg of unreadMessages) {
        try {
          await supabase
            .from('messages')
            .update({ read_by: [...(msg.read_by || []), currentUser.id] })
            .eq('id', msg.id);
        } catch (error) {
          console.error('Error marking message as read:', error);
        }
      }
    };
    markAsRead();
  }, [messages, currentUser]);

  // Fetch smart reply suggestions
  const fetchSmartReplies = useCallback(async () => {
    if (messages.length === 0) return;
    
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.sender_id === currentUser?.id) {
      setSmartReplies([]);
      return;
    }

    setIsLoadingSmartReplies(true);
    try {
      const recentMessages = messages.slice(-5).map(m => ({
        id: m.id,
        content: m.content || '',
        sender_type: m.sender_type,
        sender_name: m.sender_name,
        created_at: m.created_at,
      }));

      const { data, error } = await supabase.functions.invoke('generate-smart-replies', {
        body: {
          messages: recentMessages,
          user_type: 'contractor',
          job_context: {
            job_title: jobTitle,
            job_status: jobStatus,
            job_type: jobType,
          },
        },
      });

      if (error) throw error;
      
      if (data?.suggestions && Array.isArray(data.suggestions)) {
        setSmartReplies(data.suggestions);
      }
    } catch (error) {
      console.error('Error fetching smart replies:', error);
      setSmartReplies([
        "I'll take care of that right away",
        "I can come by tomorrow afternoon",
        "Let me send you a detailed update"
      ]);
    } finally {
      setIsLoadingSmartReplies(false);
    }
  }, [messages, currentUser, jobTitle, jobStatus, jobType]);

  // Trigger smart reply fetch when messages change
  useEffect(() => {
    if (smartReplyTimeoutRef.current) {
      clearTimeout(smartReplyTimeoutRef.current);
    }
    
    smartReplyTimeoutRef.current = setTimeout(() => {
      fetchSmartReplies();
    }, 500);

    return () => {
      if (smartReplyTimeoutRef.current) {
        clearTimeout(smartReplyTimeoutRef.current);
      }
    };
  }, [messages, fetchSmartReplies]);

  // Handle sending a smart reply
  const handleSendSmartReply = async (reply: string) => {
    if (!currentUser) return;
    
    setIsSending(true);
    try {
      const messageData = {
        job_id: jobId,
        sender_id: currentUser.id,
        sender_name: currentUser.full_name,
        sender_type: 'contractor' as const,
        content: reply,
        message_type: 'text' as const,
        read_by: [currentUser.id],
        delivered_to: [currentUser.id],
        reactions: {},
      };

      const { error } = await supabase.from('messages').insert(messageData);
      if (error) throw error;
      
      setSmartReplies([]);
    } catch (error) {
      console.error('Error sending smart reply:', error);
      const demoMessage: ChatMessage = {
        id: Date.now().toString(),
        job_id: jobId,
        sender_id: currentUser.id,
        sender_name: currentUser.full_name,
        sender_type: 'contractor',
        content: reply,
        message_type: 'text',
        read_by: [currentUser.id],
        delivered_to: [currentUser.id],
        reactions: {},
        is_pinned: false,
        is_deleted: false,
        mentions: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, demoMessage]);
      setSmartReplies([]);
    } finally {
      setIsSending(false);
    }
  };

  // Extract URLs and generate link previews
  const extractUrls = (text: string): string[] => {
    return text.match(URL_REGEX) || [];
  };

  const getSampleMessages = (): ChatMessage[] => {
    return [
      {
        id: '1', job_id: jobId, sender_id: 'contractor-1', sender_name: 'John Builder',
        sender_type: 'contractor', content: 'Hi! I wanted to update you on the project progress.',
        message_type: 'text', read_by: ['client-1'], delivered_to: ['client-1'], reactions: {},
        is_pinned: false, is_deleted: false, mentions: [],
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: '2', job_id: jobId, sender_id: 'client-1', sender_name: 'Sarah Client',
        sender_type: 'client', content: '¡Eso es genial! ¿Puedes compartir algunas fotos?',
        message_type: 'text', read_by: ['contractor-1'], delivered_to: ['contractor-1'], reactions: { '👍': { emoji: '👍', users: [{ id: 'contractor-1', name: 'John' }], count: 1 } },
        is_pinned: false, is_deleted: false, mentions: [],
        created_at: new Date(Date.now() - 3600000).toISOString(),
        updated_at: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: '3', job_id: jobId, sender_id: 'contractor-1', sender_name: 'John Builder',
        sender_type: 'contractor', content: 'Here\'s the proof entry from today:',
        message_type: 'proof_reference', proof_reference_id: 'proof-1', proof_reference_title: 'Foundation Complete',
        read_by: ['client-1'], delivered_to: ['client-1'], reactions: {},
        is_pinned: true, pinned_at: new Date().toISOString(), pinned_by: 'contractor-1',
        is_deleted: false, mentions: [],
        created_at: new Date(Date.now() - 1800000).toISOString(),
        updated_at: new Date(Date.now() - 1800000).toISOString(),
      },
    ];
  };

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() && !selectedFile) return;
    if (!currentUser) return;

    setIsSending(true);
    setIsTyping(false);

    try {
      let attachmentUrl = '';
      let attachmentName = '';
      let attachmentSize = 0;
      let messageType: ChatMessage['message_type'] = 'text';

      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${jobId}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('chat-attachments')
          .upload(fileName, selectedFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('chat-attachments').getPublicUrl(fileName);
        attachmentUrl = urlData.publicUrl;
        attachmentName = selectedFile.name;
        attachmentSize = selectedFile.size;
        messageType = selectedFile.type.startsWith('image/') ? 'image' : 'document';
      }

      const mentionMatches = newMessage.match(/@(\w+)/g) || [];
      const mentions = mentionMatches.map(m => m.slice(1));

      const urls = extractUrls(newMessage);
      let linkPreview: LinkPreview | undefined;
      if (urls.length > 0) {
        linkPreview = { url: urls[0] };
      }

      const messageData = {
        job_id: jobId,
        sender_id: currentUser.id,
        sender_name: currentUser.full_name,
        sender_type: 'contractor' as const,
        content: newMessage.trim() || null,
        message_type: messageType,
        attachment_url: attachmentUrl || null,
        attachment_name: attachmentName || null,
        attachment_size: attachmentSize || null,
        read_by: [currentUser.id],
        delivered_to: [currentUser.id],
        reply_to_id: replyingTo?.id || null,
        reply_to_preview: replyingTo?.content?.substring(0, 100) || null,
        mentions,
        link_preview: linkPreview || null,
        reactions: {},
      };

      const { error } = await supabase.from('messages').insert(messageData);
      if (error) throw error;

      await supabase.from('message_drafts').delete().eq('job_id', jobId).eq('user_id', currentUser.id);

      setNewMessage('');
      setSelectedFile(null);
      setReplyingTo(null);
      setUploadProgress(0);
    } catch (error) {
      console.error('Error sending message:', error);
      const demoMessage: ChatMessage = {
        id: Date.now().toString(), job_id: jobId, sender_id: currentUser.id,
        sender_name: currentUser.full_name, sender_type: 'contractor',
        content: newMessage.trim(), message_type: 'text',
        read_by: [currentUser.id], delivered_to: [currentUser.id],
        reactions: {}, is_pinned: false, is_deleted: false, mentions: [],
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, demoMessage]);
      setNewMessage('');
      setSelectedFile(null);
      setReplyingTo(null);
    } finally {
      setIsSending(false);
    }
  };

  // Handle voice message
  const handleSendVoiceMessage = async (audioBlob: Blob, duration: number) => {
    if (!currentUser) return;
    setIsSending(true);

    try {
      const fileName = `${jobId}/voice_${Date.now()}.webm`;
      const { error: uploadError } = await supabase.storage.from('chat-attachments').upload(fileName, audioBlob);
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('chat-attachments').getPublicUrl(fileName);

      const messageData = {
        job_id: jobId, sender_id: currentUser.id, sender_name: currentUser.full_name,
        sender_type: 'contractor' as const, message_type: 'voice' as const,
        attachment_url: urlData.publicUrl, voice_duration: duration,
        read_by: [currentUser.id], delivered_to: [currentUser.id],
        reactions: {},
      };

      await supabase.from('messages').insert(messageData);
      setShowVoiceRecorder(false);
    } catch (error) {
      console.error('Error sending voice message:', error);
    } finally {
      setIsSending(false);
    }
  };

  // Handle reactions
  const handleReaction = async (messageId: string, emoji: string) => {
    if (!currentUser) return;
    const message = messages.find(m => m.id === messageId);
    if (!message) return;

    const reactions = { ...message.reactions };
    const reaction = reactions[emoji];

    if (reaction) {
      const userIndex = reaction.users.findIndex(u => u.id === currentUser.id);
      if (userIndex >= 0) {
        reaction.users.splice(userIndex, 1);
        reaction.count--;
        if (reaction.count === 0) delete reactions[emoji];
      } else {
        reaction.users.push({ id: currentUser.id, name: currentUser.full_name });
        reaction.count++;
      }
    } else {
      reactions[emoji] = { emoji, users: [{ id: currentUser.id, name: currentUser.full_name }], count: 1 };
    }

    try {
      await supabase.from('messages').update({ reactions }).eq('id', messageId);
    } catch (error) {
      console.error('Error updating reaction:', error);
    }
  };

  // Handle pin/unpin
  const handlePin = async (messageId: string) => {
    if (!currentUser) return;
    const message = messages.find(m => m.id === messageId);
    if (!message) return;

    try {
      await supabase.from('messages').update({
        is_pinned: !message.is_pinned,
        pinned_at: !message.is_pinned ? new Date().toISOString() : null,
        pinned_by: !message.is_pinned ? currentUser.id : null,
      }).eq('id', messageId);
    } catch (error) {
      console.error('Error pinning message:', error);
    }
  };

  // Handle delete
  const handleDelete = async (messageId: string) => {
    if (!currentUser) return;
    if (!confirm('Delete this message?')) return;

    try {
      await supabase.from('messages').update({
        is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: currentUser.id,
      }).eq('id', messageId);
      setMessages(prev => prev.filter(m => m.id !== messageId));
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  // Handle copy
  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content || '');
  };

  // Handle forward
  const handleForward = (message: ChatMessage) => {
    setForwardingMessage(message);
    setShowForwardModal(true);
  };

  // Export chat
  const handleExportChat = () => {
    const chatContent = messages.map(m => 
      `[${new Date(m.created_at).toLocaleString()}] ${m.sender_name}: ${m.content || `[${m.message_type}]`}`
    ).join('\n');
    
    const blob = new Blob([chatContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat_${jobTitle}_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter messages
  const filteredMessages = useMemo(() => {
    let filtered = messages;
    
    if (searchQuery) {
      filtered = filtered.filter(m => 
        m.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.sender_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    switch (messageFilter) {
      case 'images':
        filtered = filtered.filter(m => m.message_type === 'image');
        break;
      case 'documents':
        filtered = filtered.filter(m => m.message_type === 'document');
        break;
      case 'links':
        filtered = filtered.filter(m => m.link_preview || (m.content && URL_REGEX.test(m.content)));
        break;
    }
    
    return filtered;
  }, [messages, searchQuery, messageFilter]);

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderMessage = (message: ChatMessage, index: number) => {
    const isOwnMessage = currentUser && message.sender_id === currentUser.id;
    const showDateHeader = index === 0 || formatDate(messages[index - 1].created_at) !== formatDate(message.created_at);
    const isRead = message.read_by && message.read_by.length > 1;
    const isDelivered = message.delivered_to && message.delivered_to.length > 1;
    const isFirstUnread = index === firstUnreadIndex;
    const translation = messageTranslations[message.id];
    const detectedLang = detectedLanguages[message.id];
    const isTranslating = translatingMessageId === message.id;
    const showTranslateButton = !isOwnMessage && detectedLang && !translation && message.content;
    const displayContent = translation?.translatedText || message.content;

    return (
      <React.Fragment key={message.id}>
        {showDateHeader && (
          <div className="flex justify-center my-4">
            <span className="px-3 py-1 text-xs text-gray-500 bg-gray-100 rounded-full">
              {formatDate(message.created_at)}
            </span>
          </div>
        )}
        
        {isFirstUnread && (
          <div ref={firstUnreadRef} className="flex items-center gap-2 my-4">
            <div className="flex-1 h-px bg-blue-400" />
            <span className="px-3 py-1 text-xs text-blue-600 bg-blue-100 rounded-full font-medium">
              New Messages
            </span>
            <div className="flex-1 h-px bg-blue-400" />
          </div>
        )}
        
        <div
          className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-3 group relative`}
          onMouseEnter={() => setHoveredMessageId(message.id)}
          onMouseLeave={() => setHoveredMessageId(null)}
        >
          {/* Message Actions */}
          {hoveredMessageId === message.id && (
            <div className={`absolute ${isOwnMessage ? 'left-0' : 'right-0'} top-0 z-10`}>
              <MessageActions
                messageId={message.id}
                isOwnMessage={isOwnMessage || false}
                isPinned={message.is_pinned}
                onReply={() => setReplyingTo(message)}
                onForward={() => handleForward(message)}
                onPin={() => handlePin(message.id)}
                onDelete={() => handleDelete(message.id)}
                onReact={(emoji) => handleReaction(message.id, emoji)}
                onCopy={() => handleCopy(message.content || '')}
              />
            </div>
          )}

          <div className={`max-w-[75%] ${isOwnMessage ? 'bg-blue-600 text-white rounded-l-xl rounded-tr-xl' : 'bg-gray-100 text-gray-900 rounded-r-xl rounded-tl-xl'} px-4 py-2 shadow-sm`}>
            {/* Pinned indicator */}
            {message.is_pinned && (
              <div className={`flex items-center gap-1 mb-1 text-xs ${isOwnMessage ? 'text-blue-200' : 'text-amber-600'}`}>
                <PinFilledIcon className="w-3 h-3" />
                <span>Pinned</span>
              </div>
            )}

            {/* Reply preview */}
            {message.reply_to_preview && (
              <div className={`flex items-center gap-2 p-2 mb-2 rounded-lg text-xs ${isOwnMessage ? 'bg-blue-500' : 'bg-gray-200'}`}>
                <ReplyIcon className="w-3 h-3" />
                <span className="truncate">{message.reply_to_preview}</span>
              </div>
            )}

            {/* Forwarded indicator */}
            {message.forwarded_from_job_id && (
              <div className={`flex items-center gap-1 mb-1 text-xs ${isOwnMessage ? 'text-blue-200' : 'text-gray-500'}`}>
                <ForwardIcon className="w-3 h-3" />
                <span>Forwarded</span>
              </div>
            )}

            {!isOwnMessage && (
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-blue-600">{message.sender_name}</span>
                <Badge variant="outline" className={`text-[10px] px-1 py-0 ${message.sender_type === 'contractor' ? 'border-blue-300 text-blue-600' : 'border-green-300 text-green-600'}`}>
                  {message.sender_type === 'contractor' ? 'Contractor' : 'Client'}
                </Badge>
              </div>
            )}

            {/* Voice Message */}
            {message.message_type === 'voice' && message.attachment_url && (
              <div className={`flex items-center gap-3 p-2 rounded-lg ${isOwnMessage ? 'bg-blue-500' : 'bg-white border'}`}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-10 h-10 rounded-full"
                  onClick={() => {
                    const audio = document.getElementById(`audio-${message.id}`) as HTMLAudioElement;
                    if (audio) {
                      if (playingVoiceId === message.id) {
                        audio.pause();
                        setPlayingVoiceId(null);
                      } else {
                        audio.play();
                        setPlayingVoiceId(message.id);
                      }
                    }
                  }}
                >
                  {playingVoiceId === message.id ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
                </Button>
                <div className="flex-1">
                  <div className="flex gap-0.5 h-6">
                    {[...Array(30)].map((_, i) => (
                      <div key={i} className={`w-1 rounded-full ${isOwnMessage ? 'bg-blue-300' : 'bg-gray-300'}`} style={{ height: `${Math.random() * 100}%` }} />
                    ))}
                  </div>
                  <span className="text-xs">{message.voice_duration ? `${Math.floor(message.voice_duration / 60)}:${(message.voice_duration % 60).toString().padStart(2, '0')}` : '0:00'}</span>
                </div>
                <audio id={`audio-${message.id}`} src={message.attachment_url} onEnded={() => setPlayingVoiceId(null)} className="hidden" />
              </div>
            )}

            {/* Proof Reference */}
            {message.message_type === 'proof_reference' && (
              <div className={`flex items-center gap-2 p-2 mb-2 rounded-lg ${isOwnMessage ? 'bg-blue-500' : 'bg-white border'}`}>
                <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                <div>
                  <p className={`text-xs ${isOwnMessage ? 'text-blue-200' : 'text-gray-500'}`}>Proof Entry</p>
                  <p className={`text-sm font-medium ${isOwnMessage ? 'text-white' : 'text-gray-900'}`}>{message.proof_reference_title}</p>
                </div>
              </div>
            )}

            {/* Image Attachment */}
            {message.message_type === 'image' && message.attachment_url && (
              <div className="mb-2 cursor-pointer" onClick={() => setFilePreview({ url: message.attachment_url!, name: message.attachment_name || 'Image', type: 'image' })}>
                <img src={message.attachment_url} alt={message.attachment_name || 'Image'} className="max-w-full rounded-lg" />
              </div>
            )}

            {/* Document Attachment */}
            {message.message_type === 'document' && message.attachment_url && (
              <div
                className={`flex items-center gap-2 p-2 mb-2 rounded-lg cursor-pointer ${isOwnMessage ? 'bg-blue-500 hover:bg-blue-400' : 'bg-white border hover:bg-gray-50'}`}
                onClick={() => {
                  const ext = message.attachment_name?.split('.').pop()?.toLowerCase();
                  const type = ext === 'pdf' ? 'pdf' : 'document';
                  setFilePreview({ url: message.attachment_url!, name: message.attachment_name || 'Document', type });
                }}
              >
                <DocumentIcon className="w-5 h-5" />
                <span className="text-sm truncate">{message.attachment_name}</span>
              </div>
            )}

            {/* Text Content with mention highlighting */}
            {displayContent && (
              <p className="text-sm whitespace-pre-wrap">
                {displayContent.split(/(@\w+)/g).map((part, i) => 
                  part.startsWith('@') ? (
                    <span key={i} className={`font-medium ${isOwnMessage ? 'text-blue-200' : 'text-blue-600'}`}>{part}</span>
                  ) : part
                )}
              </p>
            )}

            {/* Translation indicator */}
            {translation && (
              <div className={`flex items-center gap-2 mt-2 pt-2 border-t ${isOwnMessage ? 'border-blue-400' : 'border-gray-200'}`}>
                <TranslateIcon className={`w-3 h-3 ${isOwnMessage ? 'text-blue-200' : 'text-gray-400'}`} />
                <span className={`text-[10px] ${isOwnMessage ? 'text-blue-200' : 'text-gray-500'}`}>
                  Translated from {translation.detectedLanguageName}
                </span>
                <button
                  onClick={() => handleShowOriginal(message.id)}
                  className={`text-[10px] underline ${isOwnMessage ? 'text-blue-200 hover:text-white' : 'text-blue-500 hover:text-blue-700'}`}
                >
                  Show original
                </button>
              </div>
            )}

            {/* Translate button for foreign language messages */}
            {showTranslateButton && (
              <button
                onClick={() => handleTranslateMessage(message.id, message.content!)}
                disabled={isTranslating}
                className={`flex items-center gap-1.5 mt-2 pt-2 border-t ${isOwnMessage ? 'border-blue-400' : 'border-gray-200'} text-xs ${isOwnMessage ? 'text-blue-200 hover:text-white' : 'text-blue-500 hover:text-blue-700'}`}
              >
                {isTranslating ? (
                  <>
                    <div className="w-3 h-3 border-2 border-current rounded-full animate-spin border-t-transparent" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <TranslateIcon className="w-3 h-3" />
                    <span>Translate from {detectedLang.name}</span>
                  </>
                )}
              </button>
            )}

            {/* Link Preview */}
            {message.link_preview && (
              <a href={message.link_preview.url} target="_blank" rel="noopener noreferrer" className={`block mt-2 p-2 rounded-lg ${isOwnMessage ? 'bg-blue-500' : 'bg-white border'}`}>
                <p className="text-xs truncate opacity-70">{message.link_preview.url}</p>
                {message.link_preview.title && <p className="text-sm font-medium">{message.link_preview.title}</p>}
              </a>
            )}

            {/* Reactions */}
            {Object.keys(message.reactions).length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {Object.values(message.reactions).map((reaction) => (
                  <button
                    key={reaction.emoji}
                    onClick={() => handleReaction(message.id, reaction.emoji)}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${
                      reaction.users.some(u => u.id === currentUser?.id)
                        ? 'bg-blue-100 border-blue-300 border'
                        : isOwnMessage ? 'bg-blue-500' : 'bg-gray-200'
                    }`}
                  >
                    <span>{reaction.emoji}</span>
                    <span>{reaction.count}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Time and Status */}
            <div className={`flex items-center justify-end gap-1 mt-1 ${isOwnMessage ? 'text-blue-200' : 'text-gray-400'}`}>
              {message.edited_at && <span className="text-[10px]">edited</span>}
              <span className="text-[10px]">{formatTime(message.created_at)}</span>
              {isOwnMessage && (
                isRead ? <CheckDoubleIcon className="w-3 h-3 text-blue-300" /> :
                isDelivered ? <CheckDoubleIcon className="w-3 h-3" /> :
                <CheckIcon className="w-3 h-3" />
              )}
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-full">
              <UserIcon className="w-5 h-5 text-white" />
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-blue-600 rounded-full" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{jobTitle}</h3>
            <p className="text-xs text-blue-200">{clientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => setShowSearch(!showSearch)}>
            <SearchIcon className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => setShowPinnedMessages(!showPinnedMessages)}>
            <PinIcon className="w-5 h-5" />
            {pinnedMessages.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white text-[10px] rounded-full flex items-center justify-center">
                {pinnedMessages.length}
              </span>
            )}
          </Button>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={handleExportChat}>
            <ExportIcon className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => setShowSettings(!showSettings)}>
            <SettingsIcon className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20"><PhoneIcon className="w-5 h-5" /></Button>
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20"><VideoIcon className="w-5 h-5" /></Button>
          {onClose && <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20"><XIcon className="w-5 h-5" /></Button>}
        </div>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="p-3 border-b bg-gray-50">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                className="pl-9"
              />
            </div>
            <Button variant="outline" size="icon" onClick={() => setShowFilterMenu(!showFilterMenu)}>
              <FilterIcon className="w-4 h-4" />
            </Button>
          </div>
          {showFilterMenu && (
            <div className="flex gap-2 mt-2">
              {(['all', 'images', 'documents', 'links'] as const).map((filter) => (
                <Button
                  key={filter}
                  variant={messageFilter === filter ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMessageFilter(filter)}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pinned Messages Panel */}
      {showPinnedMessages && pinnedMessages.length > 0 && (
        <div className="p-3 border-b bg-amber-50 max-h-40 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-amber-800">Pinned Messages ({pinnedMessages.length})</h4>
            <Button variant="ghost" size="sm" onClick={() => setShowPinnedMessages(false)}>
              <XIcon className="w-4 h-4" />
            </Button>
          </div>
          {pinnedMessages.map((msg) => (
            <div key={msg.id} className="p-2 mb-2 bg-white rounded-lg border border-amber-200 text-sm">
              <p className="font-medium text-gray-900">{msg.sender_name}</p>
              <p className="text-gray-600 truncate">{msg.content || `[${msg.message_type}]`}</p>
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-4 border-blue-600 rounded-full animate-spin border-t-transparent" />
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <SendIcon className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-sm">{searchQuery ? 'No messages found' : 'No messages yet'}</p>
          </div>
        ) : (
          <>
            {filteredMessages.map((message, index) => renderMessage(message, index))}
            <div ref={messagesEndRef} />
          </>
        )}
      </ScrollArea>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span>{typingUsers.map((u) => u.userName).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...</span>
          </div>
        </div>
      )}

      {/* Reply Preview */}
      {replyingTo && (
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 border-t">
          <ReplyIcon className="w-4 h-4 text-blue-600" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-blue-600 font-medium">Replying to {replyingTo.sender_name}</p>
            <p className="text-sm text-gray-600 truncate">{replyingTo.content}</p>
          </div>
          <Button variant="ghost" size="icon" className="w-6 h-6" onClick={() => setReplyingTo(null)}>
            <XIcon className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Voice Recorder */}
      {showVoiceRecorder && (
        <div className="px-4 py-2 border-t">
          <VoiceRecorder onSend={handleSendVoiceMessage} onCancel={() => setShowVoiceRecorder(false)} />
        </div>
      )}

      {/* Selected File Preview */}
      {selectedFile && (
        <div className="flex items-center gap-2 px-4 py-2 mx-4 mb-2 bg-gray-100 rounded-lg">
          {selectedFile.type.startsWith('image/') ? <ImageIcon className="w-5 h-5 text-blue-600" /> : <DocumentIcon className="w-5 h-5 text-blue-600" />}
          <span className="flex-1 text-sm truncate">{selectedFile.name}</span>
          <Button variant="ghost" size="icon" className="w-6 h-6" onClick={() => setSelectedFile(null)}>
            <XIcon className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Mention Suggestions */}
      {showMentionSuggestions && (
        <div className="absolute bottom-20 left-4 right-4 bg-white border rounded-lg shadow-xl max-h-40 overflow-y-auto z-10">
          {participants.filter(p => p.name.toLowerCase().includes(mentionQuery.toLowerCase())).map((p) => (
            <button key={p.id} className="w-full flex items-center gap-2 p-2 hover:bg-gray-50" onClick={() => insertMention(p.name, p.id)}>
              <AtSymbolIcon className="w-4 h-4 text-blue-600" />
              <span className="text-sm">{p.name}</span>
              <Badge variant="outline" className="text-[10px]">{p.type}</Badge>
            </button>
          ))}
        </div>
      )}

      {/* Proof Selector */}
      {showProofSelector && (
        <div className="absolute bottom-20 left-4 right-4 bg-white border rounded-lg shadow-xl max-h-60 overflow-y-auto z-10">
          <div className="p-2 border-b"><p className="text-sm font-medium text-gray-700">Select Proof Entry</p></div>
          {proofEntries.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">No proof entries available</div>
          ) : (
            proofEntries.map((proof) => (
              <button key={proof.id} className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 text-left" onClick={() => {
                setShowProofSelector(false);
              }}>
                <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{proof.title}</p>
                  <p className="text-xs text-gray-500">{new Date(proof.timestamp).toLocaleDateString()}</p>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {/* AI Smart Reply Suggestions */}
      {showSmartReplies && smartReplies.length > 0 && !showVoiceRecorder && !replyingTo && (
        <div className="px-4 py-3 border-t bg-gradient-to-r from-purple-50 to-blue-50">
          <div className="flex items-center gap-2 mb-2">
            <SparklesIcon className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-medium text-purple-700">AI Suggested Replies</span>
            <button 
              onClick={() => setShowSmartReplies(false)}
              className="ml-auto text-gray-400 hover:text-gray-600"
            >
              <XIcon className="w-3 h-3" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {isLoadingSmartReplies ? (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-4 h-4 border-2 border-purple-400 rounded-full animate-spin border-t-transparent" />
                <span>Generating suggestions...</span>
              </div>
            ) : (
              smartReplies.map((reply, index) => (
                <button
                  key={index}
                  onClick={() => handleSendSmartReply(reply)}
                  disabled={isSending}
                  className="px-3 py-1.5 text-sm bg-white border border-purple-200 rounded-full hover:bg-purple-100 hover:border-purple-300 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 group"
                >
                  <span className="text-gray-700 group-hover:text-purple-700">{reply}</span>
                  <SendIcon className="w-3 h-3 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))
            )}
          </div>
          <button
            onClick={fetchSmartReplies}
            disabled={isLoadingSmartReplies}
            className="mt-2 text-xs text-purple-600 hover:text-purple-800 flex items-center gap-1"
          >
            <RefreshIcon className={`w-3 h-3 ${isLoadingSmartReplies ? 'animate-spin' : ''}`} />
            Refresh suggestions
          </button>
        </div>
      )}

      {/* Input Area */}
      {!showVoiceRecorder && (
        <div className="p-4 border-t">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Button variant="ghost" size="icon" className="text-gray-500 hover:text-blue-600" onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}>
                <PaperclipIcon className="w-5 h-5" />
              </Button>
              {showAttachmentMenu && (
                <div className="absolute bottom-12 left-0 bg-white border rounded-lg shadow-xl py-2 min-w-[160px] z-10">
                  <button className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50" onClick={() => { imageInputRef.current?.click(); setShowAttachmentMenu(false); }}>
                    <ImageIcon className="w-5 h-5 text-blue-600" /><span className="text-sm">Photo</span>
                  </button>
                  <button className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50" onClick={() => { fileInputRef.current?.click(); setShowAttachmentMenu(false); }}>
                    <DocumentIcon className="w-5 h-5 text-orange-600" /><span className="text-sm">Document</span>
                  </button>
                  <button className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50" onClick={() => { setShowProofSelector(true); setShowAttachmentMenu(false); }}>
                    <ShieldCheckIcon className="w-5 h-5 text-green-600" /><span className="text-sm">Proof Entry</span>
                  </button>
                </div>
              )}
            </div>
            <Button variant="ghost" size="icon" className="text-gray-500 hover:text-red-600" onClick={() => setShowVoiceRecorder(true)}>
              <MicrophoneIcon className="w-5 h-5" />
            </Button>
            <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={(e) => { if (e.target.files?.[0]) setSelectedFile(e.target.files[0]); }} />
            <input ref={imageInputRef} type="file" className="hidden" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) setSelectedFile(e.target.files[0]); }} />
            <Input
              value={newMessage}
              onChange={handleMessageChange}
              placeholder="Type a message... Use @ to mention"
              className="flex-1"
              onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
            />
            <Button onClick={handleSendMessage} disabled={isSending || (!newMessage.trim() && !selectedFile)} className="bg-blue-600 hover:bg-blue-700">
              {isSending ? <div className="w-5 h-5 border-2 border-white rounded-full animate-spin border-t-transparent" /> : <SendIcon className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {filePreview && (
        <FilePreviewModal
          isOpen={!!filePreview}
          onClose={() => setFilePreview(null)}
          fileUrl={filePreview.url}
          fileName={filePreview.name}
          fileType={filePreview.type}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md m-4">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold">Chat Settings</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowSettings(false)}><XIcon className="w-5 h-5" /></Button>
            </div>
            <div className="p-4 space-y-4">
              {/* Notification Settings */}
              <div className="pb-4 border-b">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Notifications</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BellIcon className="w-5 h-5 text-gray-500" />
                      <span className="text-sm">Mute Notifications</span>
                    </div>
                    <Switch checked={notificationPrefs?.muted || false} onCheckedChange={(checked) => setNotificationPrefs(prev => prev ? { ...prev, muted: checked } : null)} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MailIcon className="w-5 h-5 text-gray-500" />
                      <span className="text-sm">Email Notifications</span>
                    </div>
                    <Switch checked={notificationPrefs?.email_notifications ?? true} onCheckedChange={(checked) => setNotificationPrefs(prev => prev ? { ...prev, email_notifications: checked } : null)} />
                  </div>
                </div>
              </div>
              
              {/* Translation Settings */}
              <div className="pb-4 border-b">
                <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <TranslateIcon className="w-4 h-4" />
                  Translation Settings
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">Preferred Language</label>
                    <select 
                      className="w-full p-2 border rounded-lg text-sm"
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                    >
                      {SUPPORTED_LANGUAGES.map(lang => (
                        <option key={lang.code} value={lang.code}>{lang.name}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400 mt-1">Messages will be translated to this language</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <LanguageIcon className="w-5 h-5 text-gray-500" />
                      <div>
                        <span className="text-sm">Auto-translate</span>
                        <p className="text-xs text-gray-400">Automatically translate foreign messages</p>
                      </div>
                    </div>
                    <Switch 
                      checked={autoTranslate} 
                      onCheckedChange={setAutoTranslate}
                    />
                  </div>
                </div>
              </div>

              {/* Priority Setting */}
              <div>
                <label className="text-sm font-medium text-gray-700">Priority</label>
                <select className="w-full mt-1 p-2 border rounded-lg" value={notificationPrefs?.priority || 'normal'} onChange={(e) => setNotificationPrefs(prev => prev ? { ...prev, priority: e.target.value as any } : null)}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobChat;
