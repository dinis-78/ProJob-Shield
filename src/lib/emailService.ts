import { supabase } from './supabase';

export interface SendEmailOptions {
  template_name?: string;
  to: string;
  to_name?: string;
  subject?: string;
  html_content?: string;
  text_content?: string;
  variables?: Record<string, string>;
  priority?: number;
  queue?: boolean;
  scheduled_at?: string;
  metadata?: Record<string, any>;
}

export interface EmailResult {
  success: boolean;
  message_id?: string;
  queue_id?: string;
  queued?: boolean;
  skipped?: boolean;
  reason?: string;
  error?: string;
}

/**
 * Send an email using the send-email edge function
 */
export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  try {
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: options
    });

    if (error) {
      throw new Error(error.message);
    }

    return data as EmailResult;
  } catch (err: any) {
    console.error('Email service error:', err);
    return {
      success: false,
      error: err.message || 'Failed to send email'
    };
  }
}

/**
 * Send a welcome email to a new user
 */
export async function sendWelcomeEmail(
  email: string,
  name: string,
  userId?: string
): Promise<EmailResult> {
  return sendEmail({
    template_name: 'welcome',
    to: email,
    to_name: name,
    variables: {
      user_name: name,
      dashboard_url: `${window.location.origin}/dashboard`
    },
    metadata: { user_id: userId }
  });
}

/**
 * Send a job assignment notification
 */
export async function sendJobAssignmentEmail(
  assigneeEmail: string,
  assigneeName: string,
  assignerName: string,
  jobTitle: string,
  clientName: string,
  jobValue: string,
  dueDate: string,
  jobId: string,
  userId?: string
): Promise<EmailResult> {
  return sendEmail({
    template_name: 'job_assignment',
    to: assigneeEmail,
    to_name: assigneeName,
    variables: {
      assignee_name: assigneeName,
      assigner_name: assignerName,
      job_title: jobTitle,
      client_name: clientName,
      job_value: jobValue,
      due_date: dueDate,
      job_url: `${window.location.origin}/dashboard/jobs/${jobId}`
    },
    metadata: { user_id: userId }
  });
}

/**
 * Send a proof submission notification
 */
export async function sendProofSubmissionEmail(
  recipientEmail: string,
  recipientName: string,
  submitterName: string,
  jobTitle: string,
  proofType: string,
  proofDescription: string,
  jobId: string,
  proofId: string,
  userId?: string
): Promise<EmailResult> {
  return sendEmail({
    template_name: 'proof_submission',
    to: recipientEmail,
    to_name: recipientName,
    variables: {
      recipient_name: recipientName,
      submitter_name: submitterName,
      job_title: jobTitle,
      proof_type: proofType,
      submitted_at: new Date().toLocaleString(),
      proof_description: proofDescription,
      proof_url: `${window.location.origin}/dashboard/jobs/${jobId}/proof/${proofId}`
    },
    metadata: { user_id: userId }
  });
}

/**
 * Send a dispute notification
 */
export async function sendDisputeNotificationEmail(
  recipientEmail: string,
  recipientName: string,
  jobTitle: string,
  filedBy: string,
  disputeType: string,
  disputeAmount: string,
  disputeReason: string,
  disputeId: string,
  userId?: string
): Promise<EmailResult> {
  return sendEmail({
    template_name: 'dispute_notification',
    to: recipientEmail,
    to_name: recipientName,
    priority: 10, // High priority for disputes
    variables: {
      recipient_name: recipientName,
      job_title: jobTitle,
      filed_by: filedBy,
      dispute_type: disputeType,
      dispute_amount: disputeAmount,
      dispute_reason: disputeReason,
      dispute_url: `${window.location.origin}/dashboard/disputes/${disputeId}`
    },
    metadata: { user_id: userId }
  });
}

/**
 * Send an invoice receipt
 */

export async function sendInvoiceReceiptEmail(
  customerEmail: string,
  customerName: string,
  invoiceNumber: string,
  invoiceDate: string,
  planName: string,
  billingPeriod: string,
  paymentMethod: string,
  totalAmount: string,
  invoiceUrl: string,
  userId?: string
): Promise<EmailResult> {
  return sendEmail({
    template_name: 'invoice_receipt',
    to: customerEmail,
    to_name: customerName,
    variables: {
      customer_name: customerName,
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate,
      plan_name: planName,
      billing_period: billingPeriod,
      payment_method: paymentMethod,
      total_amount: totalAmount,
      invoice_url: invoiceUrl
    },
    metadata: { user_id: userId }
  });
}

// ============================================
// BILLING EMAIL FUNCTIONS
// ============================================

export interface InvoiceEmailData {
  invoice_number: string;
  invoice_date: string;
  plan_name: string;
  billing_period: string;
  total_amount: string;
  invoice_url: string;
  invoice_pdf?: string;
  line_items?: Array<{ description: string; amount: string }>;
}

export interface PaymentConfirmationData {
  transaction_id: string;
  payment_date: string;
  payment_method: string;
  description: string;
  total_amount: string;
  next_billing_date?: string;
  receipt_url?: string;
}

export interface BillingReminderData {
  plan_name: string;
  due_date: string;
  days_until_renewal: number;
  total_amount: string;
  payment_method: string;
}

export interface PaymentFailedData {
  total_amount: string;
  payment_method: string;
  failure_reason?: string;
  grace_period_days?: number;
}

/**
 * Send an invoice generated email with PDF attachment link
 */
export async function sendInvoiceGeneratedEmail(
  userId: string,
  data: InvoiceEmailData
): Promise<EmailResult> {
  try {
    const { data: result, error } = await supabase.functions.invoke('send-billing-emails', {
      body: {
        email_type: 'invoice_generated',
        user_id: userId,
        data
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    return result as EmailResult;
  } catch (err: any) {
    console.error('Invoice email error:', err);
    return {
      success: false,
      error: err.message || 'Failed to send invoice email'
    };
  }
}

/**
 * Send a payment confirmation email
 */
export async function sendPaymentConfirmationEmail(
  userId: string,
  data: PaymentConfirmationData
): Promise<EmailResult> {
  try {
    const { data: result, error } = await supabase.functions.invoke('send-billing-emails', {
      body: {
        email_type: 'payment_confirmation',
        user_id: userId,
        data
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    return result as EmailResult;
  } catch (err: any) {
    console.error('Payment confirmation email error:', err);
    return {
      success: false,
      error: err.message || 'Failed to send payment confirmation email'
    };
  }
}

/**
 * Send a billing reminder email (upcoming payment)
 */
export async function sendBillingReminderEmail(
  userId: string,
  data: BillingReminderData
): Promise<EmailResult> {
  try {
    const { data: result, error } = await supabase.functions.invoke('send-billing-emails', {
      body: {
        email_type: 'billing_reminder',
        user_id: userId,
        data
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    return result as EmailResult;
  } catch (err: any) {
    console.error('Billing reminder email error:', err);
    return {
      success: false,
      error: err.message || 'Failed to send billing reminder email'
    };
  }
}

/**
 * Send a payment failed email
 */
export async function sendPaymentFailedEmail(
  userId: string,
  data: PaymentFailedData
): Promise<EmailResult> {
  try {
    const { data: result, error } = await supabase.functions.invoke('send-billing-emails', {
      body: {
        email_type: 'payment_failed',
        user_id: userId,
        data
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    return result as EmailResult;
  } catch (err: any) {
    console.error('Payment failed email error:', err);
    return {
      success: false,
      error: err.message || 'Failed to send payment failed email'
    };
  }
}

/**
 * Get email logs for a user
 */
export async function getEmailLogs(
  userId: string,
  options?: {
    email_type?: string;
    limit?: number;
    offset?: number;
  }
): Promise<{
  logs: any[];
  total: number;
  error?: string;
}> {
  try {
    let query = supabase
      .from('email_logs')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (options?.email_type) {
      query = query.eq('email_type', options.email_type);
    }

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }

    const { data, count, error } = await query;

    if (error) {
      throw error;
    }

    return {
      logs: data || [],
      total: count || 0
    };
  } catch (err: any) {
    console.error('Get email logs error:', err);
    return {
      logs: [],
      total: 0,
      error: err.message || 'Failed to get email logs'
    };
  }
}



/**
 * Send a password reset email
 */
export async function sendPasswordResetEmail(
  email: string,
  name: string,
  resetUrl: string
): Promise<EmailResult> {
  return sendEmail({
    template_name: 'password_reset',
    to: email,
    to_name: name,
    priority: 10, // High priority for security emails
    variables: {
      user_name: name,
      reset_url: resetUrl,
      expiry_time: '1 hour'
    }
  });
}

/**
 * Queue an email for later delivery
 */
export async function queueEmail(
  options: SendEmailOptions,
  scheduledAt?: Date
): Promise<EmailResult> {
  return sendEmail({
    ...options,
    queue: true,
    scheduled_at: scheduledAt?.toISOString()
  });
}

/**
 * Process the email queue (typically called by a cron job)
 */
export async function processEmailQueue(batchSize = 10): Promise<{
  success: boolean;
  processed: number;
  sent: number;
  failed: number;
}> {
  try {
    const { data, error } = await supabase.functions.invoke('process-email-queue', {
      body: { batch_size: batchSize }
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Process queue error:', err);
    return {
      success: false,
      processed: 0,
      sent: 0,
      failed: 0
    };
  }
}

/**
 * Get email queue status
 */
export async function getEmailQueueStatus(): Promise<{
  pending: number;
  processing: number;
  sent: number;
  failed: number;
}> {
  try {
    const { data: pending } = await supabase
      .from('email_queue')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending');

    const { data: processing } = await supabase
      .from('email_queue')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'processing');

    const { data: sent } = await supabase
      .from('email_queue')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'sent');

    const { data: failed } = await supabase
      .from('email_queue')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'failed');

    return {
      pending: pending?.length || 0,
      processing: processing?.length || 0,
      sent: sent?.length || 0,
      failed: failed?.length || 0
    };
  } catch (err) {
    console.error('Get queue status error:', err);
    return { pending: 0, processing: 0, sent: 0, failed: 0 };
  }
}
