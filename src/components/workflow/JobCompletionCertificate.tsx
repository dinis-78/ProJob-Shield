import React, { useState, useEffect } from 'react';
import { Job, JobCertificate, ProofEntry, ProofSummaryItem } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  XIcon,
  DownloadIcon,
  ShareIcon,
  CheckCircleIcon,
  LocationIcon,
  CalendarIcon,
  DocumentIcon,
  CameraIcon,
  ShieldIcon,
  LinkIcon,
  CopyIcon,
  PrinterIcon,
} from '@/components/icons/Icons';

interface JobCompletionCertificateProps {
  job: Job;
  certificate?: JobCertificate | null;
  proofEntries: ProofEntry[];
  onClose: () => void;
  onCertificateGenerated?: (certificate: JobCertificate) => void;
}

const JobCompletionCertificate: React.FC<JobCompletionCertificateProps> = ({
  job,
  certificate: existingCertificate,
  proofEntries,
  onClose,
  onCertificateGenerated,
}) => {
  const [certificate, setCertificate] = useState<JobCertificate | null>(existingCertificate || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);

  useEffect(() => {
    if (!existingCertificate) {
      fetchOrGenerateCertificate();
    }
  }, [job.id]);

  const generateCertificateNumber = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PJS-${timestamp}-${random}`;
  };

  const generateCertificateHash = () => {
    const data = `${job.id}-${job.title}-${new Date().toISOString()}`;
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(16, '0');
  };

  const generateProofSummary = (): ProofSummaryItem[] => {
    const summary: Record<string, ProofSummaryItem> = {};
    
    proofEntries.forEach(entry => {
      const type = entry.entry_type;
      if (!summary[type]) {
        summary[type] = {
          type,
          title: type.charAt(0).toUpperCase() + type.slice(1) + 's',
          count: 0,
          gps_verified: 0,
          timestamps: [],
        };
      }
      summary[type].count++;
      if (entry.gps_latitude && entry.gps_longitude) {
        summary[type].gps_verified++;
      }
      summary[type].timestamps.push(entry.timestamp);
    });

    return Object.values(summary);
  };

  const fetchOrGenerateCertificate = async () => {
    setLoading(true);
    setError(null);
    try {
      // Check if certificate already exists
      const { data: existing, error: fetchError } = await supabase
        .from('job_certificates')
        .select('*')
        .eq('job_id', job.id)
        .single();

      if (existing) {
        setCertificate(existing);
        return;
      }

      // Generate new certificate
      const newCertificate = {
        job_id: job.id,
        certificate_number: generateCertificateNumber(),
        certificate_hash: generateCertificateHash(),
        job_title: job.title,
        job_description: job.description,
        client_name: job.client_name,
        client_email: job.client_email,
        job_address: job.address,
        job_city: job.city,
        job_state: job.state,
        job_country: job.country,
        job_start_date: job.start_date,
        job_completion_date: new Date().toISOString().split('T')[0],
        contract_amount: job.contract_amount,
        proof_count: proofEntries.length,
        gps_verified_count: proofEntries.filter(p => p.gps_latitude && p.gps_longitude).length,
        proof_summary: generateProofSummary(),
        public_url_token: Math.random().toString(36).substring(2, 15),
        is_public: false,
        status: 'issued',
        issued_at: new Date().toISOString(),
      };

      const { data, error: insertError } = await supabase
        .from('job_certificates')
        .insert(newCertificate)
        .select()
        .single();

      if (insertError) throw insertError;

      setCertificate(data);
      onCertificateGenerated?.(data);
    } catch (err: any) {
      console.error('Error with certificate:', err);
      setError(err.message || 'Failed to generate certificate');
    } finally {
      setLoading(false);
    }
  };

  const togglePublicAccess = async () => {
    if (!certificate) return;
    
    try {
      const { data, error } = await supabase
        .from('job_certificates')
        .update({ is_public: !certificate.is_public })
        .eq('id', certificate.id)
        .select()
        .single();

      if (error) throw error;
      setCertificate(data);
    } catch (err: any) {
      setError(err.message || 'Failed to update sharing settings');
    }
  };

  const copyPublicLink = () => {
    if (!certificate?.public_url_token) return;
    const link = `${window.location.origin}/certificate/${certificate.public_url_token}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    // Generate PDF using the edge function
    try {
      const { data, error } = await supabase.functions.invoke('generate-pdf-report', {
        body: {
          job,
          proofEntries,
          certificate,
          reportType: 'certificate',
        },
      });

      if (error) throw error;

      // Open in new window for printing/saving
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(data.html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 500);
      }
    } catch (err) {
      console.error('Error generating PDF:', err);
      // Fallback to print
      handlePrint();
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="relative bg-white rounded-2xl p-8 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Generating certificate...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
              <ShieldIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Job Completion Certificate</h3>
              <p className="text-sm text-gray-500">
                {certificate?.certificate_number || 'Generating...'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Print"
            >
              <PrinterIcon className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={handleDownloadPDF}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Download PDF"
            >
              <DownloadIcon className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => setShowShareOptions(!showShareOptions)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Share"
            >
              <ShareIcon className="w-5 h-5 text-gray-600" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <XIcon className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Share Options Dropdown */}
        {showShareOptions && certificate && (
          <div className="absolute top-16 right-6 bg-white rounded-xl shadow-lg border border-gray-200 p-4 z-10 w-80">
            <h4 className="font-semibold text-gray-900 mb-3">Share Certificate</h4>
            <label className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-700">Enable public link</span>
              <button
                onClick={togglePublicAccess}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  certificate.is_public ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    certificate.is_public ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </label>
            {certificate.is_public && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/certificate/${certificate.public_url_token}`}
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
                <button
                  onClick={copyPublicLink}
                  className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {copied ? <CheckCircleIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Certificate Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(95vh-80px)] print:max-h-none print:overflow-visible">
          {error ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <XIcon className="w-8 h-8 text-red-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Error</h4>
              <p className="text-gray-500">{error}</p>
              <button
                onClick={fetchOrGenerateCertificate}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : certificate ? (
            <div className="certificate-content">
              {/* Certificate Header */}
              <div className="text-center mb-8 pb-8 border-b-2 border-gray-200">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <ShieldIcon className="w-12 h-12 text-blue-600" />
                  <h1 className="text-3xl font-bold text-gray-900">ProJob Shield</h1>
                </div>
                <h2 className="text-2xl font-semibold text-gray-700 mb-2">
                  Certificate of Completion
                </h2>
                <p className="text-gray-500">
                  This certifies that the following job has been completed with verified proof documentation.
                </p>
              </div>

              {/* Certificate Details */}
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                {/* Job Information */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <DocumentIcon className="w-5 h-5 text-blue-600" />
                    Job Information
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-gray-500">Job Title:</span>
                      <span className="ml-2 font-medium text-gray-900">{certificate.job_title}</span>
                    </div>
                    {certificate.job_description && (
                      <div>
                        <span className="text-gray-500">Description:</span>
                        <p className="mt-1 text-gray-700">{certificate.job_description}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-gray-500">Client:</span>
                      <span className="ml-2 font-medium text-gray-900">{certificate.client_name}</span>
                    </div>
                    {certificate.contract_amount && (
                      <div>
                        <span className="text-gray-500">Contract Value:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          ${certificate.contract_amount.toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location & Timeline */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <LocationIcon className="w-5 h-5 text-blue-600" />
                    Location & Timeline
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-gray-500">Address:</span>
                      <p className="mt-1 font-medium text-gray-900">
                        {certificate.job_address}<br />
                        {certificate.job_city}, {certificate.job_state}<br />
                        {certificate.job_country}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-500">Start Date:</span>
                      <span className="font-medium text-gray-900">
                        {certificate.job_start_date 
                          ? new Date(certificate.job_start_date).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircleIcon className="w-4 h-4 text-green-500" />
                      <span className="text-gray-500">Completion Date:</span>
                      <span className="font-medium text-gray-900">
                        {certificate.job_completion_date 
                          ? new Date(certificate.job_completion_date).toLocaleDateString()
                          : new Date().toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Proof Summary */}
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 mb-8">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CameraIcon className="w-5 h-5 text-blue-600" />
                  Proof Documentation Summary
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-white rounded-lg p-4 text-center">
                    <div className="text-3xl font-bold text-blue-600">{certificate.proof_count}</div>
                    <div className="text-sm text-gray-500">Total Entries</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 text-center">
                    <div className="text-3xl font-bold text-green-600">{certificate.gps_verified_count}</div>
                    <div className="text-sm text-gray-500">GPS Verified</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {certificate.proof_summary?.length || 0}
                    </div>
                    <div className="text-sm text-gray-500">Proof Types</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 text-center">
                    <div className="text-3xl font-bold text-cyan-600">
                      {Math.round((certificate.gps_verified_count / Math.max(certificate.proof_count, 1)) * 100)}%
                    </div>
                    <div className="text-sm text-gray-500">Verification Rate</div>
                  </div>
                </div>
                
                {certificate.proof_summary && certificate.proof_summary.length > 0 && (
                  <div className="bg-white rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Breakdown by Type</h4>
                    <div className="space-y-2">
                      {certificate.proof_summary.map((item, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{item.title}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-gray-900 font-medium">{item.count} items</span>
                            {item.gps_verified > 0 && (
                              <span className="text-green-600 text-xs">
                                {item.gps_verified} GPS verified
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Certificate Footer */}
              <div className="border-t-2 border-gray-200 pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-gray-500">Certificate Number</div>
                    <div className="font-mono font-bold text-gray-900">
                      {certificate.certificate_number}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Verification Hash</div>
                    <div className="font-mono text-xs text-gray-600">
                      {certificate.certificate_hash}
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-center text-xs text-gray-400">
                  Issued on {certificate.issued_at 
                    ? new Date(certificate.issued_at).toLocaleString()
                    : new Date().toLocaleString()}
                  <br />
                  This certificate is digitally verified by ProJob Shield
                </div>
              </div>

              {/* Signatures Section */}
              <div className="mt-8 grid md:grid-cols-2 gap-8">
                <div className="text-center">
                  <div className="h-20 border-b-2 border-gray-300 mb-2" />
                  <p className="text-sm text-gray-600">Client Signature</p>
                  <p className="text-xs text-gray-400">{certificate.client_name}</p>
                </div>
                <div className="text-center">
                  <div className="h-20 border-b-2 border-gray-300 mb-2" />
                  <p className="text-sm text-gray-600">Contractor Signature</p>
                  <p className="text-xs text-gray-400">{certificate.contractor_name || 'Contractor'}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .certificate-content, .certificate-content * {
            visibility: visible;
          }
          .certificate-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default JobCompletionCertificate;
