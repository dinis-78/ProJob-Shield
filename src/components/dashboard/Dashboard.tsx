import React, { useState, useEffect } from 'react';
import { User, Job, Dispute } from '@/types';
import { supabase } from '@/lib/supabase';
import { sampleJobs } from '@/data/sampleData';
import DashboardHeader from './DashboardHeader';
import Sidebar from './Sidebar';
import DashboardHome from './DashboardHome';
import JobsList from './JobsList';
import JobDetail from './JobDetail';
import ReportsSection from './ReportsSection';
import TeamSettings from './TeamSettings';
import DisputeDetail from './DisputeDetail';
import AnalyticsSection from './AnalyticsSection';
import ActivityLog from './ActivityLog';
import BillingPortal from './BillingPortal';
import AccountSettings from './AccountSettings';
import EmailPreferences from './EmailPreferences';
import MaterialsSection from './MaterialsSection';
import DesignStudioSection from './DesignStudioSection';
import RFISection from './RFISection';
import DailyLogsSection from './DailyLogsSection';
import ScheduleSection from './ScheduleSection';
import SafetyChecklistsSection from './SafetyChecklistsSection';
import SubcontractorsSection from './SubcontractorsSection';
import BudgetTrackingSection from './BudgetTrackingSection';
import PermitsSection from './PermitsSection';
import MeetingsSection from './MeetingsSection';
import BIMViewerSection from './BIMViewerSection';
import AIAssistantWidget, { AIAssistantButton } from './AIAssistantWidget';
import ReferralDashboard from './ReferralDashboard';
import AccountabilityDashboard from './AccountabilityDashboard';
import ProofEntriesSection from './ProofEntriesSection';
import QuotesSection from './QuotesSection';

import NewJobModal from '@/components/modals/NewJobModal';
import ProofUploadModal from '@/components/modals/ProofUploadModal';
import ShareJobModal from '@/components/modals/ShareJobModal';
import MobileNav from '@/components/mobile/MobileNav';
import MobileProofCapture from '@/components/mobile/MobileProofCapture';
import MobileJobsList from '@/components/mobile/MobileJobsList';
import ChatInbox from '@/components/chat/ChatInbox';
import JobChat from '@/components/chat/JobChat';
import { useOffline } from '@/hooks/useOffline';
import { XIcon } from '@/components/icons/Icons';





interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showMobileProofCapture, setShowMobileProofCapture] = useState(false);
  const [showMessagesPanel, setShowMessagesPanel] = useState(false);
  const [selectedChatJob, setSelectedChatJob] = useState<Job | null>(null);
  const [proofJob, setProofJob] = useState<Job | null>(null);
  const [shareJob, setShareJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  
  const { pendingCount } = useOffline();


  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [user.id]);

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      if (data && data.length > 0) {
        setJobs(data);
      } else {
        setJobs(sampleJobs.map(j => ({ ...j, user_id: user.id })));
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setJobs(sampleJobs.map(j => ({ ...j, user_id: user.id })));
    } finally {
      setLoading(false);
    }
  };

  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
    setSelectedDispute(null);
    setActiveView('job-detail');
  };

  const handleViewDispute = (dispute: Dispute, job: Job) => {
    setSelectedDispute(dispute);
    setSelectedJob(job);
    setActiveView('dispute-detail');
  };

  const handleAddProof = (job: Job) => {
    setProofJob(job);
    setShowProofModal(true);
  };

  const handleShareJob = (job: Job) => {
    setShareJob(job);
    setShowShareModal(true);
  };

  const handleJobCreated = (job: Job) => {
    setJobs([job, ...jobs]);
    setShowNewJobModal(false);
  };

  const handleProofAdded = () => {
    setShowProofModal(false);
    setShowMobileProofCapture(false);
    setProofJob(null);
    if (selectedJob) {
      const currentJob = selectedJob;
      setSelectedJob(null);
      setTimeout(() => setSelectedJob(currentJob), 0);
    }
  };

  const handleDisputeUpdated = (updatedDispute: Dispute) => {
    setSelectedDispute(updatedDispute);
    if (selectedJob) {
      const updatedJob = { ...selectedJob, status: 'disputed' as const };
      setSelectedJob(updatedJob);
      setJobs(jobs.map(j => j.id === updatedJob.id ? updatedJob : j));
    }
  };

  const handleQuickProof = () => {
    if (isMobile) {
      setShowMobileProofCapture(true);
    } else {
      if (jobs.length > 0) {
        setProofJob(jobs.find(j => j.status === 'active') || jobs[0]);
        setShowProofModal(true);
      }
    }
  };

  const handleSelectChatJob = (job: Job) => {
    setSelectedChatJob(job);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">Loading your dashboard...</p>
          </div>
        </div>
      );
    }

    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardHome
            user={user}
            jobs={jobs}
            onNewJob={() => setShowNewJobModal(true)}
            onViewJob={handleViewJob}
            onAddProof={handleAddProof}
            onViewAllJobs={() => setActiveView('jobs')}
          />
        );
      case 'jobs':
        if (isMobile) {
          return (
            <MobileJobsList
              jobs={jobs}
              onNewJob={() => setShowNewJobModal(true)}
              onViewJob={handleViewJob}
              onAddProof={handleAddProof}
              onShareJob={handleShareJob}
              onRefresh={async () => { await fetchJobs(); }}
            />
          );
        }
        return (
          <JobsList
            jobs={jobs}
            onNewJob={() => setShowNewJobModal(true)}
            onViewJob={handleViewJob}
            onAddProof={handleAddProof}
            onShareJob={handleShareJob}
            userId={user.id}
          />
        );

      case 'job-detail':
        return selectedJob ? (
          <JobDetail
            job={selectedJob}
            userId={user.id}
            onBack={() => { setSelectedJob(null); setActiveView('jobs'); }}
            onAddProof={() => handleAddProof(selectedJob)}
            onShareJob={() => handleShareJob(selectedJob)}
            onViewDispute={(dispute) => handleViewDispute(dispute, selectedJob)}
          />
        ) : null;

      case 'dispute-detail':
        return selectedDispute && selectedJob ? (
          <DisputeDetail
            dispute={selectedDispute}
            job={selectedJob}
            userId={user.id}
            onBack={() => { setSelectedDispute(null); setActiveView('job-detail'); }}
            onDisputeUpdated={handleDisputeUpdated}
          />
        ) : null;

      // Professional Tools - Design Studio
      case 'design-studio':
        return <DesignStudioSection userId={user.id} jobs={jobs} />;

      // Professional Tools - RFIs
      case 'rfis':
        return <RFISection userId={user.id} jobs={jobs} />;

      // Professional Tools - Submittals (placeholder)
      case 'submittals':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Submittals</h1>
            <p className="text-gray-600 mb-6">Track and manage project submittals for approval.</p>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Submittal Management Coming Soon</h3>
              <p className="text-gray-500">Track shop drawings, product data, and samples for approval.</p>
            </div>
          </div>
        );

      // Professional Tools - Punch Lists (placeholder)
      case 'punch-lists':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Punch Lists</h1>
            <p className="text-gray-600 mb-6">Create and track punch list items for project completion.</p>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Punch List Management Coming Soon</h3>
              <p className="text-gray-500">Track deficiencies and completion items with photos and assignments.</p>
            </div>
          </div>
        );

      // Professional Tools - Consultants (placeholder)
      case 'consultants':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Consultants</h1>
            <p className="text-gray-600 mb-6">Manage your consultant team and project assignments.</p>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Consultant Management Coming Soon</h3>
              <p className="text-gray-500">Track structural, MEP, and specialty consultants across projects.</p>
            </div>
          </div>
        );

      // Professional Tools - Permits
      case 'permits':
        return <PermitsSection userId={user.id} jobs={jobs} />;



      // Designer Tools - FF&E (placeholder)
      case 'ffe':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">FF&E Schedule</h1>
            <p className="text-gray-600 mb-6">Manage furniture, fixtures, and equipment specifications.</p>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">FF&E Management Coming Soon</h3>
              <p className="text-gray-500">Track furniture, lighting, and accessories with vendor info and lead times.</p>
            </div>
          </div>
        );

      // Designer Tools - Presentations (placeholder)
      case 'presentations':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Design Presentations</h1>
            <p className="text-gray-600 mb-6">Create mood boards and client presentations.</p>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Presentation Tools Coming Soon</h3>
              <p className="text-gray-500">Create beautiful mood boards and get client approvals.</p>
            </div>
          </div>
        );

      // Developer Tools - Portfolio (placeholder)
      case 'portfolio':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Portfolio</h1>
            <p className="text-gray-600 mb-6">Manage your development portfolio and track ROI.</p>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Portfolio Management Coming Soon</h3>
              <p className="text-gray-500">Track investments, revenues, and ROI across your development projects.</p>
            </div>
          </div>
        );

      case 'proof':
        return <ProofEntriesSection jobs={jobs} userId={user.id} />;



      case 'reports':
        return (
          <ReportsSection
            jobs={jobs}
            userId={user.id}
            userName={user.full_name}
            companyName={user.company_name}
          />
        );

      case 'team':
        return <TeamSettings user={user} />;

      case 'disputes':
        return (
          <DisputesListSection
            jobs={jobs}
            userId={user.id}
            onViewDispute={handleViewDispute}
          />
        );

      case 'analytics':
        return <AnalyticsSection jobs={jobs} userId={user.id} />;

      case 'quotes':
        return (
          <QuotesSection 
            userId={user.id} 
            subscriptionTier={user.subscription_tier || 'free'}
            companyName={user.company_name}
            userEmail={user.email}
            userName={user.full_name}
            onNavigateToBilling={() => setActiveView('billing')}
          />
        );

      case 'accountability':
        return <AccountabilityDashboard jobs={jobs} userId={user.id} user={user} />;

      case 'activity':
        return <ActivityLog userId={user.id} />;



      case 'messages':
        return (
          <div className="p-6 lg:p-8">
            <div className="flex gap-6 h-[calc(100vh-180px)]">
              <div className="w-80 flex-shrink-0">
                <ChatInbox
                  jobs={jobs}
                  onSelectJob={handleSelectChatJob}
                  selectedJobId={selectedChatJob?.id}
                />
              </div>
              <div className="flex-1">
                {selectedChatJob ? (
                  <JobChat
                    jobId={selectedChatJob.id}
                    jobTitle={selectedChatJob.title}
                    clientName={selectedChatJob.client_name}
                    onClose={() => setSelectedChatJob(null)}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Conversation</h3>
                      <p className="text-gray-500">Choose a project from the list to start messaging</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Settings</h1>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input type="text" defaultValue={user.full_name} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" defaultValue={user.email} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                  <input type="text" defaultValue={user.company_name || ''} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <button className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        );

      case 'billing':
        return <BillingPortal user={user} />;

      case 'account':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Account & Security</h1>
            <AccountSettings user={user} />
          </div>
        );

      case 'email-preferences':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Email Preferences</h1>
            <EmailPreferences user={user} />
          </div>
        );

      case 'contractors':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Contractors</h1>
            <p className="text-gray-600">Manage contractors working on your projects.</p>
          </div>
        );

      // Contractor Tools - Daily Logs
      case 'daily-logs':
        return <DailyLogsSection userId={user.id} jobs={jobs} />;

      // Contractor Tools - Schedule
      case 'schedule':
        return <ScheduleSection userId={user.id} jobs={jobs} />;

      // Contractor Tools - Safety Checklists
      case 'safety':
        return <SafetyChecklistsSection userId={user.id} jobs={jobs} />;

      // Contractor Tools - Subcontractors
      // Contractor Tools - Subcontractors
      case 'subcontractors':
        return <SubcontractorsSection userId={user.id} jobs={jobs} />;

      // Contractor Tools - Budget Tracking
      case 'budget':
        return <BudgetTrackingSection userId={user.id} jobs={jobs} />;

      // Contractor Tools - Meetings & Safety
      case 'meetings':
        return <MeetingsSection userId={user.id} jobs={jobs} />;

      // BIM Viewer
      case 'bim-viewer':
        return <BIMViewerSection userId={user.id} jobs={jobs} />;

      // AI Insights
      case 'ai-insights':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">AI Insights</h1>
            <p className="text-gray-600 mb-6">Predictive analytics and AI-powered project insights.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl p-6 text-white">
                <div className="text-3xl font-bold mb-2">87%</div>
                <div className="text-purple-100">On-Time Probability</div>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-6 text-white">
                <div className="text-3xl font-bold mb-2">3</div>
                <div className="text-orange-100">Risk Alerts</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white">
                <div className="text-3xl font-bold mb-2">$12.4K</div>
                <div className="text-green-100">Predicted Savings</div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Weather Delay Risk</h4>
                    <p className="text-sm text-gray-600">Rain forecasted next week may delay exterior work by 2-3 days. Consider rescheduling concrete pour.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Cost Optimization</h4>
                    <p className="text-sm text-gray-600">Bulk ordering lumber next month could save approximately $3,200 based on market trends.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Schedule Optimization</h4>
                    <p className="text-sm text-gray-600">Moving electrical rough-in to Thursday could improve crew efficiency by 15%.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      // Equipment Tracking
      case 'equipment':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Equipment Tracking</h1>
            <p className="text-gray-600 mb-6">GPS tracking and management for tools and machinery.</p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-2xl font-bold text-gray-900">47</div>
                <div className="text-sm text-gray-500">Total Equipment</div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-2xl font-bold text-green-600">38</div>
                <div className="text-sm text-gray-500">In Use</div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-2xl font-bold text-orange-600">6</div>
                <div className="text-sm text-gray-500">Maintenance Due</div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-2xl font-bold text-red-600">3</div>
                <div className="text-sm text-gray-500">Offline</div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Equipment List</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { name: 'Excavator CAT 320', location: 'Site A - Main Building', status: 'active', battery: 78 },
                  { name: 'Concrete Mixer Truck', location: 'Site B - Foundation', status: 'active', battery: 92 },
                  { name: 'Tower Crane TC-1', location: 'Site A - Main Building', status: 'maintenance', battery: 45 },
                  { name: 'Forklift FL-200', location: 'Warehouse', status: 'idle', battery: 100 },
                  { name: 'Generator Set GS-50', location: 'Site C - Parking', status: 'active', battery: 65 },
                ].map((item, i) => (
                  <div key={i} className="p-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        item.status === 'active' ? 'bg-green-100' : 
                        item.status === 'maintenance' ? 'bg-orange-100' : 'bg-gray-100'
                      }`}>
                        <svg className={`w-5 h-5 ${
                          item.status === 'active' ? 'text-green-600' : 
                          item.status === 'maintenance' ? 'text-orange-600' : 'text-gray-600'
                        }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-500">{item.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">{item.battery}%</div>
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className={`h-full rounded-full ${item.battery > 50 ? 'bg-green-500' : item.battery > 20 ? 'bg-orange-500' : 'bg-red-500'}`} style={{ width: `${item.battery}%` }} />
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        item.status === 'active' ? 'bg-green-100 text-green-700' : 
                        item.status === 'maintenance' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      // Drone Surveys
      case 'drones':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Drone Surveys</h1>
            <p className="text-gray-600 mb-6">Aerial progress photos and site surveys.</p>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Drone Integration</h3>
              <p className="text-gray-500 mb-4">Connect your DJI or Skydio drone for automated site surveys.</p>
              <button className="px-6 py-2 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 transition-colors">
                Connect Drone
              </button>
            </div>
          </div>
        );

      // IoT Sensors
      case 'iot-sensors':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">IoT Sensors</h1>
            <p className="text-gray-600 mb-6">Real-time environmental monitoring and alerts.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Temperature', value: '72°F', icon: '🌡️', status: 'normal', color: 'green' },
                { label: 'Humidity', value: '45%', icon: '💧', status: 'normal', color: 'blue' },
                { label: 'Dust Level', value: '12 µg/m³', icon: '🌫️', status: 'warning', color: 'orange' },
                { label: 'Noise Level', value: '78 dB', icon: '🔊', status: 'normal', color: 'purple' },
              ].map((sensor, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{sensor.icon}</span>
                    <span className={`w-2 h-2 rounded-full ${sensor.status === 'normal' ? 'bg-green-500' : 'bg-orange-500'}`} />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{sensor.value}</div>
                  <div className="text-sm text-gray-500">{sensor.label}</div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Sensor Alerts</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Dust levels elevated in Zone B</p>
                    <p className="text-xs text-gray-500">10 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">All sensors operational</p>
                    <p className="text-xs text-gray-500">Last check: 2 minutes ago</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      // Estimating
      case 'estimating':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Estimating</h1>
            <p className="text-gray-600 mb-6">Digital takeoffs and cost estimation tools.</p>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Estimates</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Commercial Office Renovation', value: '$245,000', status: 'draft', date: 'Dec 14, 2024' },
                    { name: 'Residential Addition', value: '$89,500', status: 'sent', date: 'Dec 12, 2024' },
                    { name: 'Retail Buildout', value: '$156,000', status: 'approved', date: 'Dec 10, 2024' },
                  ].map((est, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">{est.name}</h4>
                        <p className="text-sm text-gray-500">{est.date}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">{est.value}</div>
                        <span className={`text-xs px-2 py-1 rounded ${
                          est.status === 'approved' ? 'bg-green-100 text-green-700' :
                          est.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>{est.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors">
                  + Create New Estimate
                </button>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Win Rate</span>
                      <span className="font-medium text-gray-900">68%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: '68%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Avg. Margin</span>
                      <span className="font-medium text-gray-900">24%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: '24%' }} />
                    </div>
                  </div>
                  <div className="pt-4 border-t border-gray-100">
                    <div className="text-2xl font-bold text-gray-900">$1.2M</div>
                    <div className="text-sm text-gray-500">Total Pipeline Value</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      // Blockchain Supply Chain
      case 'blockchain':
        return (
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Supply Chain Tracking</h1>
            <p className="text-gray-600 mb-6">Blockchain-verified material provenance and tracking.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-2xl font-bold text-gray-900">156</div>
                <div className="text-sm text-gray-500">Verified Materials</div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-2xl font-bold text-green-600">12</div>
                <div className="text-sm text-gray-500">Active Shipments</div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-2xl font-bold text-blue-600">98.5%</div>
                <div className="text-sm text-gray-500">Verification Rate</div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Verifications</h3>
              <div className="space-y-4">
                {[
                  { material: 'Structural Steel Beams', origin: 'US Steel, Pennsylvania', hash: '0x7f3a...8b2c', verified: true },
                  { material: 'Concrete Mix Type II', origin: 'Local Ready Mix, TX', hash: '0x9c4d...1e5f', verified: true },
                  { material: 'Electrical Conduit', origin: 'Southwire, Georgia', hash: '0x2b8e...4a7d', verified: true },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{item.material}</h4>
                        <p className="text-sm text-gray-500">{item.origin}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">{item.hash}</code>
                      <div className="text-xs text-green-600 mt-1">Verified on chain</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );


      // Referrals Dashboard
      case 'referrals':
        return <ReferralDashboard user={user} />;

      default:
        return (
          <DashboardHome
            user={user}
            jobs={jobs}
            onNewJob={() => setShowNewJobModal(true)}
            onViewJob={handleViewJob}
            onAddProof={handleAddProof}
            onViewAllJobs={() => setActiveView('jobs')}
          />
        );
    }
  };


  return (

    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        user={user}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          setSelectedJob(null);
          setSelectedDispute(null);
        }}
      />

      <div className="flex-1 flex flex-col min-h-screen lg:ml-0">
        <DashboardHeader
          user={user}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          onNewJob={() => setShowNewJobModal(true)}
          onLogout={onLogout}
          onOpenMessages={() => setActiveView('messages')}
        />

        <main className={`flex-1 overflow-y-auto ${isMobile ? 'pb-20' : ''}`}>
          {renderContent()}
        </main>
      </div>

      {/* Floating Messages Panel */}
      {showMessagesPanel && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowMessagesPanel(false)}>
          <div 
            className="absolute right-4 top-20 bottom-4 w-[450px] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700">
              <h2 className="text-lg font-semibold text-white">Messages</h2>
              <button onClick={() => setShowMessagesPanel(false)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                <XIcon className="w-5 h-5 text-white" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              {selectedChatJob ? (
                <JobChat
                  jobId={selectedChatJob.id}
                  jobTitle={selectedChatJob.title}
                  clientName={selectedChatJob.client_name}
                  onClose={() => setSelectedChatJob(null)}
                />
              ) : (
                <ChatInbox
                  jobs={jobs}
                  onSelectJob={handleSelectChatJob}
                  selectedJobId={selectedChatJob?.id}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <MobileNav
          activeView={activeView}
          onViewChange={(view) => {
            setActiveView(view);
            setSelectedJob(null);
            setSelectedDispute(null);
          }}
          onQuickProof={handleQuickProof}
          pendingCount={pendingCount}
        />
      )}

      {/* Mobile Proof Capture */}
      <MobileProofCapture
        isOpen={showMobileProofCapture}
        onClose={() => setShowMobileProofCapture(false)}
        jobs={jobs}
        userId={user.id}
        onProofCaptured={handleProofAdded}
      />

      {/* Modals */}
      <NewJobModal
        isOpen={showNewJobModal}
        onClose={() => setShowNewJobModal(false)}
        userId={user.id}
        onJobCreated={handleJobCreated}
      />

      {proofJob && (
        <ProofUploadModal
          isOpen={showProofModal}
          onClose={() => { setShowProofModal(false); setProofJob(null); }}
          job={proofJob}
          userId={user.id}
          onProofAdded={handleProofAdded}
        />
      )}

      {shareJob && (
        <ShareJobModal
          isOpen={showShareModal}
          onClose={() => { setShowShareModal(false); setShareJob(null); }}
          job={shareJob}
          userId={user.id}
        />
      )}

      {/* AI Assistant */}
      {!showAIAssistant && !isMobile && (
        <AIAssistantButton onClick={() => setShowAIAssistant(true)} />
      )}
      <AIAssistantWidget 
        isOpen={showAIAssistant} 
        onClose={() => setShowAIAssistant(false)} 
      />
    </div>
  );
};


// Disputes List Section Component
const DisputesListSection: React.FC<{
  jobs: Job[];
  userId: string;
  onViewDispute: (dispute: Dispute, job: Job) => void;
}> = ({ jobs, userId, onViewDispute }) => {
  const [disputes, setDisputes] = useState<(Dispute & { job?: Job })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDisputes();
  }, [userId]);

  const fetchDisputes = async () => {
    try {
      const { data, error } = await supabase
        .from('disputes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const disputesWithJobs = (data || []).map(d => ({
        ...d,
        job: jobs.find(j => j.id === d.job_id)
      }));

      setDisputes(disputesWithJobs);
    } catch (err) {
      console.error('Error fetching disputes:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    open: 'bg-yellow-100 text-yellow-700',
    under_review: 'bg-blue-100 text-blue-700',
    resolved: 'bg-green-100 text-green-700',
    escalated: 'bg-red-100 text-red-700',
    closed: 'bg-gray-100 text-gray-700',
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Disputes</h1>
          <p className="text-gray-600">Manage and track all your dispute cases</p>
        </div>
      </div>

      {disputes.length > 0 ? (
        <div className="space-y-4">
          {disputes.map((dispute) => (
            <div
              key={dispute.id}
              onClick={() => dispute.job && onViewDispute(dispute, dispute.job)}
              className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{dispute.title}</h3>
                  <p className="text-gray-600 text-sm">{dispute.job?.title || 'Unknown Project'}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[dispute.status]}`}>
                  {dispute.status.replace('_', ' ')}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                <span>Type: <span className="capitalize">{dispute.dispute_type}</span></span>
                <span>Opened: {new Date(dispute.opened_at).toLocaleDateString()}</span>
                {dispute.amount_disputed && (
                  <span>Amount: ${dispute.amount_disputed.toLocaleString()}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Disputes</h3>
          <p className="text-gray-500">You don't have any active disputes. That's great!</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
