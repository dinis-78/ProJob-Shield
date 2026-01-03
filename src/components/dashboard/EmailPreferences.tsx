import React, { useState, useEffect } from 'react';
import { User } from '@/types';
import { supabase, isDemoMode } from '@/lib/supabase';
import { 
  Mail, 
  Bell, 
  BellOff,
  Loader2,
  CheckCircle,
  AlertCircle,
  Briefcase,
  FileCheck,
  AlertTriangle,
  Receipt,
  Megaphone,
  Calendar,
  Zap,
  CreditCard,
  Clock,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Switch } from '@/components/ui/switch';
import { getEmailLogs } from '@/lib/emailService';

interface EmailPreferencesProps {
  user: User;
}

interface Preferences {
  welcome_emails: boolean;
  job_assignments: boolean;
  proof_submissions: boolean;
  dispute_notifications: boolean;
  invoice_receipts: boolean;
  payment_confirmations: boolean;
  billing_reminders: boolean;
  payment_failures: boolean;
  marketing_emails: boolean;
  weekly_digest: boolean;
  instant_notifications: boolean;
}

interface EmailLog {
  id: string;
  email_type: string;
  recipient_email: string;
  subject: string;
  status: string;
  created_at: string;
  metadata?: any;
}

const defaultPreferences: Preferences = {
  welcome_emails: true,
  job_assignments: true,
  proof_submissions: true,
  dispute_notifications: true,
  invoice_receipts: true,
  payment_confirmations: true,
  billing_reminders: true,
  payment_failures: true,
  marketing_emails: false,
  weekly_digest: true,
  instant_notifications: true
};

const EmailPreferences: React.FC<EmailPreferencesProps> = ({ user }) => {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [showLogs, setShowLogs] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, [user.id]);

  const loadPreferences = async () => {
    try {
      if (isDemoMode) {
        setPreferences(defaultPreferences);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('email_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setPreferences({
          welcome_emails: data.welcome_emails ?? true,
          job_assignments: data.job_assignments ?? true,
          proof_submissions: data.proof_submissions ?? true,
          dispute_notifications: data.dispute_notifications ?? true,
          invoice_receipts: data.invoice_receipts ?? true,
          payment_confirmations: data.payment_confirmations ?? true,
          billing_reminders: data.billing_reminders ?? true,
          payment_failures: data.payment_failures ?? true,
          marketing_emails: data.marketing_emails ?? false,
          weekly_digest: data.weekly_digest ?? true,
          instant_notifications: data.instant_notifications ?? true
        });
      }
    } catch (err: any) {
      console.error('Failed to load email preferences:', err);
      toast({
        title: 'Error',
        description: 'Failed to load email preferences',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadEmailLogs = async () => {
    setLogsLoading(true);
    try {
      if (isDemoMode) {
        // Demo data
        setEmailLogs([
          {
            id: '1',
            email_type: 'invoice_generated',
            recipient_email: user.email,
            subject: 'Invoice #INV-2024-001 - ProJob Shield',
            status: 'sent',
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            metadata: { invoice_number: 'INV-2024-001' }
          },
          {
            id: '2',
            email_type: 'payment_confirmation',
            recipient_email: user.email,
            subject: 'Payment Confirmed - $29.00 - ProJob Shield',
            status: 'sent',
            created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            metadata: { amount: '$29.00' }
          },
          {
            id: '3',
            email_type: 'billing_reminder',
            recipient_email: user.email,
            subject: 'Upcoming Payment Reminder - $29.00 due Dec 25 - ProJob Shield',
            status: 'sent',
            created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            metadata: { due_date: 'Dec 25, 2024' }
          }
        ]);
      } else {
        const result = await getEmailLogs(user.id, { limit: 10 });
        if (!result.error) {
          setEmailLogs(result.logs);
        }
      }
    } catch (err) {
      console.error('Failed to load email logs:', err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (showLogs && emailLogs.length === 0) {
      loadEmailLogs();
    }
  }, [showLogs]);

  const updatePreference = async (key: keyof Preferences, value: boolean) => {
    setSaving(key);
    const previousValue = preferences[key];
    
    // Optimistic update
    setPreferences(prev => ({ ...prev, [key]: value }));

    try {
      if (isDemoMode) {
        await new Promise(resolve => setTimeout(resolve, 500));
        toast({
          title: 'Preference Updated',
          description: `${formatPreferenceName(key)} has been ${value ? 'enabled' : 'disabled'}.`
        });
        setSaving(null);
        return;
      }

      const { error } = await supabase
        .from('email_preferences')
        .upsert({
          user_id: user.id,
          [key]: value,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;

      toast({
        title: 'Preference Updated',
        description: `${formatPreferenceName(key)} has been ${value ? 'enabled' : 'disabled'}.`
      });
    } catch (err: any) {
      // Revert on error
      setPreferences(prev => ({ ...prev, [key]: previousValue }));
      toast({
        title: 'Update Failed',
        description: err.message || 'Could not update preference',
        variant: 'destructive'
      });
    } finally {
      setSaving(null);
    }
  };

  const formatPreferenceName = (key: string): string => {
    return key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const enableAll = async () => {
    setSaving('all');
    try {
      const allEnabled: Preferences = {
        welcome_emails: true,
        job_assignments: true,
        proof_submissions: true,
        dispute_notifications: true,
        invoice_receipts: true,
        payment_confirmations: true,
        billing_reminders: true,
        payment_failures: true,
        marketing_emails: true,
        weekly_digest: true,
        instant_notifications: true
      };

      if (!isDemoMode) {
        const { error } = await supabase
          .from('email_preferences')
          .upsert({
            user_id: user.id,
            ...allEnabled,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_id'
          });

        if (error) throw error;
      }

      setPreferences(allEnabled);
      toast({
        title: 'All Notifications Enabled',
        description: 'You will receive all email notifications.'
      });
    } catch (err: any) {
      toast({
        title: 'Update Failed',
        description: err.message || 'Could not update preferences',
        variant: 'destructive'
      });
    } finally {
      setSaving(null);
    }
  };

  const disableAll = async () => {
    setSaving('none');
    try {
      const allDisabled: Preferences = {
        welcome_emails: false,
        job_assignments: false,
        proof_submissions: false,
        dispute_notifications: false,
        invoice_receipts: false,
        payment_confirmations: false,
        billing_reminders: false,
        payment_failures: false,
        marketing_emails: false,
        weekly_digest: false,
        instant_notifications: false
      };

      if (!isDemoMode) {
        const { error } = await supabase
          .from('email_preferences')
          .upsert({
            user_id: user.id,
            ...allDisabled,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_id'
          });

        if (error) throw error;
      }

      setPreferences(allDisabled);
      toast({
        title: 'All Notifications Disabled',
        description: 'You will not receive any email notifications.'
      });
    } catch (err: any) {
      toast({
        title: 'Update Failed',
        description: err.message || 'Could not update preferences',
        variant: 'destructive'
      });
    } finally {
      setSaving(null);
    }
  };

  const getEmailTypeIcon = (type: string) => {
    switch (type) {
      case 'invoice_generated':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'payment_confirmation':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'billing_reminder':
        return <Clock className="w-4 h-4 text-amber-600" />;
      case 'payment_failed':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default:
        return <Mail className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full">Sent</span>;
      case 'failed':
        return <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full">Failed</span>;
      case 'pending':
        return <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full">Pending</span>;
      default:
        return <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-full">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const preferenceItems = [
    {
      key: 'job_assignments' as keyof Preferences,
      icon: Briefcase,
      title: 'Job Assignments',
      description: 'Get notified when you are assigned to a new job',
      category: 'essential'
    },
    {
      key: 'proof_submissions' as keyof Preferences,
      icon: FileCheck,
      title: 'Proof Submissions',
      description: 'Receive alerts when proof is submitted for your jobs',
      category: 'essential'
    },
    {
      key: 'dispute_notifications' as keyof Preferences,
      icon: AlertTriangle,
      title: 'Dispute Notifications',
      description: 'Important alerts about disputes requiring your attention',
      category: 'essential'
    },
    // Billing notifications
    {
      key: 'invoice_receipts' as keyof Preferences,
      icon: Receipt,
      title: 'Invoice Receipts',
      description: 'Receive invoices when they are generated with PDF download links',
      category: 'billing'
    },
    {
      key: 'payment_confirmations' as keyof Preferences,
      icon: CreditCard,
      title: 'Payment Confirmations',
      description: 'Get confirmation emails when payments are successfully processed',
      category: 'billing'
    },
    {
      key: 'billing_reminders' as keyof Preferences,
      icon: Clock,
      title: 'Billing Reminders',
      description: 'Receive reminders before your subscription renews',
      category: 'billing'
    },
    {
      key: 'payment_failures' as keyof Preferences,
      icon: AlertCircle,
      title: 'Payment Failure Alerts',
      description: 'Get notified immediately if a payment fails (recommended)',
      category: 'billing'
    },
    // General
    {
      key: 'welcome_emails' as keyof Preferences,
      icon: Mail,
      title: 'Welcome & Onboarding',
      description: 'Helpful emails to get started with ProJob Shield',
      category: 'general'
    },
    {
      key: 'weekly_digest' as keyof Preferences,
      icon: Calendar,
      title: 'Weekly Digest',
      description: 'Summary of your weekly activity and upcoming tasks',
      category: 'general'
    },
    {
      key: 'instant_notifications' as keyof Preferences,
      icon: Zap,
      title: 'Instant Notifications',
      description: 'Receive emails immediately when events occur',
      category: 'general'
    },
    {
      key: 'marketing_emails' as keyof Preferences,
      icon: Megaphone,
      title: 'Marketing & Updates',
      description: 'Product updates, tips, and promotional offers',
      category: 'marketing'
    }
  ];

  const essentialItems = preferenceItems.filter(p => p.category === 'essential');
  const billingItems = preferenceItems.filter(p => p.category === 'billing');
  const generalItems = preferenceItems.filter(p => p.category === 'general');
  const marketingItems = preferenceItems.filter(p => p.category === 'marketing');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Mail className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Email Preferences</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Manage how and when you receive email notifications
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={enableAll}
              disabled={saving !== null}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors disabled:opacity-50"
            >
              {saving === 'all' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
              Enable All
            </button>
            <button
              onClick={disableAll}
              disabled={saving !== null}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              {saving === 'none' ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellOff className="w-4 h-4" />}
              Disable All
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Some critical notifications (like security alerts and dispute deadlines) cannot be disabled for your protection.
          </p>
        </div>
      </div>

      {/* Essential Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          Essential Notifications
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Important updates about your jobs and account activity
        </p>
        
        <div className="space-y-4">
          {essentialItems.map((item) => (
            <div 
              key={item.key}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white dark:bg-slate-600 rounded-lg shadow-sm">
                  <item.icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 dark:text-white">{item.title}</h5>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {saving === item.key && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                <Switch
                  checked={preferences[item.key]}
                  onCheckedChange={(checked) => updatePreference(item.key, checked)}
                  disabled={saving !== null}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Billing Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-600" />
          Billing & Payment Notifications
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Stay informed about invoices, payments, and subscription updates
        </p>
        
        <div className="space-y-4">
          {billingItems.map((item) => (
            <div 
              key={item.key}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white dark:bg-slate-600 rounded-lg shadow-sm">
                  <item.icon className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 dark:text-white">{item.title}</h5>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {saving === item.key && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                <Switch
                  checked={preferences[item.key]}
                  onCheckedChange={(checked) => updatePreference(item.key, checked)}
                  disabled={saving !== null}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Email notification info */}
        <div className="mt-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
          <h5 className="font-medium text-emerald-800 dark:text-emerald-200 mb-2">Billing Email Features</h5>
          <ul className="text-sm text-emerald-700 dark:text-emerald-300 space-y-1">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Invoices include downloadable PDF attachments
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Payment confirmations with transaction details
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Reminders sent 3 days before renewal
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Immediate alerts for failed payments
            </li>
          </ul>
        </div>
      </div>

      {/* General Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-600" />
          General Notifications
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Helpful updates and activity summaries
        </p>
        
        <div className="space-y-4">
          {generalItems.map((item) => (
            <div 
              key={item.key}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white dark:bg-slate-600 rounded-lg shadow-sm">
                  <item.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 dark:text-white">{item.title}</h5>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {saving === item.key && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                <Switch
                  checked={preferences[item.key]}
                  onCheckedChange={(checked) => updatePreference(item.key, checked)}
                  disabled={saving !== null}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Marketing Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-purple-600" />
          Marketing & Promotional
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Stay updated with new features and special offers
        </p>
        
        <div className="space-y-4">
          {marketingItems.map((item) => (
            <div 
              key={item.key}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white dark:bg-slate-600 rounded-lg shadow-sm">
                  <item.icon className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 dark:text-white">{item.title}</h5>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {saving === item.key && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                <Switch
                  checked={preferences[item.key]}
                  onCheckedChange={(checked) => updatePreference(item.key, checked)}
                  disabled={saving !== null}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Email History */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => setShowLogs(!showLogs)}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
              <FileText className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="text-left">
              <h4 className="text-md font-semibold text-gray-900 dark:text-white">Recent Email History</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                View your recent billing and notification emails
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {showLogs && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  loadEmailLogs();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-600 rounded-lg transition-colors"
              >
                <RefreshCw className={`w-4 h-4 text-gray-500 ${logsLoading ? 'animate-spin' : ''}`} />
              </button>
            )}
            {showLogs ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </div>
        </button>

        {showLogs && (
          <div className="border-t border-gray-200 dark:border-gray-700">
            {logsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : emailLogs.length === 0 ? (
              <div className="text-center py-8">
                <Mail className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No email history yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {emailLogs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-gray-100 dark:bg-slate-700 rounded-lg mt-0.5">
                          {getEmailTypeIcon(log.email_type)}
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white text-sm">{log.subject}</h5>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Sent to {log.recipient_email}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                            {new Date(log.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(log.status)}
                        {log.metadata?.invoice_url && (
                          <a
                            href={log.metadata.invoice_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-600 rounded transition-colors"
                          >
                            <ExternalLink className="w-4 h-4 text-gray-400" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Email Delivery Info */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800 p-6">
        <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">
          Email Delivery Information
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600 dark:text-gray-300">
              <strong>Email Address:</strong> {user.email}
            </p>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              All notifications will be sent to this address
            </p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-300">
              <strong>Delivery Status:</strong>{' '}
              <span className="text-green-600 dark:text-green-400">Active</span>
            </p>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Your email is verified and receiving notifications
            </p>
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
          To change your email address, please update it in your account settings. 
          You can unsubscribe from all marketing emails at any time by clicking the unsubscribe link in any email.
        </p>
      </div>
    </div>
  );
};

export default EmailPreferences;
