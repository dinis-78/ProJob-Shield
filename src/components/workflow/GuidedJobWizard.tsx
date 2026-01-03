import React, { useState, useEffect } from 'react';
import { Job, JobTemplate, ProofRequirement, JobWorkflowStep, SUBSCRIPTION_LIMITS } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  BriefcaseIcon,
  UserGroupIcon,
  DocumentIcon,
  CameraIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowLeftIcon,
  AlertIcon,
  LocationIcon,
  CalendarIcon,
} from '@/components/icons/Icons';

interface GuidedJobWizardProps {
  job: Job;
  userId: string;
  userRole: 'client' | 'contractor';
  subscriptionTier: 'free' | 'pro' | 'enterprise';
  onClose: () => void;
  onJobUpdated: (job: Job) => void;
}

const WORKFLOW_STEPS: { step: JobWorkflowStep; label: string; clientLabel?: string; contractorLabel?: string }[] = [
  { step: 'created', label: 'Job Created', clientLabel: 'Create Job', contractorLabel: 'View Job' },
  { step: 'contractor_assigned', label: 'Contractor Assigned', clientLabel: 'Assign Contractor', contractorLabel: 'Accept Job' },
  { step: 'proof_defined', label: 'Proof Requirements', clientLabel: 'Define Requirements', contractorLabel: 'View Requirements' },
  { step: 'in_progress', label: 'In Progress', clientLabel: 'Monitor Progress', contractorLabel: 'Work in Progress' },
  { step: 'proof_submitted', label: 'Proof Submitted', clientLabel: 'Review Proof', contractorLabel: 'Submit Proof' },
  { step: 'under_review', label: 'Under Review', clientLabel: 'Review & Approve', contractorLabel: 'Awaiting Review' },
  { step: 'approved', label: 'Approved', clientLabel: 'Approved', contractorLabel: 'Approved' },
  { step: 'completed', label: 'Completed', clientLabel: 'Complete Job', contractorLabel: 'Job Complete' },
];

const GuidedJobWizard: React.FC<GuidedJobWizardProps> = ({
  job,
  userId,
  userRole,
  subscriptionTier,
  onClose,
  onJobUpdated,
}) => {
  const [currentStep, setCurrentStep] = useState<JobWorkflowStep>(job.workflow_step || 'created');
  const [templates, setTemplates] = useState<JobTemplate[]>([]);
  const [proofRequirements, setProofRequirements] = useState<ProofRequirement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states for different steps
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [contractorEmail, setContractorEmail] = useState('');

  useEffect(() => {
    fetchTemplates();
    fetchProofRequirements();
  }, [job.id]);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('job_templates')
        .select('*')
        .eq('is_system_template', true);
      
      if (error) throw error;
      setTemplates(data || []);
    } catch (err) {
      console.error('Error fetching templates:', err);
    }
  };

  const fetchProofRequirements = async () => {
    try {
      const { data, error } = await supabase
        .from('proof_requirements')
        .select('*')
        .eq('job_id', job.id)
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      setProofRequirements(data || []);
    } catch (err) {
      console.error('Error fetching proof requirements:', err);
    }
  };

  const getCurrentStepIndex = () => {
    return WORKFLOW_STEPS.findIndex(s => s.step === currentStep);
  };

  const canProceedToNextStep = () => {
    switch (currentStep) {
      case 'created':
        return true;
      case 'contractor_assigned':
        return userRole === 'contractor' || job.contractor_id;
      case 'proof_defined':
        return proofRequirements.length > 0;
      case 'in_progress':
        return true;
      case 'proof_submitted':
        return proofRequirements.every(req => req.is_satisfied);
      case 'under_review':
        return userRole === 'client';
      case 'approved':
        return true;
      default:
        return false;
    }
  };

  const handleNextStep = async () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex < WORKFLOW_STEPS.length - 1) {
      const nextStep = WORKFLOW_STEPS[currentIndex + 1].step;
      await updateWorkflowStep(nextStep);
    }
  };

  const updateWorkflowStep = async (newStep: JobWorkflowStep) => {
    setLoading(true);
    setError(null);
    try {
      const updates: any = { workflow_step: newStep };
      
      // Add timestamp fields based on step
      if (newStep === 'contractor_assigned' && userRole === 'contractor') {
        updates.contractor_accepted_at = new Date().toISOString();
      } else if (newStep === 'proof_submitted') {
        updates.proof_submitted_at = new Date().toISOString();
      } else if (newStep === 'approved') {
        updates.client_approved_at = new Date().toISOString();
      } else if (newStep === 'completed') {
        updates.status = 'completed';
      }

      const { data, error } = await supabase
        .from('jobs')
        .update(updates)
        .eq('id', job.id)
        .select()
        .single();

      if (error) throw error;
      
      setCurrentStep(newStep);
      onJobUpdated(data);
    } catch (err: any) {
      setError(err.message || 'Failed to update workflow step');
    } finally {
      setLoading(false);
    }
  };

  const applyTemplate = async (templateId: string) => {
    setLoading(true);
    try {
      const template = templates.find(t => t.id === templateId);
      if (!template) return;

      // Create proof requirements from template
      const requirements = template.default_proof_requirements.map((req, index) => ({
        job_id: job.id,
        requirement_type: req.type,
        title: req.title,
        min_count: req.min_count,
        require_gps: req.require_gps || false,
        require_timestamp: true,
        is_required: true,
        is_satisfied: false,
        display_order: index,
      }));

      const { error } = await supabase
        .from('proof_requirements')
        .insert(requirements);

      if (error) throw error;

      // Update job with template reference
      await supabase
        .from('jobs')
        .update({ template_id: templateId })
        .eq('id', job.id);

      await fetchProofRequirements();
      setSelectedTemplate(templateId);
    } catch (err: any) {
      setError(err.message || 'Failed to apply template');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'created':
        return (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <CheckCircleIcon className="w-6 h-6 text-green-600" />
                <div>
                  <h4 className="font-semibold text-green-800">Job Created Successfully</h4>
                  <p className="text-sm text-green-600">Your job "{job.title}" has been created.</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="font-semibold text-gray-900 mb-4">Job Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Client:</span>
                  <span className="ml-2 font-medium">{job.client_name}</span>
                </div>
                <div>
                  <span className="text-gray-500">Location:</span>
                  <span className="ml-2 font-medium">{job.city}, {job.state}</span>
                </div>
                {job.contract_amount && (
                  <div>
                    <span className="text-gray-500">Contract:</span>
                    <span className="ml-2 font-medium">${job.contract_amount.toLocaleString()}</span>
                  </div>
                )}
                {job.end_date && (
                  <div>
                    <span className="text-gray-500">Due Date:</span>
                    <span className="ml-2 font-medium">{new Date(job.end_date).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="text-center">
              <p className="text-gray-600 mb-4">Next step: Assign a contractor to this job</p>
            </div>
          </div>
        );

      case 'contractor_assigned':
        return (
          <div className="space-y-6">
            {userRole === 'client' ? (
              <>
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Assign Contractor</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contractor Email
                      </label>
                      <input
                        type="email"
                        value={contractorEmail}
                        onChange={(e) => setContractorEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="contractor@example.com"
                      />
                    </div>
                    <button
                      onClick={() => {/* TODO: Implement contractor invitation */}}
                      className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
                    >
                      Send Invitation
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-500 text-center">
                  Or select from your team members in the Team tab
                </p>
              </>
            ) : (
              <div className="space-y-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <ClockIcon className="w-6 h-6 text-yellow-600" />
                    <div>
                      <h4 className="font-semibold text-yellow-800">Job Assignment Pending</h4>
                      <p className="text-sm text-yellow-600">Review the job details and accept to proceed.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Job Overview</h4>
                  <p className="text-gray-600 mb-4">{job.description || 'No description provided.'}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <LocationIcon className="w-4 h-4" />
                      {job.city}, {job.state}
                    </span>
                    {job.end_date && (
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        Due: {new Date(job.end_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleNextStep()}
                  className="w-full px-4 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700"
                >
                  Accept Job
                </button>
              </div>
            )}
          </div>
        );

      case 'proof_defined':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="font-semibold text-gray-900 mb-4">
                {userRole === 'client' ? 'Define Proof Requirements' : 'Required Proof'}
              </h4>
              
              {userRole === 'client' && proofRequirements.length === 0 && (
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-4">
                    Select a template to quickly set up proof requirements:
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {templates.map((template) => (
                      <button
                        key={template.id}
                        onClick={() => applyTemplate(template.id)}
                        className={`p-4 border rounded-xl text-left hover:border-blue-500 transition-colors ${
                          selectedTemplate === template.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                      >
                        <h5 className="font-medium text-gray-900">{template.name}</h5>
                        <p className="text-xs text-gray-500 mt-1">{template.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {proofRequirements.length > 0 && (
                <div className="space-y-3">
                  {proofRequirements.map((req) => (
                    <div
                      key={req.id}
                      className={`flex items-center justify-between p-4 rounded-xl border ${
                        req.is_satisfied ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          req.is_satisfied ? 'bg-green-100' : 'bg-gray-200'
                        }`}>
                          {req.requirement_type === 'photo' && <CameraIcon className="w-5 h-5 text-gray-600" />}
                          {req.requirement_type === 'document' && <DocumentIcon className="w-5 h-5 text-gray-600" />}
                          {req.requirement_type === 'checklist' && <CheckCircleIcon className="w-5 h-5 text-gray-600" />}
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-900">{req.title}</h5>
                          <p className="text-xs text-gray-500">
                            Min: {req.min_count} {req.require_gps && '• GPS Required'}
                          </p>
                        </div>
                      </div>
                      {req.is_satisfied ? (
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                          Complete
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm font-medium rounded-full">
                          Pending
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'in_progress':
        return (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <ClockIcon className="w-6 h-6 text-blue-600" />
                <div>
                  <h4 className="font-semibold text-blue-800">Work In Progress</h4>
                  <p className="text-sm text-blue-600">
                    {userRole === 'contractor' 
                      ? 'Upload proof as you complete each requirement.'
                      : 'Monitor the contractor\'s progress.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="font-semibold text-gray-900 mb-4">Progress Overview</h4>
              <div className="space-y-4">
                {proofRequirements.map((req) => (
                  <div key={req.id} className="flex items-center justify-between">
                    <span className="text-gray-700">{req.title}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${req.is_satisfied ? 'bg-green-500' : 'bg-blue-500'}`}
                          style={{ width: req.is_satisfied ? '100%' : '0%' }}
                        />
                      </div>
                      <span className="text-sm text-gray-500">
                        {req.is_satisfied ? 'Done' : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {userRole === 'contractor' && (
              <button
                onClick={() => {/* Navigate to proof upload */}}
                className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
              >
                Upload Proof
              </button>
            )}
          </div>
        );

      case 'proof_submitted':
      case 'under_review':
        return (
          <div className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <ClockIcon className="w-6 h-6 text-yellow-600" />
                <div>
                  <h4 className="font-semibold text-yellow-800">
                    {userRole === 'client' ? 'Review Required' : 'Awaiting Client Review'}
                  </h4>
                  <p className="text-sm text-yellow-600">
                    {userRole === 'client' 
                      ? 'Review the submitted proof and approve or request changes.'
                      : 'The client is reviewing your submitted proof.'}
                  </p>
                </div>
              </div>
            </div>

            {userRole === 'client' && (
              <div className="flex gap-3">
                <button
                  onClick={() => updateWorkflowStep('approved')}
                  className="flex-1 px-4 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700"
                >
                  Approve All Proof
                </button>
                <button
                  onClick={() => updateWorkflowStep('in_progress')}
                  className="flex-1 px-4 py-3 bg-red-50 text-red-600 border border-red-200 font-semibold rounded-xl hover:bg-red-100"
                >
                  Request Changes
                </button>
              </div>
            )}
          </div>
        );

      case 'approved':
        return (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <CheckCircleIcon className="w-6 h-6 text-green-600" />
                <div>
                  <h4 className="font-semibold text-green-800">Proof Approved!</h4>
                  <p className="text-sm text-green-600">
                    All proof has been reviewed and approved.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-gray-600 mb-4">
                Ready to complete the job and generate the completion certificate?
              </p>
              <button
                onClick={() => updateWorkflowStep('completed')}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
              >
                Complete Job & Generate Certificate
              </button>
            </div>
          </div>
        );

      case 'completed':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white text-center">
              <CheckCircleIcon className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">Job Completed!</h3>
              <p className="text-green-100">
                Congratulations! This job has been successfully completed.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="font-semibold text-gray-900 mb-4">Completion Certificate</h4>
              <p className="text-sm text-gray-600 mb-4">
                A completion certificate has been generated for this job. You can download it or share a public link.
              </p>
              <div className="flex gap-3">
                <button className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700">
                  Download Certificate
                </button>
                <button className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200">
                  Share Link
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <BriefcaseIcon className="w-8 h-8" />
            <span className="text-xl font-bold">Job Workflow</span>
          </div>
          <p className="text-blue-100">{job.title}</p>
        </div>

        {/* Progress Steps */}
        <div className="px-8 py-4 border-b border-gray-200 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {WORKFLOW_STEPS.map((step, index) => {
              const currentIndex = getCurrentStepIndex();
              const isCompleted = index < currentIndex;
              const isCurrent = index === currentIndex;
              
              return (
                <React.Fragment key={step.step}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : isCurrent
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircleIcon className="w-5 h-5" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span className={`text-xs mt-1 whitespace-nowrap ${
                      isCurrent ? 'text-blue-600 font-medium' : 'text-gray-500'
                    }`}>
                      {userRole === 'client' ? step.clientLabel : step.contractorLabel}
                    </span>
                  </div>
                  {index < WORKFLOW_STEPS.length - 1 && (
                    <div className={`w-8 h-0.5 ${
                      index < currentIndex ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[50vh]">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
              <AlertIcon className="w-5 h-5 text-red-600" />
              <span className="text-red-700">{error}</span>
            </div>
          )}
          
          {renderStepContent()}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex justify-between">
          <button
            onClick={onClose}
            className="px-6 py-3 text-gray-700 font-semibold hover:bg-gray-200 rounded-xl transition-colors"
          >
            Close
          </button>
          
          {currentStep !== 'completed' && canProceedToNextStep() && (
            <button
              onClick={handleNextStep}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Continue'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuidedJobWizard;
