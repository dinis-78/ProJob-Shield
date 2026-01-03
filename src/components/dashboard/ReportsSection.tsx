import React, { useState, useEffect } from 'react';
import { Job, ProofEntry } from '@/types';
import { supabase } from '@/lib/supabase';
import { 
  DocumentIcon, 
  DownloadIcon, 
  PrinterIcon,
  ClockIcon,
  CheckCircleIcon,
  RefreshIcon
} from '@/components/icons/Icons';
import { toast } from '@/components/ui/use-toast';

interface ReportsSectionProps {
  jobs: Job[];
  userId: string;
  userName?: string;
  companyName?: string;
}

interface GeneratedReport {
  id: string;
  job_id: string;
  job_title: string;
  report_type: string;
  generated_at: string;
  html?: string;
}

const ReportsSection: React.FC<ReportsSectionProps> = ({ jobs, userId, userName, companyName }) => {
  const [selectedJob, setSelectedJob] = useState<string>('');
  const [reportType, setReportType] = useState<'progress' | 'completion' | 'dispute' | 'invoice'>('progress');
  const [generating, setGenerating] = useState(false);
  const [recentReports, setRecentReports] = useState<GeneratedReport[]>([]);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);

  useEffect(() => {
    // Load sample recent reports for demo
    const demoReports: GeneratedReport[] = jobs.slice(0, 3).map((job, index) => ({
      id: `report-${index}`,
      job_id: job.id,
      job_title: job.title,
      report_type: ['progress', 'completion', 'progress'][index],
      generated_at: new Date(Date.now() - index * 86400000).toISOString(),
    }));
    setRecentReports(demoReports);
  }, [jobs]);

  const generateReport = async () => {
    if (!selectedJob) {
      toast({
        title: 'Select a Job',
        description: 'Please select a job to generate a report for.',
        variant: 'destructive',
      });
      return;
    }

    setGenerating(true);
    try {
      const job = jobs.find((j) => j.id === selectedJob);
      if (!job) throw new Error('Job not found');

      // Fetch proof entries for this job
      const { data: proofEntries, error } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('job_id', selectedJob)
        .order('timestamp', { ascending: true });

      if (error) throw error;

      // Call edge function to generate PDF
      const { data, error: fnError } = await supabase.functions.invoke('generate-pdf-report', {
        body: {
          job,
          proofEntries: proofEntries || [],
          reportType,
          companyName,
          userName,
        },
      });

      if (fnError) throw fnError;

      if (data.success) {
        setPreviewHtml(data.html);
        
        // Add to recent reports
        const newReport: GeneratedReport = {
          id: `report-${Date.now()}`,
          job_id: job.id,
          job_title: job.title,
          report_type: reportType,
          generated_at: new Date().toISOString(),
          html: data.html,
        };
        setRecentReports([newReport, ...recentReports.slice(0, 4)]);

        // Create notification
        await supabase.from('notifications').insert({
          user_id: userId,
          type: 'report_generated',
          title: 'Report Generated',
          message: `Your ${reportType} report for "${job.title}" is ready to download.`,
          job_id: job.id,
        });

        toast({
          title: 'Report Generated',
          description: 'Your PDF report is ready to view and download.',
        });
      }
    } catch (err) {
      console.error('Error generating report:', err);
      toast({
        title: 'Error',
        description: 'Failed to generate report. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setGenerating(false);
    }
  };

  const downloadReport = () => {
    if (!previewHtml) return;

    const blob = new Blob([previewHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${selectedJob}-${reportType}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    if (!previewHtml) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(previewHtml);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const reportTypeLabels = {
    progress: { label: 'Progress Report', description: 'Document current project status and completed work' },
    completion: { label: 'Completion Report', description: 'Final documentation of completed project' },
    dispute: { label: 'Dispute Documentation', description: 'Comprehensive evidence for dispute resolution' },
    invoice: { label: 'Invoice Report', description: 'Billable work documentation with proof' },
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">PDF Reports</h1>
        <p className="text-gray-600">Generate professional documentation reports for your jobs</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Report Generator */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Generate New Report</h2>

            {/* Job Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Job</label>
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a job...</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} - {job.client_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Report Type */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Report Type</label>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(reportTypeLabels).map(([type, { label, description }]) => (
                  <button
                    key={type}
                    onClick={() => setReportType(type as any)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      reportType === type
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-semibold text-gray-900">{label}</div>
                    <div className="text-sm text-gray-500 mt-1">{description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generateReport}
              disabled={generating || !selectedJob}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <RefreshIcon className="w-5 h-5 animate-spin" />
                  Generating Report...
                </>
              ) : (
                <>
                  <DocumentIcon className="w-5 h-5" />
                  Generate Report
                </>
              )}
            </button>
          </div>

          {/* Preview */}
          {previewHtml && (
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h3 className="font-bold text-gray-900">Report Preview</h3>
                <div className="flex gap-2">
                  <button
                    onClick={printReport}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <PrinterIcon className="w-4 h-4" />
                    Print
                  </button>
                  <button
                    onClick={downloadReport}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </div>
              <div className="h-[600px] overflow-auto">
                <iframe
                  srcDoc={previewHtml}
                  className="w-full h-full border-0"
                  title="Report Preview"
                />
              </div>
            </div>
          )}
        </div>

        {/* Recent Reports */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Reports</h2>
            
            {recentReports.length > 0 ? (
              <div className="space-y-3">
                {recentReports.map((report) => (
                  <div
                    key={report.id}
                    className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => report.html && setPreviewHtml(report.html)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <DocumentIcon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">{report.job_title}</div>
                        <div className="text-sm text-gray-500 capitalize">{report.report_type} Report</div>
                        <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                          <ClockIcon className="w-3 h-3" />
                          {new Date(report.generated_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <DocumentIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No reports generated yet</p>
              </div>
            )}
          </div>

          {/* Report Features */}
          <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl p-6 text-white">
            <h3 className="font-bold text-lg mb-4">Report Features</h3>
            <ul className="space-y-3">
              {[
                'Timestamped documentation',
                'GPS verification badges',
                'Weather conditions logged',
                'Professional formatting',
                'Legal-ready documentation',
                'Print & download options',
              ].map((feature, index) => (
                <li key={index} className="flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5 text-cyan-300" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsSection;
