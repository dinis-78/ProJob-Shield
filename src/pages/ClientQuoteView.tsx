import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Quote, QuoteItem } from '@/types';
import { 
  CheckCircle, 
  XCircle, 
  FileText, 
  User, 
  Mail, 
  Phone, 
  Calendar,
  Clock,
  DollarSign,
  AlertTriangle,
  Send,
  Building,
  MessageSquare,
  Shield
} from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const ClientQuoteView: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseType, setResponseType] = useState<'accept' | 'reject'>('accept');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hasResponded, setHasResponded] = useState(false);

  useEffect(() => {
    if (token) {
      fetchQuote();
      trackView();
    }
  }, [token]);

  const fetchQuote = async () => {
    try {
      // Fetch quote by access token
      const { data: quoteData, error: quoteError } = await supabase
        .from('quotes')
        .select('*')
        .eq('access_token', token)
        .single();

      if (quoteError || !quoteData) {
        setError('Quote not found or has expired');
        return;
      }

      // Fetch quote items
      const { data: items } = await supabase
        .from('quote_items')
        .select('*')
        .eq('quote_id', quoteData.id)
        .order('sort_order', { ascending: true });

      setQuote({ ...quoteData, items: items || [] });
      setHasResponded(quoteData.status === 'accepted' || quoteData.status === 'rejected');
    } catch (err) {
      console.error('Error fetching quote:', err);
      setError('Failed to load quote');
    } finally {
      setLoading(false);
    }
  };

  const trackView = async () => {
    try {
      // Get client info
      const userAgent = navigator.userAgent;
      
      // Update quote view tracking
      await supabase
        .from('quotes')
        .update({
          client_viewed_at: new Date().toISOString(),
          client_view_count: supabase.rpc('increment_view_count'),
          client_user_agent: userAgent,
        })
        .eq('access_token', token);

      // Log view event
      await supabase
        .from('quote_email_events')
        .insert({
          quote_id: quote?.id,
          event_type: 'viewed',
          user_agent: userAgent,
          metadata: {
            referrer: document.referrer,
            timestamp: new Date().toISOString(),
          },
        });
    } catch (err) {
      console.error('Error tracking view:', err);
    }
  };

  const handleResponse = async () => {
    if (!quote) return;
    
    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const updateData: any = {
        status: responseType === 'accept' ? 'accepted' : 'rejected',
        updated_at: now,
      };

      if (responseType === 'accept') {
        updateData.accepted_at = now;
      } else {
        updateData.rejected_at = now;
        updateData.rejection_reason = rejectionReason;
      }

      const { error: updateError } = await supabase
        .from('quotes')
        .update(updateData)
        .eq('id', quote.id);

      if (updateError) throw updateError;

      // Log the event
      await supabase
        .from('quote_email_events')
        .insert({
          quote_id: quote.id,
          event_type: responseType === 'accept' ? 'accepted' : 'rejected',
          metadata: {
            rejection_reason: responseType === 'reject' ? rejectionReason : null,
            timestamp: now,
          },
        });

      setQuote({ ...quote, status: responseType === 'accept' ? 'accepted' : 'rejected' });
      setHasResponded(true);
      setShowResponseModal(false);

      toast({
        title: responseType === 'accept' ? 'Quote Accepted!' : 'Quote Declined',
        description: responseType === 'accept' 
          ? 'Thank you! The contractor has been notified and will be in touch soon.'
          : 'The contractor has been notified of your decision.',
      });
    } catch (err) {
      console.error('Error responding to quote:', err);
      toast({
        title: 'Error',
        description: 'Failed to submit your response. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading quote...</p>
        </div>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Quote Not Found</h1>
          <p className="text-gray-600 mb-6">{error || 'This quote may have expired or been removed.'}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  const isExpired = quote.valid_until && new Date(quote.valid_until) < new Date();
  const canRespond = quote.status === 'sent' && !isExpired;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">ProJob Shield</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <FileText className="w-4 h-4" />
            Quote {quote.quote_number}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Status Banner */}
        {quote.status === 'accepted' && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-green-800">Quote Accepted</p>
              <p className="text-sm text-green-700">
                You accepted this quote on {new Date(quote.accepted_at!).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}

        {quote.status === 'rejected' && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-800">Quote Declined</p>
              <p className="text-sm text-red-700">
                You declined this quote on {new Date(quote.rejected_at!).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}

        {isExpired && quote.status === 'sent' && (
          <div className="mb-6 bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-3">
            <Clock className="w-6 h-6 text-orange-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-orange-800">Quote Expired</p>
              <p className="text-sm text-orange-700">
                This quote expired on {new Date(quote.valid_until!).toLocaleDateString()}. Please contact the contractor for an updated quote.
              </p>
            </div>
          </div>
        )}

        {/* Quote Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Quote Header */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Quote for</p>
                <h1 className="text-2xl font-bold mb-2">{quote.title}</h1>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>{quote.client_name}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-blue-100 text-sm mb-1">Total Amount</p>
                <p className="text-3xl font-bold">${quote.total.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Quote Details */}
          <div className="p-6">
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
              <div className="w-72 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="text-gray-900">${quote.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tax ({quote.tax_rate}%)</span>
                  <span className="text-gray-900">${quote.tax_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-blue-600">${quote.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Valid Until */}
            {quote.valid_until && !isExpired && (
              <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="font-medium text-amber-800">Quote Valid Until</p>
                  <p className="text-sm text-amber-700">
                    {new Date(quote.valid_until).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            )}

            {/* Notes & Terms */}
            {(quote.notes || quote.terms) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {quote.notes && (
                  <div className="bg-blue-50 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-blue-800 mb-2">Notes</h3>
                    <p className="text-sm text-blue-700">{quote.notes}</p>
                  </div>
                )}
                {quote.terms && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-gray-800 mb-2">Terms & Conditions</h3>
                    <p className="text-sm text-gray-600">{quote.terms}</p>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            {canRespond && (
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
                <button
                  onClick={() => {
                    setResponseType('accept');
                    setShowResponseModal(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/30"
                >
                  <CheckCircle className="w-5 h-5" />
                  Accept Quote
                </button>
                <button
                  onClick={() => {
                    setResponseType('reject');
                    setShowResponseModal(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all"
                >
                  <XCircle className="w-5 h-5" />
                  Decline Quote
                </button>
              </div>
            )}

            {/* Dates */}
            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Created: {new Date(quote.created_at).toLocaleDateString()}
                </span>
                {quote.sent_at && (
                  <span className="flex items-center gap-1">
                    <Send className="w-4 h-4" />
                    Sent: {new Date(quote.sent_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Questions?</h3>
          <p className="text-gray-600 mb-4">
            If you have any questions about this quote, please contact the contractor directly.
          </p>
          <div className="flex flex-wrap gap-4">
            {quote.client_email && (
              <a
                href={`mailto:${quote.client_email}`}
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Mail className="w-4 h-4" />
                Reply via Email
              </a>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center">
          <p className="text-sm text-gray-500">
            This quote was sent via <span className="font-semibold text-gray-700">ProJob Shield</span> - 
            The trusted platform for contractor accountability.
          </p>
        </div>
      </footer>

      {/* Response Modal */}
      {showResponseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className={`px-6 py-4 ${responseType === 'accept' ? 'bg-green-600' : 'bg-gray-600'}`}>
              <h2 className="text-xl font-bold text-white">
                {responseType === 'accept' ? 'Accept Quote' : 'Decline Quote'}
              </h2>
            </div>
            <div className="p-6">
              {responseType === 'accept' ? (
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <p className="text-gray-600">
                    By accepting this quote, you agree to the terms and pricing outlined above. 
                    The contractor will be notified and will contact you to proceed.
                  </p>
                </div>
              ) : (
                <div className="mb-6">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <XCircle className="w-8 h-8 text-gray-600" />
                  </div>
                  <p className="text-gray-600 text-center mb-4">
                    Please let us know why you're declining this quote (optional):
                  </p>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Price too high, found another contractor, project cancelled..."
                  />
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowResponseModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResponse}
                  disabled={submitting}
                  className={`flex-1 px-4 py-3 font-semibold rounded-xl transition-colors disabled:opacity-50 ${
                    responseType === 'accept'
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-600 text-white hover:bg-gray-700'
                  }`}
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    responseType === 'accept' ? 'Confirm Acceptance' : 'Confirm Decline'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientQuoteView;
