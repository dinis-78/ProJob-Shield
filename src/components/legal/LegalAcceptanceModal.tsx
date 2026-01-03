import React, { useState } from 'react';
import { Shield, FileText, Lock, AlertTriangle, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LegalAcceptanceModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

const LegalAcceptanceModal: React.FC<LegalAcceptanceModalProps> = ({ isOpen, onAccept, onDecline }) => {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [acceptedDisclaimer, setAcceptedDisclaimer] = useState(false);

  if (!isOpen) return null;

  const allAccepted = acceptedTerms && acceptedPrivacy && acceptedDisclaimer;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-8 py-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8" />
            <span className="text-xl font-bold">ProJob Shield</span>
          </div>
          <h2 className="text-2xl font-bold">Legal Agreement Required</h2>
          <p className="text-blue-100 mt-1">
            Please review and accept our legal terms to continue
          </p>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[60vh]">
          {/* Important Notice */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6">
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-800 dark:text-amber-200 text-sm">
                  Important Legal Notice
                </h3>
                <p className="text-amber-700 dark:text-amber-300 text-sm mt-1">
                  By using ProJob Shield, you acknowledge that you are solely responsible for all content you upload, 
                  compliance with applicable laws, and any outcomes from using our documentation in legal proceedings.
                </p>
              </div>
            </div>
          </div>

          {/* Acceptance Items */}
          <div className="space-y-4">
            {/* Terms of Service */}
            <div className={`border-2 rounded-xl p-4 transition-colors ${
              acceptedTerms ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-700'
            }`}>
              <div className="flex items-start gap-4">
                <button
                  onClick={() => setAcceptedTerms(!acceptedTerms)}
                  className={`w-6 h-6 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                    acceptedTerms 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {acceptedTerms && <Check className="w-4 h-4" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <h4 className="font-semibold text-slate-900 dark:text-white">Terms of Service</h4>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    I have read and agree to the Terms of Service, including the user responsibilities, 
                    payment terms, and dispute resolution procedures.
                  </p>
                  <a 
                    href="/terms" 
                    target="_blank" 
                    className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    Read Terms of Service <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Privacy Policy */}
            <div className={`border-2 rounded-xl p-4 transition-colors ${
              acceptedPrivacy ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-700'
            }`}>
              <div className="flex items-start gap-4">
                <button
                  onClick={() => setAcceptedPrivacy(!acceptedPrivacy)}
                  className={`w-6 h-6 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                    acceptedPrivacy 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {acceptedPrivacy && <Check className="w-4 h-4" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Lock className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold text-slate-900 dark:text-white">Privacy Policy</h4>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    I have read and agree to the Privacy Policy, including how my data is collected, 
                    used, stored, and shared.
                  </p>
                  <a 
                    href="/privacy" 
                    target="_blank" 
                    className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    Read Privacy Policy <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className={`border-2 rounded-xl p-4 transition-colors ${
              acceptedDisclaimer ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-700'
            }`}>
              <div className="flex items-start gap-4">
                <button
                  onClick={() => setAcceptedDisclaimer(!acceptedDisclaimer)}
                  className={`w-6 h-6 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                    acceptedDisclaimer 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {acceptedDisclaimer && <Check className="w-4 h-4" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <h4 className="font-semibold text-slate-900 dark:text-white">Disclaimer & Liability</h4>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    I understand and agree to the Disclaimer, including that ProJob Shield does not provide 
                    legal advice, and I am solely responsible for all content and legal outcomes.
                  </p>
                  <a 
                    href="/disclaimer" 
                    target="_blank" 
                    className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    Read Disclaimer <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-6 p-4 bg-slate-100 dark:bg-slate-900 rounded-xl">
            <p className="text-xs text-slate-600 dark:text-slate-400 text-center">
              By clicking "I Accept", you confirm that you have read, understood, and agree to be bound by 
              all of the above legal documents. This agreement is legally binding.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-700 px-8 py-4 bg-slate-50 dark:bg-slate-900">
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={onDecline}>
              Decline
            </Button>
            <Button 
              onClick={onAccept} 
              disabled={!allAccepted}
              className={!allAccepted ? 'opacity-50 cursor-not-allowed' : ''}
            >
              {allAccepted ? 'I Accept All Terms' : 'Accept All to Continue'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalAcceptanceModal;
