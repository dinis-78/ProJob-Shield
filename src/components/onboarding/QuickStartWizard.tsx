import React, { useState } from 'react';
import { XIcon, CheckCircleIcon, ShieldCheckIcon } from '@/components/icons/Icons';
import { Briefcase, Camera, Users, ArrowRight, ArrowLeft, Sparkles, Rocket, Target, Clock } from 'lucide-react';
import { trackFunnelStage } from '@/lib/conversionTracking';

interface QuickStartWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: QuickStartData) => void;
  userName: string;
}

interface QuickStartData {
  businessType: string;
  teamSize: string;
  primaryGoal: string;
  firstJobTitle?: string;
}

const QuickStartWizard: React.FC<QuickStartWizardProps> = ({
  isOpen,
  onClose,
  onComplete,
  userName,
}) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<QuickStartData>({
    businessType: '',
    teamSize: '',
    primaryGoal: '',
    firstJobTitle: '',
  });

  if (!isOpen) return null;

  const totalSteps = 3;

  const businessTypes = [
    { id: 'general_contractor', label: 'General Contractor', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'specialty_trade', label: 'Specialty Trade', icon: <Target className="w-5 h-5" /> },
    { id: 'handyman', label: 'Handyman/Solo', icon: <Users className="w-5 h-5" /> },
    { id: 'property_services', label: 'Property Services', icon: <Camera className="w-5 h-5" /> },
  ];

  const teamSizes = [
    { id: 'solo', label: 'Just me', description: 'Solo operator' },
    { id: 'small', label: '2-5 people', description: 'Small team' },
    { id: 'medium', label: '6-20 people', description: 'Growing business' },
    { id: 'large', label: '20+ people', description: 'Established company' },
  ];

  const primaryGoals = [
    { id: 'protect_work', label: 'Protect my work', description: 'Document jobs to prevent disputes', icon: <ShieldCheckIcon className="w-5 h-5" /> },
    { id: 'client_trust', label: 'Build client trust', description: 'Share progress with clients', icon: <Users className="w-5 h-5" /> },
    { id: 'get_organized', label: 'Get organized', description: 'Track all my jobs in one place', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'save_time', label: 'Save time', description: 'Automate documentation', icon: <Clock className="w-5 h-5" /> },
  ];

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      trackFunnelStage('signup_completed', { 
        business_type: data.businessType,
        team_size: data.teamSize,
        primary_goal: data.primaryGoal,
      });
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return data.businessType !== '';
      case 2:
        return data.teamSize !== '';
      case 3:
        return data.primaryGoal !== '';
      default:
        return false;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <Rocket className="w-8 h-8" />
            <span className="text-xl font-bold">Quick Start</span>
          </div>
          <h2 className="text-2xl font-bold">
            Welcome, {userName.split(' ')[0]}!
          </h2>
          <p className="text-blue-100 mt-1">
            Let's get you set up in under 60 seconds
          </p>
        </div>

        {/* Progress Bar */}
        <div className="px-8 pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Step {step} of {totalSteps}</span>
            <span className="text-sm text-gray-500">{Math.round((step / totalSteps) * 100)}% complete</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Step 1: Business Type */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">What type of work do you do?</h3>
                <p className="text-sm text-gray-500">This helps us customize your experience</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {businessTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setData({ ...data, businessType: type.id })}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      data.businessType === type.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`mb-2 ${data.businessType === type.id ? 'text-blue-600' : 'text-gray-400'}`}>
                      {type.icon}
                    </div>
                    <span className="font-medium text-gray-900">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Team Size */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">How big is your team?</h3>
                <p className="text-sm text-gray-500">We'll recommend the right features for you</p>
              </div>
              <div className="space-y-3">
                {teamSizes.map((size) => (
                  <button
                    key={size.id}
                    onClick={() => setData({ ...data, teamSize: size.id })}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                      data.teamSize === size.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div>
                      <span className="font-medium text-gray-900">{size.label}</span>
                      <p className="text-sm text-gray-500">{size.description}</p>
                    </div>
                    {data.teamSize === size.id && (
                      <CheckCircleIcon className="w-5 h-5 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Primary Goal */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">What's your main goal?</h3>
                <p className="text-sm text-gray-500">We'll prioritize features that matter most to you</p>
              </div>
              <div className="space-y-3">
                {primaryGoals.map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => setData({ ...data, primaryGoal: goal.id })}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-4 ${
                      data.primaryGoal === goal.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      data.primaryGoal === goal.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {goal.icon}
                    </div>
                    <div className="flex-1">
                      <span className="font-medium text-gray-900">{goal.label}</span>
                      <p className="text-sm text-gray-500">{goal.description}</p>
                    </div>
                    {data.primaryGoal === goal.id && (
                      <CheckCircleIcon className="w-5 h-5 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 pb-8 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-500 hover:text-gray-700 transition-colors"
            >
              Skip for now
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {step === totalSteps ? (
              <>
                <Sparkles className="w-4 h-4" />
                Get Started
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Benefits reminder */}
        <div className="px-8 pb-6">
          <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
            <div className="flex items-start gap-3">
              <ShieldCheckIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-800">Your Starter plan includes:</p>
                <p className="text-xs text-green-600 mt-1">3 active jobs • 50 proof entries/month • Basic PDF reports • Email support</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickStartWizard;
