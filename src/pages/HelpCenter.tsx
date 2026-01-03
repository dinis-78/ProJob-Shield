import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, Shield, Search, Book, MessageCircle, Video, FileText, ChevronDown, ChevronRight, Mail, Phone, ExternalLink, Send, Bot, User, Loader2, Sparkles, X, Minimize2, Maximize2, History, Plus, Trash2, Clock, CheckCircle, Circle, Filter, RotateCcw, AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  icon: React.ReactNode;
  items: FAQItem[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  user_id: string;
  title: string;
  messages: ChatMessage[];
  status: 'active' | 'resolved' | 'archived';
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

interface SearchResult {
  sessionId: string;
  sessionTitle: string;
  messageIndex: number;
  message: ChatMessage;
  matchedText: string;
  matchStart: number;
  matchEnd: number;
}

type StatusFilter = 'all' | 'active' | 'resolved';

// Simple AI responses for when the edge function isn't available
const getLocalAIResponse = (message: string): string => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('create') && lowerMessage.includes('job')) {
    return "To create a new job:\n\n1. Go to your Dashboard\n2. Click the \"New Job\" button in the top right\n3. Fill in the job details (title, client info, address)\n4. Click \"Create Job\"\n\nOnce created, you can start adding proof entries like photos, videos, and notes.";
  }
  
  if (lowerMessage.includes('plan') || lowerMessage.includes('pricing') || lowerMessage.includes('subscription')) {
    return "We offer three plans:\n\n**Free Plan** - Basic features, up to 3 jobs\n**Professional ($29/mo)** - Unlimited jobs, team features, priority support\n**Business ($79/mo)** - Everything in Pro plus API access, custom branding, and dedicated support\n\nYou can upgrade anytime from your Billing settings.";
  }
  
  if (lowerMessage.includes('offline') || lowerMessage.includes('internet')) {
    return "ProJob Shield works offline! Here's how:\n\n- Photos and notes captured offline are stored locally\n- Data automatically syncs when you reconnect\n- Offline entries are marked until synced\n- Install the app on your home screen for best offline experience";
  }
  
  if (lowerMessage.includes('share') || lowerMessage.includes('client portal')) {
    return "To share a job with your client:\n\n1. Open the job you want to share\n2. Click the \"Share\" button\n3. Generate a client portal link\n4. Send the link to your client\n\nClients can view progress, leave comments, and communicate with you through the portal.";
  }
  
  if (lowerMessage.includes('team') || lowerMessage.includes('member') || lowerMessage.includes('invite')) {
    return "To add team members:\n\n1. Go to Team Settings in your dashboard\n2. Click \"Invite Team Member\"\n3. Enter their email address\n4. Choose their role (Admin, Manager, or Field Worker)\n5. They'll receive an invitation email\n\nTeam members can collaborate on jobs based on their assigned permissions.";
  }
  
  if (lowerMessage.includes('proof') || lowerMessage.includes('photo') || lowerMessage.includes('upload')) {
    return "You can upload several types of proof:\n\n- **Photos** - Timestamped and GPS-tagged\n- **Videos** - For detailed documentation\n- **Notes** - Text descriptions and observations\n- **Signatures** - Digital client signatures\n\nAll proof entries include automatic timestamps and optional location data for verification.";
  }
  
  if (lowerMessage.includes('dispute') || lowerMessage.includes('legal')) {
    return "ProJob Shield helps protect you in disputes:\n\n- All proof is timestamped and verified\n- GPS location data provides additional verification\n- Generate comprehensive PDF reports\n- Export audit trails for legal proceedings\n\n**Note:** We don't provide legal advice. Consult an attorney for legal matters.";
  }
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return "Hello! I'm here to help you with ProJob Shield. You can ask me about:\n\n- Creating and managing jobs\n- Uploading proof (photos, videos, notes)\n- Sharing with clients\n- Team collaboration\n- Billing and subscriptions\n- Offline mode\n\nWhat would you like to know?";
  }
  
  return "I'd be happy to help! Here are some things I can assist with:\n\n- **Creating jobs** - How to set up and manage projects\n- **Uploading proof** - Photos, videos, and documentation\n- **Client portal** - Sharing progress with clients\n- **Team features** - Adding and managing team members\n- **Billing** - Plans, pricing, and subscriptions\n\nCould you tell me more about what you need help with?";
};

const HelpCenter: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>('getting-started');
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  
  // AI Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isChatMinimized, setIsChatMinimized] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [dbAvailable, setDbAvailable] = useState(true);
  const [aiAvailable, setAiAvailable] = useState(true);
  
  // Chat history search state
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [highlightedMessageIndex, setHighlightedMessageIndex] = useState<number | null>(null);
  
  const initialMessage: ChatMessage = {
    role: 'assistant',
    content: 'Hello! I\'m your ProJob Shield AI assistant. How can I help you today? Feel free to ask me anything about our platform, features, billing, or troubleshooting.',
    timestamp: new Date()
  };
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([initialMessage]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // Get current session
  const currentSession = chatSessions.find(s => s.id === currentSessionId);

  const faqCategories: FAQCategory[] = [
    {
      title: 'Getting Started',
      icon: <Book className="w-5 h-5" />,
      items: [
        {
          question: 'How do I create an account?',
          answer: 'Click the "Get Started" or "Sign Up" button on the homepage. Enter your email address and create a password. You can also sign up using your Google account for faster registration. After signing up, you\'ll receive a confirmation email to verify your account.'
        },
        {
          question: 'What is ProJob Shield?',
          answer: 'ProJob Shield is a professional documentation platform designed for contractors, homeowners, and project managers. It allows you to capture timestamped photos, videos, and notes to document your work, share progress with clients, and protect yourself in case of disputes.'
        },
        {
          question: 'Is ProJob Shield available on mobile devices?',
          answer: 'Yes! ProJob Shield is a Progressive Web App (PWA) that works on any device with a web browser. You can install it on your phone\'s home screen for quick access. It also works offline, so you can capture proof even without internet connection.'
        },
        {
          question: 'How do I install the app on my phone?',
          answer: 'On iOS: Open Safari, navigate to ProJob Shield, tap the Share button, and select "Add to Home Screen". On Android: Open Chrome, tap the menu (three dots), and select "Install app" or "Add to Home Screen".'
        }
      ]
    },
    {
      title: 'Jobs & Documentation',
      icon: <FileText className="w-5 h-5" />,
      items: [
        {
          question: 'How do I create a new job?',
          answer: 'From your dashboard, click the "New Job" button. Fill in the job details including title, client information, address, and description. You can also set the job status and add any initial notes. Once created, you can start adding proof entries.'
        },
        {
          question: 'What types of proof can I upload?',
          answer: 'You can upload photos, videos, and text notes. Each proof entry is automatically timestamped and can include GPS location data. You can also add descriptions and categorize your proof (e.g., "Before", "During", "After", "Issue", "Completion").'
        },
        {
          question: 'How does the timestamp work?',
          answer: 'Every proof entry is automatically timestamped with the exact date and time it was captured. This timestamp is embedded in the metadata and cannot be altered. If GPS is enabled, location coordinates are also recorded.'
        },
        {
          question: 'Can I edit or delete proof entries?',
          answer: 'For integrity purposes, proof entries cannot be edited after creation. You can add new entries with corrections or updates. Deletion is possible but leaves an audit trail showing that content was removed.'
        },
        {
          question: 'How do I organize my jobs?',
          answer: 'Jobs can be organized by status (Active, Completed, On Hold, Disputed), filtered by date range, and searched by title or client name. You can also use tags and categories for additional organization.'
        }
      ]
    },
    {
      title: 'Client Portal',
      icon: <ExternalLink className="w-5 h-5" />,
      items: [
        {
          question: 'What is the Client Portal?',
          answer: 'The Client Portal allows you to share job progress with your clients through a secure, shareable link. Clients can view photos, videos, and updates without needing to create an account.'
        },
        {
          question: 'How do I share a job with a client?',
          answer: 'Open the job you want to share, click the "Share" button, and generate a client portal link. You can customize what content is visible and set an expiration date for the link. Send the link to your client via email or text.'
        },
        {
          question: 'Can clients add comments or feedback?',
          answer: 'Yes, clients can leave comments on proof entries and communicate through the built-in messaging system. All communications are logged and timestamped for your records.'
        },
        {
          question: 'Is the Client Portal secure?',
          answer: 'Yes, each client portal link is unique and encrypted. You can revoke access at any time, set expiration dates, and control exactly what content is visible to the client.'
        }
      ]
    },
    {
      title: 'Team & Collaboration',
      icon: <MessageCircle className="w-5 h-5" />,
      items: [
        {
          question: 'How do I add team members?',
          answer: 'Go to Team Settings in your dashboard, click "Invite Team Member", and enter their email address. They\'ll receive an invitation to join your team. You can assign roles and permissions to control what each team member can access.'
        },
        {
          question: 'What roles are available?',
          answer: 'Available roles include: Owner (full access), Admin (manage team and settings), Manager (manage jobs and team members), and Field Worker (add proof entries to assigned jobs). Custom roles can be created on Business plans.'
        },
        {
          question: 'Can team members work offline?',
          answer: 'Yes, team members can capture proof entries offline. The data will automatically sync when they reconnect to the internet. Offline entries are clearly marked until synced.'
        }
      ]
    },
    {
      title: 'Billing & Subscription',
      icon: <FileText className="w-5 h-5" />,
      items: [
        {
          question: 'What plans are available?',
          answer: 'We offer Free, Professional ($29/month), and Business ($79/month) plans. Each plan includes different features and storage limits. Visit our Pricing page for detailed comparisons.'
        },
        {
          question: 'How do I upgrade my plan?',
          answer: 'Go to Billing in your dashboard settings. Select the plan you want to upgrade to and enter your payment information. Upgrades take effect immediately, and you\'ll be charged a prorated amount for the remainder of your billing cycle.'
        },
        {
          question: 'Can I cancel my subscription?',
          answer: 'Yes, you can cancel anytime from your Billing settings. Your subscription will remain active until the end of your current billing period. After cancellation, your account will revert to the Free plan.'
        },
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept all major credit cards (Visa, MasterCard, American Express, Discover) and PayPal. For Business plans, we also offer invoice billing for annual subscriptions.'
        }
      ]
    },
    {
      title: 'Disputes & Legal',
      icon: <Shield className="w-5 h-5" />,
      items: [
        {
          question: 'How can ProJob Shield help with disputes?',
          answer: 'ProJob Shield provides timestamped, location-verified documentation that can support your case in disputes. Our reports include metadata verification and can be exported as PDF documents. However, we do not provide legal advice - consult an attorney for legal matters.'
        },
        {
          question: 'Can I use ProJob Shield documentation in court?',
          answer: 'While our documentation is designed to be comprehensive and verifiable, admissibility in legal proceedings depends on your jurisdiction and specific circumstances. We recommend consulting with a legal professional about using our documentation as evidence.'
        },
        {
          question: 'How do I generate a report for a dispute?',
          answer: 'Open the job in question, go to Reports, and select "Generate Dispute Report". This creates a comprehensive PDF with all proof entries, timestamps, metadata, and an audit trail. You can customize what information to include.'
        }
      ]
    }
  ];

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    items: category.items.filter(
      item =>
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.items.length > 0);

  // Filter chat sessions based on status
  const filteredSessions = chatSessions.filter(session => {
    if (statusFilter === 'all') return true;
    return session.status === statusFilter;
  });

  // Search through chat history
  const searchChatHistory = useCallback((query: string) => {
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const results: SearchResult[] = [];
    const lowerQuery = query.toLowerCase();

    chatSessions.forEach(session => {
      session.messages.forEach((message, messageIndex) => {
        const lowerContent = message.content.toLowerCase();
        const matchIndex = lowerContent.indexOf(lowerQuery);
        
        if (matchIndex !== -1) {
          // Get surrounding context (50 chars before and after)
          const contextStart = Math.max(0, matchIndex - 50);
          const contextEnd = Math.min(message.content.length, matchIndex + query.length + 50);
          let matchedText = message.content.substring(contextStart, contextEnd);
          
          // Add ellipsis if truncated
          if (contextStart > 0) matchedText = '...' + matchedText;
          if (contextEnd < message.content.length) matchedText = matchedText + '...';

          results.push({
            sessionId: session.id,
            sessionTitle: session.title,
            messageIndex,
            message,
            matchedText,
            matchStart: matchIndex - contextStart + (contextStart > 0 ? 3 : 0),
            matchEnd: matchIndex - contextStart + query.length + (contextStart > 0 ? 3 : 0)
          });
        }
      });
    });

    setSearchResults(results);
    setIsSearching(false);
  }, [chatSessions]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      searchChatHistory(historySearchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [historySearchQuery, searchChatHistory]);

  // Highlight matching text in search results
  const highlightText = (text: string, start: number, end: number) => {
    if (start < 0 || end > text.length) return text;
    
    return (
      <>
        {text.substring(0, start)}
        <mark className="bg-yellow-300 dark:bg-yellow-600 text-slate-900 dark:text-white px-0.5 rounded">
          {text.substring(start, end)}
        </mark>
        {text.substring(end)}
      </>
    );
  };

  // Jump to specific message in a conversation
  const jumpToMessage = (result: SearchResult) => {
    const session = chatSessions.find(s => s.id === result.sessionId);
    if (!session) return;

    // Load the session
    setCurrentSessionId(session.id);
    setChatMessages(session.messages);
    setHighlightedMessageIndex(result.messageIndex);
    setHistorySearchQuery('');
    setSearchResults([]);

    // Scroll to the message after a brief delay to allow rendering
    setTimeout(() => {
      const messageElement = messageRefs.current.get(result.messageIndex);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Add a flash animation
        messageElement.classList.add('ring-2', 'ring-yellow-400', 'ring-offset-2');
        setTimeout(() => {
          messageElement.classList.remove('ring-2', 'ring-yellow-400', 'ring-offset-2');
          setHighlightedMessageIndex(null);
        }, 2000);
      }
    }, 100);
  };

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user || null);
      } catch (error) {
        console.error('Error checking auth:', error);
        setUser(null);
      } finally {
        setIsLoadingAuth(false);
      }
    };
    
    checkAuth();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    
    return () => subscription.unsubscribe();
  }, []);

  // Load chat sessions when user is authenticated
  useEffect(() => {
    if (user) {
      loadChatSessions();
    } else {
      setChatSessions([]);
      setCurrentSessionId(null);
    }
  }, [user]);

  // Scroll to bottom of chat when new messages arrive
  useEffect(() => {
    if (chatEndRef.current && highlightedMessageIndex === null) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, highlightedMessageIndex]);

  // Focus input when chat opens
  useEffect(() => {
    if (isChatOpen && !isChatMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isChatOpen, isChatMinimized]);

  const loadChatSessions = async () => {
    if (!user) return;
    
    setIsLoadingSessions(true);
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });
      
      if (error) {
        // Table might not exist - that's okay, we'll work without persistence
        console.warn('Chat sessions table not available:', error.message);
        setDbAvailable(false);
        return;
      }
      
      // Parse messages from JSONB and convert timestamps
      const sessions = (data || []).map(session => ({
        ...session,
        messages: (session.messages || []).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }));
      
      setChatSessions(sessions);
      setDbAvailable(true);
    } catch (error) {
      console.error('Error loading chat sessions:', error);
      setDbAvailable(false);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const createNewSession = async (): Promise<string | null> => {
    if (!user || !dbAvailable) return null;
    
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          title: 'New Conversation',
          messages: [initialMessage],
          status: 'active'
        })
        .select()
        .single();
      
      if (error) {
        console.warn('Could not create session:', error.message);
        setDbAvailable(false);
        return null;
      }
      
      const newSession: ChatSession = {
        ...data,
        messages: data.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      };
      
      setChatSessions(prev => [newSession, ...prev]);
      return data.id;
    } catch (error) {
      console.error('Error creating new session:', error);
      setDbAvailable(false);
      return null;
    }
  };

  const updateSession = async (sessionId: string, messages: ChatMessage[], title?: string) => {
    if (!user || !dbAvailable) return;
    
    setIsSaving(true);
    try {
      const updateData: any = {
        messages: messages.map(msg => ({
          ...msg,
          timestamp: msg.timestamp.toISOString()
        }))
      };
      
      if (title) {
        updateData.title = title;
      }
      
      const { error } = await supabase
        .from('chat_sessions')
        .update(updateData)
        .eq('id', sessionId)
        .eq('user_id', user.id);
      
      if (error) {
        console.warn('Could not update session:', error.message);
        return;
      }
      
      // Update local state
      setChatSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, messages, title: title || session.title, updated_at: new Date().toISOString() }
          : session
      ));
    } catch (error) {
      console.error('Error updating session:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const updateSessionStatus = async (sessionId: string, newStatus: 'active' | 'resolved') => {
    if (!user || !dbAvailable) return;
    
    setIsUpdatingStatus(true);
    try {
      const updateData: any = {
        status: newStatus,
        resolved_at: newStatus === 'resolved' ? new Date().toISOString() : null
      };
      
      const { error } = await supabase
        .from('chat_sessions')
        .update(updateData)
        .eq('id', sessionId)
        .eq('user_id', user.id);
      
      if (error) {
        console.warn('Could not update session status:', error.message);
        return;
      }
      
      // Update local state
      setChatSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, status: newStatus, resolved_at: updateData.resolved_at, updated_at: new Date().toISOString() }
          : session
      ));
    } catch (error) {
      console.error('Error updating session status:', error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const deleteSession = async (sessionId: string) => {
    if (!user || !dbAvailable) return;
    
    try {
      const { error } = await supabase
        .from('chat_sessions')
        .delete()
        .eq('id', sessionId)
        .eq('user_id', user.id);
      
      if (error) {
        console.warn('Could not delete session:', error.message);
        return;
      }
      
      setChatSessions(prev => prev.filter(session => session.id !== sessionId));
      
      if (currentSessionId === sessionId) {
        setCurrentSessionId(null);
        setChatMessages([initialMessage]);
      }
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setChatMessages(session.messages);
    setShowHistory(false);
    setHistorySearchQuery('');
    setSearchResults([]);
    setHighlightedMessageIndex(null);
  };

  const startNewConversation = async () => {
    setChatMessages([initialMessage]);
    setCurrentSessionId(null);
    setShowHistory(false);
    setHistorySearchQuery('');
    setSearchResults([]);
    setHighlightedMessageIndex(null);
  };

  const generateTitle = (messages: ChatMessage[]): string => {
    // Find the first user message to use as title
    const firstUserMessage = messages.find(m => m.role === 'user');
    if (firstUserMessage) {
      const title = firstUserMessage.content.substring(0, 50);
      return title.length < firstUserMessage.content.length ? `${title}...` : title;
    }
    return 'New Conversation';
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: currentMessage.trim(),
      timestamp: new Date()
    };

    const updatedMessages = [...chatMessages, userMessage];
    setChatMessages(updatedMessages);
    setCurrentMessage('');
    setIsLoading(true);

    // Create or get session ID
    let sessionId = currentSessionId;
    if (user && dbAvailable && !sessionId) {
      sessionId = await createNewSession();
      if (sessionId) {
        setCurrentSessionId(sessionId);
      }
    }

    try {
      let responseContent: string;
      
      // Always try the edge function first (reset aiAvailable to retry)
      try {
        // Prepare conversation history for context
        const conversationHistory = chatMessages.slice(-10).map(msg => ({
          role: msg.role,
          content: msg.content
        }));

        const { data, error } = await supabase.functions.invoke('help-center-ai', {
          body: { 
            message: userMessage.content,
            conversationHistory 
          }
        });

        if (error) {
          console.error('Edge function error:', error);
          throw error;
        }

        if (!data?.success && data?.error) {
          console.warn('AI returned error:', data.error);
        }

        responseContent = data?.response || getLocalAIResponse(userMessage.content);
        
        // Mark AI as available if we got a successful response
        if (data?.success) {
          setAiAvailable(true);
        }
      } catch (funcError) {
        console.warn('AI function not available, using local responses:', funcError);
        setAiAvailable(false);
        responseContent = getLocalAIResponse(userMessage.content);
      }

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: responseContent,
        timestamp: new Date()
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setChatMessages(finalMessages);

      // Save to database if user is logged in and db is available
      if (user && dbAvailable && sessionId) {
        const title = generateTitle(finalMessages);
        await updateSession(sessionId, finalMessages, title);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again or contact our support team at support@projobshield.com for immediate assistance.',
        timestamp: new Date()
      };
      const finalMessages = [...updatedMessages, errorMessage];
      setChatMessages(finalMessages);
      
      // Still save error messages if possible
      if (user && dbAvailable && sessionId) {
        await updateSession(sessionId, finalMessages);
      }
    } finally {
      setIsLoading(false);
    }
  };


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const askQuestionInChat = (question: string) => {
    setCurrentMessage(question);
    setIsChatOpen(true);
    setIsChatMinimized(false);
  };

  const formatMessageContent = (content: string) => {
    // Convert markdown-style formatting to HTML
    return content
      .split('\n')
      .map((line, i) => {
        // Handle bullet points
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return <li key={i} className="ml-4">{line.substring(2)}</li>;
        }
        // Handle numbered lists
        if (/^\d+\.\s/.test(line)) {
          return <li key={i} className="ml-4">{line.replace(/^\d+\.\s/, '')}</li>;
        }
        // Handle bold text
        if (line.includes('**')) {
          const parts = line.split(/\*\*(.*?)\*\*/g);
          return (
            <p key={i} className="mb-1">
              {parts.map((part, j) => 
                j % 2 === 1 ? <strong key={j}>{part}</strong> : part
              )}
            </p>
          );
        }
        return line ? <p key={i} className="mb-1">{line}</p> : <br key={i} />;
      });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return 'Today';
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getStatusCounts = () => {
    const active = chatSessions.filter(s => s.status === 'active').length;
    const resolved = chatSessions.filter(s => s.status === 'resolved').length;
    return { active, resolved, all: chatSessions.length };
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-lg">ProJob Shield</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Help Center</h1>
          <p className="text-blue-100 text-lg mb-8">
            Find answers to common questions and learn how to get the most out of ProJob Shield
          </p>
          
          {/* Search */}
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-6 text-lg bg-white text-slate-900 border-0 rounded-xl shadow-lg"
            />
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="max-w-6xl mx-auto px-4 -mt-8">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 flex items-center gap-4 hover:shadow-xl transition-shadow cursor-pointer">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Video className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Video Tutorials</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Watch step-by-step guides</p>
            </div>
          </div>
          
          <div 
            onClick={() => { setIsChatOpen(true); setIsChatMinimized(false); }}
            className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 flex items-center gap-4 hover:shadow-xl transition-shadow cursor-pointer group"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                AI Assistant
                <span className="text-xs bg-gradient-to-r from-purple-500 to-blue-600 text-white px-2 py-0.5 rounded-full">NEW</span>
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Get instant AI-powered help</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 flex items-center gap-4 hover:shadow-xl transition-shadow cursor-pointer">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <Book className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Documentation</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Read detailed guides</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Chat Promotion Banner */}
      <div className="max-w-4xl mx-auto px-4 mt-8">
        <div 
          onClick={() => { setIsChatOpen(true); setIsChatMinimized(false); }}
          className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 rounded-2xl p-6 text-white cursor-pointer hover:shadow-2xl transition-all transform hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                <Bot className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">Ask Our AI Assistant</h3>
                <p className="text-white/80">Get instant answers to your questions 24/7. Our AI is trained on all ProJob Shield features and documentation.</p>
                {user && dbAvailable && (
                  <p className="text-white/60 text-sm mt-1 flex items-center gap-1">
                    <History className="w-3 h-3" />
                    Your conversations are saved automatically
                  </p>
                )}
              </div>
            </div>
            <Button className="bg-white text-blue-600 hover:bg-white/90 font-semibold">
              <MessageCircle className="w-4 h-4 mr-2" />
              Start Chat
            </Button>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 text-center">
          Frequently Asked Questions
        </h2>

        {searchQuery && filteredCategories.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              No results found for "{searchQuery}". Try a different search term.
            </p>
            <Button 
              onClick={() => { setIsChatOpen(true); setIsChatMinimized(false); setCurrentMessage(searchQuery); }}
              className="bg-gradient-to-r from-purple-600 to-blue-600"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Ask AI Assistant Instead
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {(searchQuery ? filteredCategories : faqCategories).map((category, categoryIndex) => (
            <div key={categoryIndex} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden">
              <button
                onClick={() => setExpandedCategory(expandedCategory === category.title ? null : category.title)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600">
                    {category.icon}
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">{category.title}</span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">({category.items.length})</span>
                </div>
                {expandedCategory === category.title ? (
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                )}
              </button>

              {expandedCategory === category.title && (
                <div className="border-t border-slate-200 dark:border-slate-700">
                  {category.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="border-b border-slate-100 dark:border-slate-700 last:border-0">
                      <button
                        onClick={() => setExpandedQuestion(expandedQuestion === `${categoryIndex}-${itemIndex}` ? null : `${categoryIndex}-${itemIndex}`)}
                        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                      >
                        <span className="text-slate-700 dark:text-slate-300 pr-4">{item.question}</span>
                        {expandedQuestion === `${categoryIndex}-${itemIndex}` ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        )}
                      </button>
                      
                      {expandedQuestion === `${categoryIndex}-${itemIndex}` && (
                        <div className="px-6 pb-4">
                          <p className="text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                            {item.answer}
                          </p>
                          <button
                            onClick={() => askQuestionInChat(item.question)}
                            className="mt-3 text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" />
                            Ask AI for more details
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Contact Section */}
      <div className="bg-slate-100 dark:bg-slate-800 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Still need help?
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8">
            Our support team is here to assist you
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div 
              onClick={() => { setIsChatOpen(true); setIsChatMinimized(false); }}
              className="bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl p-6 cursor-pointer hover:shadow-xl transition-all transform hover:scale-105"
            >
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">AI Assistant</h3>
              <p className="text-white/80 text-sm mb-4">
                Instant responses 24/7
              </p>
              <span className="text-white font-medium">
                Start Chat
              </span>
            </div>
            
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Email Support</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
                Get a response within 24 hours
              </p>
              <a href="mailto:support@projobshield.com" className="text-blue-600 hover:underline">
                support@projobshield.com
              </a>
            </div>
            
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Phone Support</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
                Mon-Fri, 9am-6pm EST
              </p>
              <a href="tel:1-800-PRO-SHIELD" className="text-blue-600 hover:underline">
                1-800-PRO-SHIELD
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 py-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex justify-center gap-4 mb-4">
            <Button variant="link" onClick={() => navigate('/terms')}>
              Terms of Service
            </Button>
            <Button variant="link" onClick={() => navigate('/privacy')}>
              Privacy Policy
            </Button>
            <Button variant="link" onClick={() => navigate('/disclaimer')}>
              Disclaimer
            </Button>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            © {new Date().getFullYear()} ProJob Shield. All rights reserved.
          </p>
        </div>
      </footer>

      {/* AI Chat Widget */}
      {isChatOpen && (
        <div 
          className={`fixed z-50 transition-all duration-300 ${
            isChatMinimized 
              ? 'bottom-4 right-4 w-72' 
              : 'bottom-4 right-4 w-[500px] max-w-[calc(100vw-2rem)]'
          }`}
        >
          <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col ${
            isChatMinimized ? 'h-14' : 'h-[600px] max-h-[calc(100vh-2rem)]'
          }`}>
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">AI Assistant</h3>
                  {!isChatMinimized && (
                    <p className="text-white/70 text-xs">
                      {isSaving ? 'Saving...' : isUpdatingStatus ? 'Updating...' : 'Always here to help'}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {user && dbAvailable && !isChatMinimized && (
                  <button
                    onClick={() => setShowHistory(!showHistory)}
                    className={`p-1.5 hover:bg-white/20 rounded-lg transition-colors ${showHistory ? 'bg-white/20' : ''}`}
                    title="Chat History"
                  >
                    <History className="w-4 h-4 text-white" />
                  </button>
                )}
                <button
                  onClick={() => setIsChatMinimized(!isChatMinimized)}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                >
                  {isChatMinimized ? (
                    <Maximize2 className="w-4 h-4 text-white" />
                  ) : (
                    <Minimize2 className="w-4 h-4 text-white" />
                  )}
                </button>
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Chat Content */}
            {!isChatMinimized && (
              <div className="flex flex-1 overflow-hidden">
                {/* History Sidebar */}
                {showHistory && user && dbAvailable && (
                  <div className="w-56 border-r border-slate-200 dark:border-slate-700 flex flex-col bg-slate-50 dark:bg-slate-900">
                    <div className="p-3 border-b border-slate-200 dark:border-slate-700">
                      <Button
                        onClick={startNewConversation}
                        size="sm"
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-xs"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        New Chat
                      </Button>
                    </div>
                    
                    {/* History Search */}
                    <div className="p-2 border-b border-slate-200 dark:border-slate-700">
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-slate-400" />
                        <Input
                          type="text"
                          placeholder="Search history..."
                          value={historySearchQuery}
                          onChange={(e) => setHistorySearchQuery(e.target.value)}
                          className="pl-7 h-8 text-xs bg-white dark:bg-slate-800"
                        />
                        {historySearchQuery && (
                          <button
                            onClick={() => {
                              setHistorySearchQuery('');
                              setSearchResults([]);
                            }}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"
                          >
                            <X className="w-3 h-3 text-slate-400" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Search Results */}
                    {historySearchQuery && searchResults.length > 0 && (
                      <div className="border-b border-slate-200 dark:border-slate-700 max-h-48 overflow-y-auto">
                        <div className="p-2">
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1">
                            <Search className="w-2.5 h-2.5" />
                            {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
                          </p>
                          <div className="space-y-1">
                            {searchResults.slice(0, 10).map((result, index) => (
                              <button
                                key={`${result.sessionId}-${result.messageIndex}-${index}`}
                                onClick={() => jumpToMessage(result)}
                                className="w-full text-left p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border border-slate-200 dark:border-slate-700"
                              >
                                <div className="flex items-center gap-1.5 mb-1">
                                  {result.message.role === 'user' ? (
                                    <User className="w-2.5 h-2.5 text-blue-500" />
                                  ) : (
                                    <Bot className="w-2.5 h-2.5 text-purple-500" />
                                  )}
                                  <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300 truncate flex-1">
                                    {result.sessionTitle}
                                  </span>
                                  <ArrowRight className="w-2.5 h-2.5 text-slate-400" />
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                  {highlightText(result.matchedText, result.matchStart, result.matchEnd)}
                                </p>
                              </button>
                            ))}
                          </div>
                          {searchResults.length > 10 && (
                            <p className="text-[10px] text-slate-400 text-center mt-2">
                              +{searchResults.length - 10} more results
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* No Search Results */}
                    {historySearchQuery && searchResults.length === 0 && !isSearching && (
                      <div className="p-4 text-center">
                        <Search className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          No messages found for "{historySearchQuery}"
                        </p>
                      </div>
                    )}
                    
                    {/* Status Filter - only show when not searching */}
                    {!historySearchQuery && (
                      <div className="p-2 border-b border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-1 text-xs">
                          <Filter className="w-3 h-3 text-slate-400" />
                          <span className="text-slate-500 dark:text-slate-400">Filter:</span>
                        </div>
                        <div className="flex gap-1 mt-1.5">
                          <button
                            onClick={() => setStatusFilter('all')}
                            className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                              statusFilter === 'all'
                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            All ({statusCounts.all})
                          </button>
                          <button
                            onClick={() => setStatusFilter('active')}
                            className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                              statusFilter === 'active'
                                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            Active ({statusCounts.active})
                          </button>
                          <button
                            onClick={() => setStatusFilter('resolved')}
                            className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                              statusFilter === 'resolved'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            Resolved ({statusCounts.resolved})
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {/* Session List - only show when not searching */}
                    {!historySearchQuery && (
                      <div className="flex-1 overflow-y-auto">
                        {isLoadingSessions ? (
                          <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                          </div>
                        ) : filteredSessions.length === 0 ? (
                          <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">
                            {statusFilter === 'all' 
                              ? 'No conversations yet'
                              : `No ${statusFilter} conversations`
                            }
                          </div>
                        ) : (
                          <div className="p-2 space-y-1">
                            {filteredSessions.map(session => (
                              <div
                                key={session.id}
                                className={`group relative rounded-lg p-2 cursor-pointer transition-colors ${
                                  currentSessionId === session.id
                                    ? 'bg-blue-100 dark:bg-blue-900/30'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                                onClick={() => loadSession(session)}
                              >
                                <div className="flex items-start gap-1.5">
                                  {session.status === 'resolved' ? (
                                    <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                                  ) : (
                                    <Circle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate pr-4">
                                      {session.title}
                                    </p>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                      <Clock className="w-2.5 h-2.5" />
                                      {formatDate(session.updated_at)}
                                    </p>
                                    {session.status === 'resolved' && session.resolved_at && (
                                      <p className="text-[10px] text-green-600 dark:text-green-400 mt-0.5">
                                        Resolved {formatDate(session.resolved_at)}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteSession(session.id);
                                  }}
                                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-all"
                                >
                                  <Trash2 className="w-3 h-3 text-red-500" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Main Chat Area */}
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Current Session Status Bar */}
                  {currentSession && user && dbAvailable && (
                    <div className={`px-4 py-2 flex items-center justify-between border-b ${
                      currentSession.status === 'resolved'
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                    }`}>
                      <div className="flex items-center gap-2">
                        {currentSession.status === 'resolved' ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                            <span className="text-xs font-medium text-green-700 dark:text-green-300">
                              Issue Resolved
                            </span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                            <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                              Active Conversation
                            </span>
                          </>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateSessionStatus(
                          currentSession.id, 
                          currentSession.status === 'resolved' ? 'active' : 'resolved'
                        )}
                        disabled={isUpdatingStatus}
                        className={`h-7 text-xs ${
                          currentSession.status === 'resolved'
                            ? 'text-amber-700 hover:text-amber-800 hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-amber-900/30'
                            : 'text-green-700 hover:text-green-800 hover:bg-green-100 dark:text-green-300 dark:hover:bg-green-900/30'
                        }`}
                      >
                        {isUpdatingStatus ? (
                          <Loader2 className="w-3 h-3 animate-spin mr-1" />
                        ) : currentSession.status === 'resolved' ? (
                          <RotateCcw className="w-3 h-3 mr-1" />
                        ) : (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        )}
                        {currentSession.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                      </Button>
                    </div>
                  )}
                  
                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatMessages.map((message, index) => (
                      <div
                        key={index}
                        ref={(el) => {
                          if (el) messageRefs.current.set(index, el);
                        }}
                        className={`flex gap-3 transition-all duration-300 ${message.role === 'user' ? 'flex-row-reverse' : ''} ${
                          highlightedMessageIndex === index ? 'ring-2 ring-yellow-400 ring-offset-2 rounded-2xl' : ''
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          message.role === 'user' 
                            ? 'bg-blue-600' 
                            : 'bg-gradient-to-br from-purple-500 to-blue-600'
                        }`}>
                          {message.role === 'user' ? (
                            <User className="w-4 h-4 text-white" />
                          ) : (
                            <Bot className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                          message.role === 'user'
                            ? 'bg-blue-600 text-white rounded-tr-md'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-md'
                        }`}>
                          <div className="text-sm leading-relaxed">
                            {message.role === 'assistant' 
                              ? formatMessageContent(message.content)
                              : message.content
                            }
                          </div>
                          <p className={`text-xs mt-1 ${
                            message.role === 'user' ? 'text-blue-200' : 'text-slate-400'
                          }`}>
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="bg-slate-100 dark:bg-slate-700 rounded-2xl rounded-tl-md px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            <span className="text-sm text-slate-500 dark:text-slate-400">Thinking...</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={chatEndRef} />
                  </div>

                  {/* Quick Suggestions */}
                  {chatMessages.length === 1 && (
                    <div className="px-4 pb-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Quick questions:</p>
                      <div className="flex flex-wrap gap-2">
                        {['How do I create a job?', 'What plans are available?', 'How does offline mode work?'].map((q, i) => (
                          <button
                            key={i}
                            onClick={() => { setCurrentMessage(q); }}
                            className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Login prompt for saving conversations */}
                  {!user && chatMessages.length > 1 && (
                    <div className="px-4 pb-2">
                      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
                        <History className="w-3 h-3 flex-shrink-0" />
                        <span>Sign in to save your conversation history</span>
                      </div>
                    </div>
                  )}

                  {/* Database unavailable notice */}
                  {user && !dbAvailable && chatMessages.length > 1 && (
                    <div className="px-4 pb-2">
                      <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>Chat history is temporarily unavailable</span>
                      </div>
                    </div>
                  )}

                  {/* Mark as Resolved prompt for logged in users without current session */}
                  {user && dbAvailable && !currentSessionId && chatMessages.length > 2 && (
                    <div className="px-4 pb-2">
                      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2 text-xs text-blue-700 dark:text-blue-300 flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 flex-shrink-0" />
                        <span>Your conversation will be saved. You can mark it as resolved when your issue is fixed.</span>
                      </div>
                    </div>
                  )}

                  {/* Chat Input */}
                  <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
                    <div className="flex gap-2">
                      <Input
                        ref={inputRef}
                        type="text"
                        placeholder={currentSession?.status === 'resolved' ? 'Reopen to continue chatting...' : 'Type your question...'}
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        disabled={isLoading || currentSession?.status === 'resolved'}
                        className="flex-1"
                      />
                      <Button
                        onClick={sendMessage}
                        disabled={!currentMessage.trim() || isLoading || currentSession?.status === 'resolved'}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                      >
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 text-center">
                      {user 
                        ? currentSession?.status === 'resolved' 
                          ? 'This conversation is resolved. Reopen to continue.'
                          : dbAvailable 
                            ? 'Conversations are saved automatically'
                            : 'AI responses are generated automatically'
                        : 'AI responses are generated automatically'
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Chat Button (when chat is closed) */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-110 flex items-center justify-center z-50 group"
        >
          <Bot className="w-6 h-6 text-white" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
          <div className="absolute right-full mr-3 bg-slate-800 text-white text-sm px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Ask AI Assistant
          </div>
        </button>
      )}
    </div>
  );
};

export default HelpCenter;
