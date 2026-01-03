import React, { useState, useEffect } from 'react';
import { Job } from '@/types';
import { supabase } from '@/lib/supabase';
import { CameraIcon, LocationIcon, CalendarIcon, UserIcon, CheckCircleIcon, EyeIcon, DownloadIcon, FilterIcon } from '@/components/icons/Icons';
import { MapPin, Clock, Shield, FileText, Image, Video, File, CheckCircle, AlertCircle, Search, SlidersHorizontal } from 'lucide-react';

interface ProofEntry {
  id: string;
  job_id: string;
  type: 'photo' | 'video' | 'document' | 'signature';
  file_url: string;
  thumbnail_url?: string;
  description: string;
  captured_at: string;
  latitude?: number;
  longitude?: number;
  location_address?: string;
  uploaded_by: string;
  verified: boolean;
  gps_verified: boolean;
  timestamp_verified: boolean;
  blockchain_hash?: string;
  created_at: string;
}

interface ProofEntriesSectionProps {
  jobs: Job[];
  userId: string;
}

const ProofEntriesSection: React.FC<ProofEntriesSectionProps> = ({ jobs, userId }) => {
  const [proofs, setProofs] = useState<ProofEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState<ProofEntry | null>(null);
  const [filter, setFilter] = useState<'all' | 'photo' | 'video' | 'document' | 'signature'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  // Mock proof data for demo
  const mockProofs: ProofEntry[] = [
    {
      id: '1',
      job_id: '1',
      type: 'photo',
      file_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800',
      thumbnail_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=200',
      description: 'Foundation work completed - Phase 1',
      captured_at: '2024-12-15T10:30:00Z',
      latitude: 30.2672,
      longitude: -97.7431,
      location_address: '123 Main St, Austin, TX',
      uploaded_by: 'John Smith',
      verified: true,
      gps_verified: true,
      timestamp_verified: true,
      blockchain_hash: '0x7f3a8b2c...',
      created_at: '2024-12-15T10:35:00Z',
    },
    {
      id: '2',
      job_id: '1',
      type: 'photo',
      file_url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800',
      thumbnail_url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=200',
      description: 'Framing inspection passed',
      captured_at: '2024-12-14T14:20:00Z',
      latitude: 30.2672,
      longitude: -97.7431,
      location_address: '123 Main St, Austin, TX',
      uploaded_by: 'Mike Johnson',
      verified: true,
      gps_verified: true,
      timestamp_verified: true,
      created_at: '2024-12-14T14:25:00Z',
    },
    {
      id: '3',
      job_id: '2',
      type: 'document',
      file_url: '/documents/permit.pdf',
      description: 'Building permit approved',
      captured_at: '2024-12-13T09:00:00Z',
      uploaded_by: 'Sarah Davis',
      verified: true,
      gps_verified: false,
      timestamp_verified: true,
      created_at: '2024-12-13T09:05:00Z',
    },
    {
      id: '4',
      job_id: '2',
      type: 'photo',
      file_url: 'https://images.unsplash.com/photo-1541123603104-512919d6a96c?w=800',
      thumbnail_url: 'https://images.unsplash.com/photo-1541123603104-512919d6a96c?w=200',
      description: 'Kitchen renovation progress',
      captured_at: '2024-12-12T16:45:00Z',
      latitude: 30.2849,
      longitude: -97.7341,
      location_address: '456 Oak Ave, Austin, TX',
      uploaded_by: 'John Smith',
      verified: true,
      gps_verified: true,
      timestamp_verified: true,
      blockchain_hash: '0x9c4d1e5f...',
      created_at: '2024-12-12T16:50:00Z',
    },
    {
      id: '5',
      job_id: '3',
      type: 'signature',
      file_url: '/signatures/client-approval.png',
      description: 'Client approval signature - Final walkthrough',
      captured_at: '2024-12-11T11:00:00Z',
      uploaded_by: 'Client: Robert Wilson',
      verified: true,
      gps_verified: true,
      timestamp_verified: true,
      created_at: '2024-12-11T11:05:00Z',
    },
    {
      id: '6',
      job_id: '1',
      type: 'video',
      file_url: '/videos/site-walkthrough.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200',
      description: 'Site walkthrough video - Week 3',
      captured_at: '2024-12-10T15:30:00Z',
      latitude: 30.2672,
      longitude: -97.7431,
      location_address: '123 Main St, Austin, TX',
      uploaded_by: 'John Smith',
      verified: false,
      gps_verified: true,
      timestamp_verified: true,
      created_at: '2024-12-10T15:35:00Z',
    },
  ];

  useEffect(() => {
    // In production, fetch from Supabase
    setProofs(mockProofs);
    setLoading(false);
  }, [userId]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'photo': return <Image className="w-5 h-5" />;
      case 'video': return <Video className="w-5 h-5" />;
      case 'document': return <FileText className="w-5 h-5" />;
      case 'signature': return <File className="w-5 h-5" />;
      default: return <File className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'photo': return 'bg-blue-100 text-blue-600';
      case 'video': return 'bg-purple-100 text-purple-600';
      case 'document': return 'bg-orange-100 text-orange-600';
      case 'signature': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const filteredProofs = proofs
    .filter(p => filter === 'all' || p.type === filter)
    .filter(p => 
      searchQuery === '' || 
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location_address?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      const dateA = new Date(a.captured_at).getTime();
      const dateB = new Date(b.captured_at).getTime();
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const getJobTitle = (jobId: string) => {
    const job = jobs.find(j => j.id === jobId);
    return job?.title || 'Unknown Job';
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-500">Loading proof entries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 bg-gray-50 min-h-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Proof Entries</h1>
        <p className="text-gray-500">All your verified documentation across projects</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Image className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{proofs.filter(p => p.type === 'photo').length}</div>
          <div className="text-sm text-gray-500">Photos</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <Video className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{proofs.filter(p => p.type === 'video').length}</div>
          <div className="text-sm text-gray-500">Videos</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{proofs.filter(p => p.type === 'document').length}</div>
          <div className="text-sm text-gray-500">Documents</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{proofs.filter(p => p.verified).length}</div>
          <div className="text-sm text-gray-500">Verified</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search proofs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2">
            {['all', 'photo', 'video', 'document', 'signature'].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type as any)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === type
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Proof Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProofs.map((proof) => (
          <div
            key={proof.id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-gray-200 transition-all duration-300 group cursor-pointer"
            onClick={() => setSelectedProof(proof)}
          >
            {/* Thumbnail */}
            <div className="relative h-48 bg-gray-100">
              {proof.type === 'photo' || proof.type === 'video' ? (
                <img
                  src={proof.thumbnail_url || proof.file_url}
                  alt={proof.description}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${getTypeColor(proof.type)}`}>
                    {getTypeIcon(proof.type)}
                  </div>
                </div>
              )}

              {/* Type Badge */}
              <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${getTypeColor(proof.type)}`}>
                {getTypeIcon(proof.type)}
                {proof.type.charAt(0).toUpperCase() + proof.type.slice(1)}
              </div>

              {/* Video Play Icon */}
              {proof.type === 'video' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <div className="w-0 h-0 border-t-8 border-t-transparent border-l-12 border-l-white border-b-8 border-b-transparent ml-1"></div>
                  </div>
                </div>
              )}

              {/* Verification Badges */}
              <div className="absolute bottom-3 left-3 flex gap-1.5">
                {proof.verified && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                    <CheckCircle className="w-3 h-3" />
                    Verified
                  </span>
                )}
                {proof.gps_verified && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full">
                    <MapPin className="w-3 h-3" />
                    GPS
                  </span>
                )}
                {proof.timestamp_verified && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-purple-500 text-white text-xs font-semibold rounded-full">
                    <Clock className="w-3 h-3" />
                    Time
                  </span>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{proof.description}</h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(proof.captured_at).toLocaleString()}</span>
                </div>
                
                {proof.location_address && (
                  <div className="flex items-center gap-2 text-gray-500">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{proof.location_address}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-gray-500">
                  <UserIcon className="w-4 h-4" />
                  <span>{proof.uploaded_by}</span>
                </div>
              </div>

              {/* Job Link */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <span className="text-xs text-gray-400">Project: </span>
                <span className="text-xs font-medium text-blue-600">{getJobTitle(proof.job_id)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProofs.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CameraIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No proof entries found</h3>
          <p className="text-gray-500">Try adjusting your filters or add new proof to your projects.</p>
        </div>
      )}

      {/* Proof Detail Modal */}
      {selectedProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedProof(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getTypeColor(selectedProof.type)}`}>
                  {getTypeIcon(selectedProof.type)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Proof Details</h3>
                  <p className="text-sm text-gray-500">{getJobTitle(selectedProof.job_id)}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProof(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
              {/* Preview */}
              <div className="bg-gray-900">
                {selectedProof.type === 'photo' || selectedProof.type === 'video' ? (
                  <img
                    src={selectedProof.file_url}
                    alt={selectedProof.description}
                    className="w-full h-auto max-h-96 object-contain"
                  />
                ) : (
                  <div className="h-48 flex items-center justify-center">
                    <div className={`w-24 h-24 rounded-2xl flex items-center justify-center ${getTypeColor(selectedProof.type)}`}>
                      {getTypeIcon(selectedProof.type)}
                    </div>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">{selectedProof.description}</h4>

                {/* Verification Badges */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedProof.verified && (
                    <span className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                      <CheckCircle className="w-4 h-4" />
                      Verified
                    </span>
                  )}
                  {selectedProof.gps_verified && (
                    <span className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                      <MapPin className="w-4 h-4" />
                      GPS Verified
                    </span>
                  )}
                  {selectedProof.timestamp_verified && (
                    <span className="flex items-center gap-2 px-3 py-1.5 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                      <Clock className="w-4 h-4" />
                      Timestamp Verified
                    </span>
                  )}
                  {selectedProof.blockchain_hash && (
                    <span className="flex items-center gap-2 px-3 py-1.5 bg-amber-100 text-amber-700 text-sm font-medium rounded-full">
                      <Shield className="w-4 h-4" />
                      Blockchain Secured
                    </span>
                  )}
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-sm text-gray-500 mb-1">Captured</div>
                    <div className="font-medium text-gray-900">
                      {new Date(selectedProof.captured_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-sm text-gray-500 mb-1">Uploaded By</div>
                    <div className="font-medium text-gray-900">{selectedProof.uploaded_by}</div>
                  </div>
                  {selectedProof.location_address && (
                    <div className="bg-gray-50 rounded-xl p-4 col-span-2">
                      <div className="text-sm text-gray-500 mb-1">Location</div>
                      <div className="font-medium text-gray-900">{selectedProof.location_address}</div>
                      {selectedProof.latitude && selectedProof.longitude && (
                        <div className="text-xs text-gray-400 mt-1">
                          {selectedProof.latitude.toFixed(6)}, {selectedProof.longitude.toFixed(6)}
                        </div>
                      )}
                    </div>
                  )}
                  {selectedProof.blockchain_hash && (
                    <div className="bg-gray-50 rounded-xl p-4 col-span-2">
                      <div className="text-sm text-gray-500 mb-1">Blockchain Hash</div>
                      <code className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded">
                        {selectedProof.blockchain_hash}
                      </code>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 flex gap-3">
              <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors">
                <EyeIcon className="w-5 h-5" />
                View Full Size
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors">
                <DownloadIcon className="w-5 h-5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProofEntriesSection;
