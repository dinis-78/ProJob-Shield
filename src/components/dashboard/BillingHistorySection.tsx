import React, { useState, useEffect } from 'react';
import { User } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  DownloadIcon,
  CheckCircleIcon,
  XIcon,
  RefreshIcon,
  CalendarIcon,
  CreditCardIcon,
  ChartIcon,
  HistoryIcon,
} from '@/components/icons/Icons';
import {
  Receipt,
  TrendingUp,
  TrendingDown,
  ArrowUpCircle,
  ArrowDownCircle,
  Clock,
  FileText,
  DollarSign,
  Users,
  HardDrive,
  FolderOpen,
  AlertCircle,
  ExternalLink,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';

interface BillingHistorySectionProps {
  user: User;
  customerId?: string;
}

interface Invoice {
  id: string;
  stripe_invoice_id: string;
  invoice_number?: string;
  amount_due: number;
  amount_paid: number;
  currency: string;
  status: string;
  invoice_pdf?: string;
  hosted_invoice_url?: string;
  period_start: string;
  period_end: string;
  paid_at?: string;
  created_at: string;
  description?: string;
  lines?: InvoiceLine[];
}

interface InvoiceLine {
  description: string;
  amount: number;
  quantity: number;
}

interface PaymentRecord {
  id: string;
  type: 'charge' | 'refund' | 'payout';
  amount: number;
  currency: string;
  status: string;
  description?: string;
  payment_method?: string;
  card_brand?: string;
  card_last4?: string;
  created_at: string;
  receipt_url?: string;
  failure_message?: string;
}

interface SubscriptionChange {
  id: string;
  type: 'created' | 'upgraded' | 'downgraded' | 'canceled' | 'reactivated' | 'trial_started' | 'trial_ended';
  from_plan?: string;
  to_plan?: string;
  effective_date: string;
  created_at: string;
  notes?: string;
}

interface UsageData {
  month: string;
  projects: number;
  teamMembers: number;
  storageGB: number;
}

type TabType = 'invoices' | 'payments' | 'changes' | 'usage';

const BillingHistorySection: React.FC<BillingHistorySectionProps> = ({ user, customerId }) => {
  const [activeTab, setActiveTab] = useState<TabType>('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [subscriptionChanges, setSubscriptionChanges] = useState<SubscriptionChange[]>([]);
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | '30days' | '90days' | '1year'>('all');
  const [expandedInvoice, setExpandedInvoice] = useState<string | null>(null);

  useEffect(() => {
    fetchBillingHistory();
  }, [user.id]);

  const fetchBillingHistory = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch invoices from database
      const { data: invoiceData, error: invoiceError } = await supabase
        .from('invoices')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (invoiceError) throw invoiceError;

      // Fetch payment records
      const { data: paymentData, error: paymentError } = await supabase
        .from('payment_records')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch subscription changes
      const { data: changeData, error: changeError } = await supabase
        .from('subscription_changes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch usage history
      const { data: usageHistoryData, error: usageError } = await supabase
        .from('usage_history')
        .select('*')
        .eq('user_id', user.id)
        .order('month', { ascending: false })
        .limit(12);

      setInvoices(invoiceData || generateMockInvoices());
      setPayments(paymentData || generateMockPayments());
      setSubscriptionChanges(changeData || generateMockSubscriptionChanges());
      setUsageData(usageHistoryData || generateMockUsageData());
    } catch (err: any) {
      console.error('Error fetching billing history:', err);
      // Use mock data for demo
      setInvoices(generateMockInvoices());
      setPayments(generateMockPayments());
      setSubscriptionChanges(generateMockSubscriptionChanges());
      setUsageData(generateMockUsageData());
    } finally {
      setLoading(false);
    }
  };

  // Mock data generators for demo purposes
  const generateMockInvoices = (): Invoice[] => {
    const months = ['Dec', 'Nov', 'Oct', 'Sep', 'Aug', 'Jul'];
    return months.map((month, i) => ({
      id: `inv_${i}`,
      stripe_invoice_id: `in_${Math.random().toString(36).substr(2, 14)}`,
      invoice_number: `INV-2024-${String(12 - i).padStart(3, '0')}`,
      amount_due: 2900,
      amount_paid: 2900,
      currency: 'usd',
      status: 'paid',
      invoice_pdf: '#',
      hosted_invoice_url: '#',
      period_start: new Date(2024, 11 - i, 1).toISOString(),
      period_end: new Date(2024, 12 - i, 0).toISOString(),
      paid_at: new Date(2024, 11 - i, 1).toISOString(),
      created_at: new Date(2024, 11 - i, 1).toISOString(),
      description: 'Starter Plan - Monthly',
      lines: [
        { description: 'Starter Plan', amount: 2900, quantity: 1 },
      ],
    }));
  };

  const generateMockPayments = (): PaymentRecord[] => {
    const records: PaymentRecord[] = [];
    for (let i = 0; i < 8; i++) {
      records.push({
        id: `pay_${i}`,
        type: i === 3 ? 'refund' : 'charge',
        amount: i === 3 ? 1000 : 2900,
        currency: 'usd',
        status: 'succeeded',
        description: i === 3 ? 'Partial refund - Service credit' : 'Starter Plan - Monthly',
        payment_method: 'card',
        card_brand: 'visa',
        card_last4: '4242',
        created_at: new Date(2024, 11 - Math.floor(i / 2), 15 - (i % 2) * 14).toISOString(),
        receipt_url: '#',
      });
    }
    return records;
  };

  const generateMockSubscriptionChanges = (): SubscriptionChange[] => {
    return [
      {
        id: 'change_1',
        type: 'created',
        to_plan: 'Starter',
        effective_date: new Date(2024, 6, 1).toISOString(),
        created_at: new Date(2024, 6, 1).toISOString(),
        notes: 'Initial subscription',
      },
      {
        id: 'change_2',
        type: 'trial_ended',
        to_plan: 'Starter',
        effective_date: new Date(2024, 6, 15).toISOString(),
        created_at: new Date(2024, 6, 15).toISOString(),
        notes: '14-day trial completed',
      },
    ];
  };

  const generateMockUsageData = (): UsageData[] => {
    const data: UsageData[] = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      data.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        projects: Math.floor(Math.random() * 3) + 1,
        teamMembers: Math.floor(Math.random() * 4) + 2,
        storageGB: Math.round((Math.random() * 15 + 5) * 10) / 10,
      });
    }
    return data.reverse();
  };

  const formatCurrency = (amount: number, currency: string = 'usd') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      paid: 'bg-green-100 text-green-700',
      succeeded: 'bg-green-100 text-green-700',
      open: 'bg-yellow-100 text-yellow-700',
      pending: 'bg-yellow-100 text-yellow-700',
      failed: 'bg-red-100 text-red-700',
      canceled: 'bg-gray-100 text-gray-700',
      refunded: 'bg-blue-100 text-blue-700',
      draft: 'bg-gray-100 text-gray-500',
    };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  const getChangeIcon = (type: SubscriptionChange['type']) => {
    switch (type) {
      case 'created':
        return <ArrowUpCircle className="w-5 h-5 text-green-500" />;
      case 'upgraded':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'downgraded':
        return <TrendingDown className="w-5 h-5 text-orange-500" />;
      case 'canceled':
        return <XIcon className="w-5 h-5 text-red-500" />;
      case 'reactivated':
        return <RotateCcw className="w-5 h-5 text-blue-500" />;
      case 'trial_started':
        return <Clock className="w-5 h-5 text-purple-500" />;
      case 'trial_ended':
        return <CheckCircleIcon className="w-5 h-5 text-blue-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getChangeLabel = (type: SubscriptionChange['type']) => {
    const labels: Record<string, string> = {
      created: 'Subscription Created',
      upgraded: 'Plan Upgraded',
      downgraded: 'Plan Downgraded',
      canceled: 'Subscription Canceled',
      reactivated: 'Subscription Reactivated',
      trial_started: 'Trial Started',
      trial_ended: 'Trial Ended',
    };
    return labels[type] || type;
  };

  const filterByDate = <T extends { created_at: string }>(items: T[]): T[] => {
    if (dateFilter === 'all') return items;
    
    const now = new Date();
    const cutoff = new Date();
    
    switch (dateFilter) {
      case '30days':
        cutoff.setDate(now.getDate() - 30);
        break;
      case '90days':
        cutoff.setDate(now.getDate() - 90);
        break;
      case '1year':
        cutoff.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    return items.filter(item => new Date(item.created_at) >= cutoff);
  };

  const tabs = [
    { id: 'invoices' as TabType, label: 'Invoices', icon: Receipt, count: invoices.length },
    { id: 'payments' as TabType, label: 'Payments', icon: CreditCardIcon, count: payments.length },
    { id: 'changes' as TabType, label: 'Plan Changes', icon: HistoryIcon, count: subscriptionChanges.length },
    { id: 'usage' as TabType, label: 'Usage Trends', icon: ChartIcon, count: null },
  ];

  const maxUsage = Math.max(...usageData.map(d => Math.max(d.projects * 10, d.teamMembers * 5, d.storageGB)));

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          <span className="ml-3 text-gray-500">Loading billing history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Billing History</h2>
            <p className="text-sm text-gray-500 mt-1">View invoices, payments, and subscription changes</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchBillingHistory}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="Refresh"
            >
              <RefreshIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mt-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== null && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.id ? 'bg-white/20' : 'bg-gray-200'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      {activeTab !== 'usage' && (
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Time</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="1year">Last Year</option>
            </select>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <div className="space-y-4">
            {filterByDate(invoices).length === 0 ? (
              <div className="text-center py-12">
                <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No invoices found</p>
              </div>
            ) : (
              filterByDate(invoices).map((invoice) => (
                <div
                  key={invoice.id}
                  className="border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 transition-colors"
                >
                  <div
                    className="p-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setExpandedInvoice(expandedInvoice === invoice.id ? null : invoice.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">{invoice.invoice_number || invoice.stripe_invoice_id}</p>
                          {getStatusBadge(invoice.status)}
                        </div>
                        <p className="text-sm text-gray-500">
                          {formatDate(invoice.period_start)} - {formatDate(invoice.period_end)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{formatCurrency(invoice.amount_paid || invoice.amount_due, invoice.currency)}</p>
                        {invoice.paid_at && (
                          <p className="text-xs text-gray-500">Paid {formatDate(invoice.paid_at)}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {invoice.invoice_pdf && (
                          <a
                            href={invoice.invoice_pdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Download PDF"
                          >
                            <DownloadIcon className="w-5 h-5" />
                          </a>
                        )}
                        {expandedInvoice === invoice.id ? (
                          <ChevronUp className="w-5 h-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Expanded Details */}
                  {expandedInvoice === invoice.id && (
                    <div className="px-4 pb-4 pt-2 border-t border-gray-100 bg-gray-50">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Invoice ID</p>
                          <p className="text-sm font-medium text-gray-900 mt-1">{invoice.stripe_invoice_id}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Created</p>
                          <p className="text-sm font-medium text-gray-900 mt-1">{formatDate(invoice.created_at)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Amount Due</p>
                          <p className="text-sm font-medium text-gray-900 mt-1">{formatCurrency(invoice.amount_due, invoice.currency)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Amount Paid</p>
                          <p className="text-sm font-medium text-green-600 mt-1">{formatCurrency(invoice.amount_paid, invoice.currency)}</p>
                        </div>
                      </div>
                      
                      {invoice.lines && invoice.lines.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Line Items</p>
                          <div className="bg-white rounded-lg border border-gray-200">
                            {invoice.lines.map((line, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 border-b border-gray-100 last:border-0">
                                <span className="text-sm text-gray-700">{line.description}</span>
                                <span className="text-sm font-medium text-gray-900">{formatCurrency(line.amount, invoice.currency)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-3 mt-4">
                        {invoice.hosted_invoice_url && (
                          <a
                            href={invoice.hosted_invoice_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View Invoice
                          </a>
                        )}
                        {invoice.invoice_pdf && (
                          <a
                            href={invoice.invoice_pdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                          >
                            <DownloadIcon className="w-4 h-4" />
                            Download PDF
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className="space-y-3">
            {filterByDate(payments).length === 0 ? (
              <div className="text-center py-12">
                <CreditCardIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No payment records found</p>
              </div>
            ) : (
              filterByDate(payments).map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      payment.type === 'refund' ? 'bg-blue-100' : 'bg-green-100'
                    }`}>
                      {payment.type === 'refund' ? (
                        <RotateCcw className="w-5 h-5 text-blue-600" />
                      ) : (
                        <DollarSign className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">
                          {payment.type === 'refund' ? 'Refund' : 'Payment'}
                        </p>
                        {getStatusBadge(payment.status)}
                      </div>
                      <p className="text-sm text-gray-500">{payment.description}</p>
                      {payment.card_brand && payment.card_last4 && (
                        <p className="text-xs text-gray-400 mt-1 capitalize">
                          {payment.card_brand} •••• {payment.card_last4}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${payment.type === 'refund' ? 'text-blue-600' : 'text-gray-900'}`}>
                      {payment.type === 'refund' ? '-' : ''}{formatCurrency(payment.amount, payment.currency)}
                    </p>
                    <p className="text-xs text-gray-500">{formatDate(payment.created_at)}</p>
                    {payment.receipt_url && (
                      <a
                        href={payment.receipt_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        View Receipt
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Subscription Changes Tab */}
        {activeTab === 'changes' && (
          <div className="relative">
            {subscriptionChanges.length === 0 ? (
              <div className="text-center py-12">
                <HistoryIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No subscription changes recorded</p>
              </div>
            ) : (
              <div className="space-y-0">
                {/* Timeline line */}
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200" />
                
                {subscriptionChanges.map((change, index) => (
                  <div key={change.id} className="relative flex gap-4 pb-8 last:pb-0">
                    {/* Timeline dot */}
                    <div className="relative z-10 w-10 h-10 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center">
                      {getChangeIcon(change.type)}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{getChangeLabel(change.type)}</p>
                          {change.from_plan && change.to_plan && (
                            <p className="text-sm text-gray-600 mt-1">
                              {change.from_plan} → {change.to_plan}
                            </p>
                          )}
                          {change.to_plan && !change.from_plan && (
                            <p className="text-sm text-gray-600 mt-1">{change.to_plan} Plan</p>
                          )}
                          {change.notes && (
                            <p className="text-sm text-gray-500 mt-2">{change.notes}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">{formatDate(change.effective_date)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Usage Trends Tab */}
        {activeTab === 'usage' && (
          <div className="space-y-6">
            {/* Usage Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <FolderOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-700">Projects This Month</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {usageData[usageData.length - 1]?.projects || 0}
                      <span className="text-sm font-normal text-blue-600">/3</span>
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-purple-700">Team Members</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {usageData[usageData.length - 1]?.teamMembers || 0}
                      <span className="text-sm font-normal text-purple-600">/5</span>
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                    <HardDrive className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-emerald-700">Storage Used</p>
                    <p className="text-2xl font-bold text-emerald-900">
                      {usageData[usageData.length - 1]?.storageGB || 0}
                      <span className="text-sm font-normal text-emerald-600"> GB</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Usage Chart */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Usage Over Time</h3>
              
              {/* Legend */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  <span className="text-sm text-gray-600">Projects</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full" />
                  <span className="text-sm text-gray-600">Team Members</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                  <span className="text-sm text-gray-600">Storage (GB)</span>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="space-y-4">
                {usageData.map((data, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 w-20">{data.month}</span>
                      <div className="flex-1 flex gap-2">
                        {/* Projects Bar */}
                        <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                            style={{ width: `${(data.projects / 3) * 100}%` }}
                          >
                            <span className="text-xs text-white font-medium">{data.projects}</span>
                          </div>
                        </div>
                        {/* Team Members Bar */}
                        <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                          <div
                            className="h-full bg-purple-500 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                            style={{ width: `${(data.teamMembers / 5) * 100}%` }}
                          >
                            <span className="text-xs text-white font-medium">{data.teamMembers}</span>
                          </div>
                        </div>
                        {/* Storage Bar */}
                        <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                            style={{ width: `${(data.storageGB / 25) * 100}%` }}
                          >
                            <span className="text-xs text-white font-medium">{data.storageGB}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Usage Tips */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">Approaching Limits?</p>
                  <p className="text-sm text-amber-700 mt-1">
                    You're using {Math.round(((usageData[usageData.length - 1]?.projects || 0) / 3) * 100)}% of your monthly project limit. 
                    Upgrade to Enterprise for unlimited projects and team members.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BillingHistorySection;
