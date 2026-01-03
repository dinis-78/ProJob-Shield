import React, { useState, useEffect } from 'react';
import { Quote, QuoteItem, QuoteStatus, QUOTE_LIMITS, Job, QuoteEmailEvent } from '@/types';
import { supabase } from '@/lib/supabase';
import { toast } from '@/components/ui/use-toast';
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Send, 
  CheckCircle, 
  XCircle, 
  Clock, 
  DollarSign,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  ArrowRight,
  Briefcase,
  User,
  Mail,
  Phone,
  Calendar,
  AlertTriangle,
  Crown,
  Zap,
  X,
  ChevronDown,
  ChevronUp,
  Eye,
  ExternalLink,
  MailOpen,
  Activity,
  Loader2
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface QuotesSectionProps {
  userId: string;
  subscriptionTier: 'free' | 'pro' | 'enterprise';
  companyName?: string;
  userEmail?: string;
  userName?: string;
  onNavigateToBilling?: () => void;
}

const QuotesSection: React.FC<QuotesSectionProps> = ({ 
  userId, 
  subscriptionTier, 
  companyName = 'ProJob Shield',
  userEmail,
  userName,
  onNavigateToBilling 
}) => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | 'all'>('all');
  const [showNewQuoteModal, setShowNewQuoteModal] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [showQuoteDetail, setShowQuoteDetail] = useState(false);
  const [monthlyQuoteCount, setMonthlyQuoteCount] = useState(0);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);

  const quoteLimit = QUOTE_LIMITS[subscriptionTier] || 0;
  const isAtLimit = quoteLimit !== -1 && monthlyQuoteCount >= quoteLimit;
  const canCreateQuotes = subscriptionTier !== 'free';

  useEffect(() => {
    fetchQuotes();
    fetchJobs();
    fetchMonthlyCount();
  }, [userId]);

  const fetchQuotes = async () => {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch items for each quote
      const quotesWithItems = await Promise.all(
        (data || []).map(async (quote) => {
          const { data: items } = await supabase
            .from('quote_items')
            .select('*')
            .eq('quote_id', quote.id)
            .order('sort_order', { ascending: true });
          return { ...quote, items: items || [] };
        })
      );

      setQuotes(quotesWithItems);
    } catch (err) {
      console.error('Error fetching quotes:', err);
      // Set sample data for demo
      setQuotes(getSampleQuotes());
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    }
  };

  const fetchMonthlyCount = async () => {
    try {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count, error } = await supabase
        .from('quotes')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', startOfMonth.toISOString());

      if (error) throw error;
      setMonthlyQuoteCount(count || 0);
    } catch (err) {
      console.error('Error fetching monthly count:', err);
    }
  };

  const getSampleQuotes = (): Quote[] => [
    {
      id: '1',
      user_id: userId,
      client_name: 'John Smith',
      client_email: 'john@example.com',
      client_phone: '(555) 123-4567',
      quote_number: 'Q-2024-001',
      title: 'Kitchen Renovation',
      description: 'Complete kitchen remodel including cabinets, countertops, and appliances',
      status: 'sent',
      subtotal: 15000,
      tax_rate: 8.25,
      tax_amount: 1237.50,
      total: 16237.50,
      valid_until: '2025-01-15',
      sent_at: '2024-12-10T10:00:00Z',
      email_sent_at: '2024-12-10T10:00:00Z',
      client_viewed_at: '2024-12-11T14:30:00Z',
      client_view_count: 3,
      created_at: '2024-12-08T09:00:00Z',
      updated_at: '2024-12-10T10:00:00Z',
      items: [
        { id: '1a', quote_id: '1', description: 'Custom cabinets', quantity: 1, unit: 'set', unit_price: 8000, line_total: 8000, sort_order: 0, created_at: '', updated_at: '' },
        { id: '1b', quote_id: '1', description: 'Granite countertops', quantity: 45, unit: 'sq ft', unit_price: 75, line_total: 3375, sort_order: 1, created_at: '', updated_at: '' },
        { id: '1c', quote_id: '1', description: 'Labor', quantity: 40, unit: 'hours', unit_price: 90.625, line_total: 3625, sort_order: 2, created_at: '', updated_at: '' },
      ]
    },
    {
      id: '2',
      user_id: userId,
      client_name: 'Sarah Johnson',
      client_email: 'sarah@example.com',
      quote_number: 'Q-2024-002',
      title: 'Bathroom Remodel',
      description: 'Master bathroom renovation',
      status: 'accepted',
      subtotal: 8500,
      tax_rate: 8.25,
      tax_amount: 701.25,
      total: 9201.25,
      valid_until: '2025-01-20',
      sent_at: '2024-12-05T14:00:00Z',
      email_sent_at: '2024-12-05T14:00:00Z',
      client_viewed_at: '2024-12-05T16:00:00Z',
      client_view_count: 5,
      accepted_at: '2024-12-12T09:30:00Z',
      created_at: '2024-12-03T11:00:00Z',
      updated_at: '2024-12-12T09:30:00Z',
      items: [
        { id: '2a', quote_id: '2', description: 'Tile installation', quantity: 120, unit: 'sq ft', unit_price: 35, line_total: 4200, sort_order: 0, created_at: '', updated_at: '' },
        { id: '2b', quote_id: '2', description: 'Vanity with sink', quantity: 1, unit: 'unit', unit_price: 1500, line_total: 1500, sort_order: 1, created_at: '', updated_at: '' },
        { id: '2c', quote_id: '2', description: 'Plumbing fixtures', quantity: 1, unit: 'set', unit_price: 800, line_total: 800, sort_order: 2, created_at: '', updated_at: '' },
        { id: '2d', quote_id: '2', description: 'Labor', quantity: 25, unit: 'hours', unit_price: 80, line_total: 2000, sort_order: 3, created_at: '', updated_at: '' },
      ]
    },
    {
      id: '3',
      user_id: userId,
      client_name: 'Mike Davis',
      client_email: 'mike@example.com',
      quote_number: 'Q-2024-003',
      title: 'Deck Construction',
      description: 'New composite deck with railing',
      status: 'draft',
      subtotal: 12000,
      tax_rate: 8.25,
      tax_amount: 990,
      total: 12990,
      created_at: '2024-12-14T16:00:00Z',
      updated_at: '2024-12-14T16:00:00Z',
      items: [
        { id: '3a', quote_id: '3', description: 'Composite decking material', quantity: 400, unit: 'sq ft', unit_price: 15, line_total: 6000, sort_order: 0, created_at: '', updated_at: '' },
        { id: '3b', quote_id: '3', description: 'Railing system', quantity: 60, unit: 'linear ft', unit_price: 50, line_total: 3000, sort_order: 1, created_at: '', updated_at: '' },
        { id: '3c', quote_id: '3', description: 'Labor', quantity: 30, unit: 'hours', unit_price: 100, line_total: 3000, sort_order: 2, created_at: '', updated_at: '' },
      ]
    },
    {
      id: '4',
      user_id: userId,
      client_name: 'Emily Wilson',
      client_email: 'emily@example.com',
      quote_number: 'Q-2024-004',
      title: 'Roof Repair',
      description: 'Shingle replacement and gutter repair',
      status: 'rejected',
      subtotal: 5500,
      tax_rate: 8.25,
      tax_amount: 453.75,
      total: 5953.75,
      valid_until: '2024-12-01',
      sent_at: '2024-11-15T10:00:00Z',
      email_sent_at: '2024-11-15T10:00:00Z',
      rejected_at: '2024-11-20T14:00:00Z',
      rejection_reason: 'Found a lower quote from another contractor',
      created_at: '2024-11-12T08:00:00Z',
      updated_at: '2024-11-20T14:00:00Z',
      items: []
    },
  ];

  const filteredQuotes = quotes.filter(quote => {
    const matchesSearch = 
      quote.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quote.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quote.quote_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || quote.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: QuoteStatus) => {
    const styles: Record<QuoteStatus, { bg: string; text: string; icon: React.ReactNode }> = {
      draft: { bg: 'bg-gray-100', text: 'text-gray-700', icon: <FileText className="w-3.5 h-3.5" /> },
      sent: { bg: 'bg-blue-100', text: 'text-blue-700', icon: <Send className="w-3.5 h-3.5" /> },
      accepted: { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle className="w-3.5 h-3.5" /> },
      rejected: { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle className="w-3.5 h-3.5" /> },
      expired: { bg: 'bg-orange-100', text: 'text-orange-700', icon: <Clock className="w-3.5 h-3.5" /> },
    };
    const style = styles[status];
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
        {style.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const handleCreateQuote = () => {
    if (!canCreateQuotes) {
      toast({
        title: 'Upgrade Required',
        description: 'Quotes are available on Pro and Premium plans.',
        variant: 'destructive',
      });
      return;
    }
    if (isAtLimit) {
      toast({
        title: 'Quote Limit Reached',
        description: `You've reached your monthly limit of ${quoteLimit} quotes. Upgrade to Premium for unlimited quotes.`,
        variant: 'destructive',
      });
      return;
    }
    setSelectedQuote(null);
    setShowNewQuoteModal(true);
  };

  const handleViewQuote = (quote: Quote) => {
    setSelectedQuote(quote);
    setShowQuoteDetail(true);
  };

  const handleEditQuote = (quote: Quote) => {
    if (quote.status !== 'draft') {
      toast({
        title: 'Cannot Edit',
        description: 'Only draft quotes can be edited.',
        variant: 'destructive',
      });
      return;
    }
    setSelectedQuote(quote);
    setShowNewQuoteModal(true);
  };

  const handleSendQuote = async (quote: Quote) => {
    // Check if client email exists
    if (!quote.client_email) {
      toast({
        title: 'Email Required',
        description: 'Please add a client email address before sending the quote.',
        variant: 'destructive',
      });
      return;
    }

    setSendingEmail(quote.id);
    
    try {
      // Call the edge function to send the email
      const { data, error } = await supabase.functions.invoke('send-quote-email', {
        body: {
          quote_id: quote.id,
          user_id: userId,
          company_name: companyName,
          sender_email: userEmail,
          sender_name: userName,
        },
      });

      if (error) throw error;

      if (data?.success) {
        // Update local state
        setQuotes(quotes.map(q => 
          q.id === quote.id 
            ? { 
                ...q, 
                status: 'sent' as QuoteStatus, 
                sent_at: new Date().toISOString(),
                email_sent_at: data.email_sent_at,
                access_token: data.access_token,
              }
            : q
        ));

        toast({
          title: 'Quote Sent Successfully!',
          description: `Quote ${quote.quote_number} has been emailed to ${quote.client_email}`,
        });
      } else {
        throw new Error(data?.error || 'Failed to send quote');
      }
    } catch (err: any) {
      console.error('Error sending quote:', err);
      
      // Fallback: Just update status without email
      try {
        const { error: updateError } = await supabase
          .from('quotes')
          .update({ 
            status: 'sent', 
            sent_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', quote.id);

        if (!updateError) {
          setQuotes(quotes.map(q => 
            q.id === quote.id 
              ? { ...q, status: 'sent' as QuoteStatus, sent_at: new Date().toISOString() }
              : q
          ));
        }
      } catch (fallbackErr) {
        console.error('Fallback update failed:', fallbackErr);
      }

      toast({
        title: 'Quote Marked as Sent',
        description: 'Email delivery may have failed. You can share the quote link manually.',
        variant: 'default',
      });
    } finally {
      setSendingEmail(null);
    }
  };

  const handleConvertToJob = async (quote: Quote) => {
    if (subscriptionTier !== 'enterprise') {
      toast({
        title: 'Premium Feature',
        description: 'Converting quotes to jobs is a Premium feature. Upgrade to unlock.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Create new job from quote
      const newJob = {
        id: uuidv4(),
        user_id: userId,
        title: quote.title,
        description: quote.description,
        client_name: quote.client_name,
        client_email: quote.client_email,
        client_phone: quote.client_phone,
        address: '',
        city: '',
        state: '',
        country: 'USA',
        status: 'active',
        contract_amount: quote.total,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .insert(newJob)
        .select()
        .single();

      if (jobError) throw jobError;

      // Update quote with job reference
      const { error: quoteError } = await supabase
        .from('quotes')
        .update({ 
          converted_to_job_id: jobData.id,
          updated_at: new Date().toISOString()
        })
        .eq('id', quote.id);

      if (quoteError) throw quoteError;

      setQuotes(quotes.map(q => 
        q.id === quote.id 
          ? { ...q, converted_to_job_id: jobData.id }
          : q
      ));

      toast({
        title: 'Job Created',
        description: `Quote converted to job successfully!`,
      });
    } catch (err) {
      console.error('Error converting quote to job:', err);
      toast({
        title: 'Error',
        description: 'Failed to convert quote to job. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteQuote = async (quote: Quote) => {
    if (!confirm('Are you sure you want to delete this quote?')) return;

    try {
      const { error } = await supabase
        .from('quotes')
        .delete()
        .eq('id', quote.id);

      if (error) throw error;

      setQuotes(quotes.filter(q => q.id !== quote.id));
      toast({
        title: 'Quote Deleted',
        description: 'The quote has been deleted.',
      });
    } catch (err) {
      console.error('Error deleting quote:', err);
      toast({
        title: 'Error',
        description: 'Failed to delete quote. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDuplicateQuote = async (quote: Quote) => {
    if (isAtLimit) {
      toast({
        title: 'Quote Limit Reached',
        description: `You've reached your monthly limit. Upgrade to Premium for unlimited quotes.`,
        variant: 'destructive',
      });
      return;
    }

    try {
      const newQuote = {
        id: uuidv4(),
        user_id: userId,
        client_name: quote.client_name,
        client_email: quote.client_email,
        client_phone: quote.client_phone,
        quote_number: `Q-${new Date().getFullYear()}-${String(quotes.length + 1).padStart(3, '0')}`,
        title: `${quote.title} (Copy)`,
        description: quote.description,
        status: 'draft',
        subtotal: quote.subtotal,
        tax_rate: quote.tax_rate,
        tax_amount: quote.tax_amount,
        total: quote.total,
        notes: quote.notes,
        terms: quote.terms,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('quotes')
        .insert(newQuote)
        .select()
        .single();

      if (error) throw error;

      // Duplicate items
      if (quote.items && quote.items.length > 0) {
        const newItems = quote.items.map(item => ({
          id: uuidv4(),
          quote_id: data.id,
          description: item.description,
          quantity: item.quantity,
          unit: item.unit,
          unit_price: item.unit_price,
          line_total: item.line_total,
          sort_order: item.sort_order,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));

        await supabase.from('quote_items').insert(newItems);
      }

      setQuotes([{ ...data, items: quote.items }, ...quotes]);
      setMonthlyQuoteCount(prev => prev + 1);

      toast({
        title: 'Quote Duplicated',
        description: 'A copy of the quote has been created.',
      });
    } catch (err) {
      console.error('Error duplicating quote:', err);
      toast({
        title: 'Error',
        description: 'Failed to duplicate quote. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const copyQuoteLink = (quote: Quote) => {
    if (quote.access_token) {
      const link = `${window.location.origin}/quote/${quote.access_token}`;
      navigator.clipboard.writeText(link);
      toast({
        title: 'Link Copied',
        description: 'Quote link has been copied to clipboard.',
      });
    } else {
      toast({
        title: 'No Link Available',
        description: 'Send the quote first to generate a shareable link.',
        variant: 'destructive',
      });
    }
  };

  // Stats
  const stats = {
    total: quotes.length,
    draft: quotes.filter(q => q.status === 'draft').length,
    sent: quotes.filter(q => q.status === 'sent').length,
    accepted: quotes.filter(q => q.status === 'accepted').length,
    rejected: quotes.filter(q => q.status === 'rejected').length,
    totalValue: quotes.reduce((sum, q) => sum + q.total, 0),
    acceptedValue: quotes.filter(q => q.status === 'accepted').reduce((sum, q) => sum + q.total, 0),
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-500">Loading quotes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quotes</h1>
          <p className="text-gray-600">Create and manage quotes for your clients</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Quote Limit Indicator */}
          {subscriptionTier === 'pro' && (
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-700">
                {monthlyQuoteCount}/{quoteLimit} quotes this month
              </span>
            </div>
          )}
          {subscriptionTier === 'enterprise' && (
            <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 border border-purple-200 rounded-lg">
              <Crown className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-purple-700">Unlimited Quotes</span>
            </div>
          )}
          <button
            onClick={handleCreateQuote}
            disabled={!canCreateQuotes || isAtLimit}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all ${
              canCreateQuotes && !isAtLimit
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Plus className="w-5 h-5" />
            Create Quote
          </button>
        </div>
      </div>

      {/* Upgrade Banner for Free Users */}
      {subscriptionTier === 'free' && (
        <div className="mb-6 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-1">Unlock Professional Quotes</h3>
              <p className="text-blue-100 mb-4">
                Create professional quotes, send them to clients via email, and convert accepted quotes to jobs with one click.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={onNavigateToBilling}
                  className="px-4 py-2 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Upgrade to Pro - $29/mo
                </button>
                <button
                  onClick={onNavigateToBilling}
                  className="px-4 py-2 bg-white/20 text-white font-semibold rounded-lg hover:bg-white/30 transition-colors"
                >
                  Go Premium - $99/mo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total Quotes</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.accepted}</p>
              <p className="text-sm text-gray-500">Accepted</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${stats.totalValue.toLocaleString()}</p>
              <p className="text-sm text-gray-500">Total Value</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${stats.acceptedValue.toLocaleString()}</p>
              <p className="text-sm text-gray-500">Won Value</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search quotes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['all', 'draft', 'sent', 'accepted', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Quotes List */}
      {filteredQuotes.length > 0 ? (
        <div className="space-y-4">
          {filteredQuotes.map((quote) => (
            <QuoteCard
              key={quote.id}
              quote={quote}
              onView={() => handleViewQuote(quote)}
              onEdit={() => handleEditQuote(quote)}
              onSend={() => handleSendQuote(quote)}
              onConvert={() => handleConvertToJob(quote)}
              onDuplicate={() => handleDuplicateQuote(quote)}
              onDelete={() => handleDeleteQuote(quote)}
              onCopyLink={() => copyQuoteLink(quote)}
              canConvert={subscriptionTier === 'enterprise'}
              getStatusBadge={getStatusBadge}
              isSending={sendingEmail === quote.id}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Quotes Found</h3>
          <p className="text-gray-500 mb-4">
            {searchQuery || statusFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Create your first quote to get started'}
          </p>
          {canCreateQuotes && !isAtLimit && (
            <button
              onClick={handleCreateQuote}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Quote
            </button>
          )}
        </div>
      )}

      {/* New/Edit Quote Modal */}
      {showNewQuoteModal && (
        <QuoteEditorModal
          quote={selectedQuote}
          userId={userId}
          onClose={() => {
            setShowNewQuoteModal(false);
            setSelectedQuote(null);
          }}
          onSave={(savedQuote) => {
            if (selectedQuote) {
              setQuotes(quotes.map(q => q.id === savedQuote.id ? savedQuote : q));
            } else {
              setQuotes([savedQuote, ...quotes]);
              setMonthlyQuoteCount(prev => prev + 1);
            }
            setShowNewQuoteModal(false);
            setSelectedQuote(null);
          }}
        />
      )}

      {/* Quote Detail Modal */}
      {showQuoteDetail && selectedQuote && (
        <QuoteDetailModal
          quote={selectedQuote}
          onClose={() => {
            setShowQuoteDetail(false);
            setSelectedQuote(null);
          }}
          onEdit={() => {
            setShowQuoteDetail(false);
            setShowNewQuoteModal(true);
          }}
          onSend={() => handleSendQuote(selectedQuote)}
          onConvert={() => handleConvertToJob(selectedQuote)}
          onCopyLink={() => copyQuoteLink(selectedQuote)}
          canConvert={subscriptionTier === 'enterprise'}
          getStatusBadge={getStatusBadge}
          isSending={sendingEmail === selectedQuote.id}
        />
      )}
    </div>
  );
};

// Quote Card Component
const QuoteCard: React.FC<{
  quote: Quote;
  onView: () => void;
  onEdit: () => void;
  onSend: () => void;
  onConvert: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onCopyLink: () => void;
  canConvert: boolean;
  getStatusBadge: (status: QuoteStatus) => React.ReactNode;
  isSending: boolean;
}> = ({ quote, onView, onEdit, onSend, onConvert, onDuplicate, onDelete, onCopyLink, canConvert, getStatusBadge, isSending }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div 
      className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      onClick={onView}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <span className="text-sm font-mono text-gray-500">{quote.quote_number}</span>
              {getStatusBadge(quote.status)}
              {quote.converted_to_job_id && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                  <Briefcase className="w-3 h-3" />
                  Converted
                </span>
              )}
              {/* Email tracking badges */}
              {quote.email_sent_at && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
                  <Mail className="w-3 h-3" />
                  Emailed
                </span>
              )}
              {quote.client_viewed_at && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-50 text-purple-600 rounded-full text-xs font-medium">
                  <Eye className="w-3 h-3" />
                  Viewed {quote.client_view_count && quote.client_view_count > 1 ? `(${quote.client_view_count}x)` : ''}
                </span>
              )}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{quote.title}</h3>
            <div className="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {quote.client_name}
              </span>
              {quote.client_email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  {quote.client_email}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(quote.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">${quote.total.toLocaleString()}</p>
              <p className="text-sm text-gray-500">{quote.items?.length || 0} items</p>
            </div>
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MoreVertical className="w-5 h-5 text-gray-400" />
              </button>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                    <button
                      onClick={() => { onView(); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <FileText className="w-4 h-4" />
                      View Details
                    </button>
                    {quote.status === 'draft' && (
                      <>
                        <button
                          onClick={() => { onEdit(); setShowMenu(false); }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <Edit className="w-4 h-4" />
                          Edit Quote
                        </button>
                        <button
                          onClick={() => { onSend(); setShowMenu(false); }}
                          disabled={isSending}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                        >
                          {isSending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          {isSending ? 'Sending...' : 'Send via Email'}
                        </button>
                      </>
                    )}
                    {quote.access_token && (
                      <button
                        onClick={() => { onCopyLink(); setShowMenu(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Copy Share Link
                      </button>
                    )}
                    {quote.status === 'accepted' && !quote.converted_to_job_id && (
                      <button
                        onClick={() => { onConvert(); setShowMenu(false); }}
                        className={`w-full flex items-center gap-2 px-4 py-2 text-sm ${
                          canConvert ? 'text-green-600 hover:bg-green-50' : 'text-gray-400'
                        }`}
                        disabled={!canConvert}
                      >
                        <ArrowRight className="w-4 h-4" />
                        Convert to Job
                        {!canConvert && <Crown className="w-3 h-3 ml-auto" />}
                      </button>
                    )}
                    <button
                      onClick={() => { onDuplicate(); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Copy className="w-4 h-4" />
                      Duplicate
                    </button>
                    <hr className="my-1" />
                    <button
                      onClick={() => { onDelete(); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Quote Editor Modal
const QuoteEditorModal: React.FC<{
  quote: Quote | null;
  userId: string;
  onClose: () => void;
  onSave: (quote: Quote) => void;
}> = ({ quote, userId, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    client_name: quote?.client_name || '',
    client_email: quote?.client_email || '',
    client_phone: quote?.client_phone || '',
    title: quote?.title || '',
    description: quote?.description || '',
    tax_rate: quote?.tax_rate || 0,
    notes: quote?.notes || '',
    terms: quote?.terms || '',
    valid_until: quote?.valid_until || '',
  });
  const [items, setItems] = useState<Partial<QuoteItem>[]>(
    quote?.items || [{ description: '', quantity: 1, unit: 'unit', unit_price: 0, line_total: 0 }]
  );
  const [saving, setSaving] = useState(false);

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.line_total || 0), 0);
    const taxAmount = subtotal * (formData.tax_rate / 100);
    const total = subtotal + taxAmount;
    return { subtotal, taxAmount, total };
  };

  const { subtotal, taxAmount, total } = calculateTotals();

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Recalculate line total
    if (field === 'quantity' || field === 'unit_price') {
      const qty = field === 'quantity' ? value : newItems[index].quantity || 0;
      const price = field === 'unit_price' ? value : newItems[index].unit_price || 0;
      newItems[index].line_total = qty * price;
    }
    
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, unit: 'unit', unit_price: 0, line_total: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleSave = async () => {
    if (!formData.client_name || !formData.title) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in client name and quote title.',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      const quoteData = {
        user_id: userId,
        client_name: formData.client_name,
        client_email: formData.client_email || null,
        client_phone: formData.client_phone || null,
        quote_number: quote?.quote_number || `Q-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
        title: formData.title,
        description: formData.description || null,
        status: 'draft',
        subtotal,
        tax_rate: formData.tax_rate,
        tax_amount: taxAmount,
        total,
        notes: formData.notes || null,
        terms: formData.terms || null,
        valid_until: formData.valid_until || null,
        updated_at: new Date().toISOString(),
      };

      let savedQuote: Quote;

      if (quote) {
        // Update existing quote
        const { data, error } = await supabase
          .from('quotes')
          .update(quoteData)
          .eq('id', quote.id)
          .select()
          .single();

        if (error) throw error;

        // Delete existing items and insert new ones
        await supabase.from('quote_items').delete().eq('quote_id', quote.id);
        
        savedQuote = data;
      } else {
        // Create new quote
        const { data, error } = await supabase
          .from('quotes')
          .insert({ ...quoteData, created_at: new Date().toISOString() })
          .select()
          .single();

        if (error) throw error;
        savedQuote = data;
      }

      // Insert items
      const itemsToInsert = items.map((item, index) => ({
        id: uuidv4(),
        quote_id: savedQuote.id,
        description: item.description || '',
        quantity: item.quantity || 1,
        unit: item.unit || 'unit',
        unit_price: item.unit_price || 0,
        line_total: item.line_total || 0,
        sort_order: index,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const { error: itemsError } = await supabase
        .from('quote_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      onSave({ ...savedQuote, items: itemsToInsert as QuoteItem[] });
      toast({
        title: quote ? 'Quote Updated' : 'Quote Created',
        description: `Quote ${savedQuote.quote_number} has been saved.`,
      });
    } catch (err) {
      console.error('Error saving quote:', err);
      toast({
        title: 'Error',
        description: 'Failed to save quote. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-blue-600 to-cyan-600">
          <h2 className="text-xl font-bold text-white">
            {quote ? 'Edit Quote' : 'Create New Quote'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Client Info */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Client Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="John Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email <span className="text-blue-500 text-xs">(required for email)</span>
                </label>
                <input
                  type="email"
                  value={formData.client_email}
                  onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={formData.client_phone}
                  onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>
          </div>

          {/* Quote Details */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quote Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quote Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Kitchen Renovation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
                <input
                  type="date"
                  value={formData.valid_until}
                  onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief description of the work..."
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Line Items</h3>
            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                  <div className="flex-1 grid grid-cols-12 gap-3">
                    <div className="col-span-5">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Description"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Qty"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => updateItem(index, 'unit', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Unit"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Price"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-1 flex items-center justify-end">
                      <span className="text-sm font-medium text-gray-900">
                        ${(item.line_total || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(index)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    disabled={items.length === 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addItem}
              className="mt-3 flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Line Item
            </button>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-6">
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium text-gray-900">${subtotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Tax</span>
                  <input
                    type="number"
                    value={formData.tax_rate}
                    onChange={(e) => setFormData({ ...formData, tax_rate: parseFloat(e.target.value) || 0 })}
                    className="w-16 px-2 py-1 border border-gray-200 rounded text-sm text-center"
                    min="0"
                    max="100"
                    step="0.01"
                  />
                  <span className="text-gray-500">%</span>
                </div>
                <span className="font-medium text-gray-900">${taxAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-xl font-bold text-gray-900">${total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Additional notes for the client..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Terms & Conditions</label>
              <textarea
                value={formData.terms}
                onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Payment terms, warranty info, etc."
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Save Quote
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Quote Detail Modal
const QuoteDetailModal: React.FC<{
  quote: Quote;
  onClose: () => void;
  onEdit: () => void;
  onSend: () => void;
  onConvert: () => void;
  onCopyLink: () => void;
  canConvert: boolean;
  getStatusBadge: (status: QuoteStatus) => React.ReactNode;
  isSending: boolean;
}> = ({ quote, onClose, onEdit, onSend, onConvert, onCopyLink, canConvert, getStatusBadge, isSending }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <span className="text-sm font-mono text-gray-500">{quote.quote_number}</span>
              {getStatusBadge(quote.status)}
            </div>
            <h2 className="text-xl font-bold text-gray-900">{quote.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Email Tracking Info */}
          {(quote.email_sent_at || quote.client_viewed_at) && (
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                Email Tracking
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {quote.email_sent_at && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Mail className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Sent</p>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(quote.email_sent_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
                {quote.client_viewed_at && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Eye className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">First Viewed</p>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(quote.client_viewed_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
                {quote.client_view_count && quote.client_view_count > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <Eye className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total Views</p>
                      <p className="text-sm font-medium text-gray-900">{quote.client_view_count}</p>
                    </div>
                  </div>
                )}
                {quote.access_token && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={onCopyLink}
                      className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">Copy Link</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Client Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-xl">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Client</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{quote.client_name}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                  {quote.client_email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {quote.client_email}
                    </span>
                  )}
                  {quote.client_phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {quote.client_phone}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Rejection Reason */}
          {quote.status === 'rejected' && quote.rejection_reason && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl">
              <h3 className="text-sm font-semibold text-red-800 mb-2">Rejection Reason</h3>
              <p className="text-sm text-red-700">{quote.rejection_reason}</p>
            </div>
          )}

          {/* Description */}
          {quote.description && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-gray-700">{quote.description}</p>
            </div>
          )}

          {/* Line Items */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Line Items</h3>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Description</th>
                    <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Qty</th>
                    <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Unit Price</th>
                    <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {quote.items?.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 text-gray-900">{item.description}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{item.quantity} {item.unit}</td>
                      <td className="px-4 py-3 text-right text-gray-600">${item.unit_price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">${item.line_total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-6">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="text-gray-900">${quote.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax ({quote.tax_rate}%)</span>
                <span className="text-gray-900">${quote.tax_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-gray-900">${quote.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          {(quote.notes || quote.terms) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quote.notes && (
                <div className="p-4 bg-blue-50 rounded-xl">
                  <h3 className="text-sm font-semibold text-blue-800 mb-2">Notes</h3>
                  <p className="text-sm text-blue-700">{quote.notes}</p>
                </div>
              )}
              {quote.terms && (
                <div className="p-4 bg-gray-50 rounded-xl">
                  <h3 className="text-sm font-semibold text-gray-800 mb-2">Terms & Conditions</h3>
                  <p className="text-sm text-gray-600">{quote.terms}</p>
                </div>
              )}
            </div>
          )}

          {/* Dates */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
              <span>Created: {new Date(quote.created_at).toLocaleDateString()}</span>
              {quote.sent_at && <span>Sent: {new Date(quote.sent_at).toLocaleDateString()}</span>}
              {quote.accepted_at && <span>Accepted: {new Date(quote.accepted_at).toLocaleDateString()}</span>}
              {quote.rejected_at && <span>Rejected: {new Date(quote.rejected_at).toLocaleDateString()}</span>}
              {quote.valid_until && <span>Valid Until: {new Date(quote.valid_until).toLocaleDateString()}</span>}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Close
          </button>
          <div className="flex items-center gap-3">
            {quote.status === 'draft' && (
              <>
                <button
                  onClick={onEdit}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={onSend}
                  disabled={isSending}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send via Email
                    </>
                  )}
                </button>
              </>
            )}
            {quote.status === 'accepted' && !quote.converted_to_job_id && (
              <button
                onClick={onConvert}
                disabled={!canConvert}
                className={`flex items-center gap-2 px-4 py-2 font-semibold rounded-lg transition-colors ${
                  canConvert
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                <ArrowRight className="w-4 h-4" />
                Convert to Job
                {!canConvert && <Crown className="w-4 h-4 ml-1" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuotesSection;
