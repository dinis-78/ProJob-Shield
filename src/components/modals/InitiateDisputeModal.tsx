import React, { useState } from 'react';
import { XIcon, ScaleIcon, AlertIcon } from '@/components/icons/Icons';
import { Job, Dispute } from '@/types';
import { supabase } from '@/lib/supabase';

interface InitiateDisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job;
  userId: string;
  onDisputeCreated: (dispute: Dispute) => void;
}

const disputeTypes = [
  { value: 'payment', label: 'Payment Dispute', description: 'Issues with payment, invoicing, or financial matters' },
  { value: 'quality', label: 'Quality of Work', description: 'Concerns about workmanship or materials used' },
  { value: 'timeline', label: 'Timeline/Delays', description: 'Project delays or scheduling issues' },
  { value: 'scope', label: 'Scope of Work', description: 'Disagreements about what was included in the contract' },
  { value: 'damage', label: 'Property Damage', description: 'Claims of damage to property during work' },
  { value: 'other', label: 'Other', description: 'Other dispute types not listed above' },
];

const InitiateDisputeModal: React.FC<InitiateDisputeModalProps> = ({
  isOpen,
  onClose,
  job,
  userId,
  onDisputeCreated,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    dispute_type: 'payment' as Dispute['dispute_type'],
    description: '',
    client_claim: '',
    contractor_response: '',
    amount_disputed: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const disputeData = {
        job_id: job.id,
        user_id: userId,
        title: formData.title,
        dispute_type: formData.dispute_type,
        description: formData.description,
        client_claim: formData.client_claim || null,
        contractor_response: formData.contractor_response || null,
        amount_disputed: formData.amount_disputed ? parseFloat(formData.amount_disputed) : null,
        status: 'open',
        opened_at: new Date().toISOString(),
      };

      const { data, error: insertError } = await supabase
        .from('disputes')
        .insert(disputeData)
        .select()
        .single();

      if (insertError) throw insertError;

      // Update job status to disputed
      await supabase
        .from('jobs')
        .update({ status: 'disputed' })
        .eq('id', job.id);

      // Add initial timeline note
      await supabase
        .from('dispute_notes')
        .insert({
          dispute_id: data.id,
          user_id: userId,
          note_type: 'status_change',
          content: `Dispute opened: ${formData.title}`,
          is_internal: false,
        });

      onDisputeCreated(data);
      onClose();
    } catch (err: any) {
      console.error('Error creating dispute:', err);
      setError(err.message || 'Failed to create dispute');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-red-600 to-orange-600 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <ScaleIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Initiate Dispute</h2>
              <p className="text-red-100 text-sm">Document and protect your interests</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Warning Banner */}
        <div className="mx-6 mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-amber-800">Important Notice</h4>
            <p className="text-sm text-amber-700">
              Initiating a dispute will change the job status to "Disputed" and begin the formal documentation process. 
              All evidence and communications will be logged for potential legal proceedings.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Job Info */}
          <div className="p-4 bg-gray-50 rounded-xl">
            <div className="text-sm text-gray-500 mb-1">Related Job</div>
            <div className="font-semibold text-gray-900">{job.title}</div>
            <div className="text-sm text-gray-600">{job.client_name} - {job.address}, {job.city}</div>
          </div>

          {/* Dispute Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dispute Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Brief title describing the dispute"
              required
            />
          </div>

          {/* Dispute Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dispute Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {disputeTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, dispute_type: type.value as any })}
                  className={`p-3 text-left border rounded-xl transition-all ${
                    formData.dispute_type === type.value
                      ? 'border-red-500 bg-red-50 ring-2 ring-red-500'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium text-gray-900 text-sm">{type.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{type.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Amount Disputed */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount in Dispute (Optional)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                value={formData.amount_disputed}
                onChange={(e) => setFormData({ ...formData, amount_disputed: e.target.value })}
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 min-h-[120px]"
              placeholder="Provide a detailed description of the dispute, including relevant dates, communications, and circumstances..."
              required
            />
          </div>

          {/* Client Claim */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Client's Claim (Optional)
            </label>
            <textarea
              value={formData.client_claim}
              onChange={(e) => setFormData({ ...formData, client_claim: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 min-h-[80px]"
              placeholder="Document what the client is claiming..."
            />
          </div>

          {/* Contractor Response */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Response (Optional)
            </label>
            <textarea
              value={formData.contractor_response}
              onChange={(e) => setFormData({ ...formData, contractor_response: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 min-h-[80px]"
              placeholder="Document your response to the claim..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <ScaleIcon className="w-5 h-5" />
                  Initiate Dispute
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InitiateDisputeModal;
