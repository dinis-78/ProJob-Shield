import React, { useState } from 'react';
import { Job, DesignDocument, DocumentType, DOCUMENT_TYPES } from '@/types';
import { 
  FileText, 
  Upload, 
  Search, 
  Filter, 
  Grid, 
  List, 
  Eye, 
  Download, 
  Share2, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Plus,
  FolderOpen,
  Layers,
  GitBranch,
  X
} from 'lucide-react';

interface DesignStudioSectionProps {
  userId: string;
  jobs: Job[];
}

// Sample design documents
const sampleDocuments: DesignDocument[] = [
  {
    id: '1',
    job_id: 'job-1',
    user_id: 'user-1',
    title: 'Ground Floor Plan - Rev C',
    document_type: 'floor_plan',
    description: 'Complete ground floor layout with dimensions',
    file_url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800',
    file_name: 'A-101_Ground_Floor_Plan.pdf',
    file_size: 2450000,
    file_type: 'application/pdf',
    version: 3,
    revision_code: 'C',
    scale: '1/4" = 1\'-0"',
    sheet_number: 'A-101',
    status: 'approved',
    approved_by: 'John Smith',
    approved_at: '2024-12-10T14:30:00Z',
    tags: ['floor plan', 'ground floor', 'approved'],
    created_at: '2024-11-15T10:00:00Z',
    updated_at: '2024-12-10T14:30:00Z',
  },
  {
    id: '2',
    job_id: 'job-1',
    user_id: 'user-1',
    title: 'North Elevation',
    document_type: 'elevation',
    description: 'North facade elevation with material callouts',
    file_url: 'https://images.unsplash.com/photo-1486718448742-163732cd1544?w=800',
    file_name: 'A-201_North_Elevation.pdf',
    file_size: 1850000,
    file_type: 'application/pdf',
    version: 2,
    revision_code: 'B',
    scale: '1/8" = 1\'-0"',
    sheet_number: 'A-201',
    status: 'in_review',
    tags: ['elevation', 'north', 'facade'],
    created_at: '2024-11-20T09:00:00Z',
    updated_at: '2024-12-08T11:00:00Z',
  },
  {
    id: '3',
    job_id: 'job-1',
    user_id: 'user-1',
    title: 'Building Section A-A',
    document_type: 'section',
    description: 'Longitudinal section through main building',
    file_url: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=800',
    file_name: 'A-301_Section_AA.pdf',
    file_size: 3200000,
    file_type: 'application/pdf',
    version: 1,
    revision_code: 'A',
    scale: '1/4" = 1\'-0"',
    sheet_number: 'A-301',
    status: 'draft',
    tags: ['section', 'longitudinal'],
    created_at: '2024-12-01T14:00:00Z',
    updated_at: '2024-12-01T14:00:00Z',
  },
  {
    id: '4',
    job_id: 'job-1',
    user_id: 'user-1',
    title: 'Site Plan',
    document_type: 'site_plan',
    description: 'Overall site layout with landscaping',
    file_url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
    file_name: 'C-101_Site_Plan.pdf',
    file_size: 4500000,
    file_type: 'application/pdf',
    version: 4,
    revision_code: 'D',
    scale: '1" = 20\'-0"',
    sheet_number: 'C-101',
    status: 'approved',
    approved_by: 'Sarah Johnson',
    approved_at: '2024-12-05T16:00:00Z',
    tags: ['site', 'landscape', 'civil'],
    created_at: '2024-10-15T08:00:00Z',
    updated_at: '2024-12-05T16:00:00Z',
  },
  {
    id: '5',
    job_id: 'job-1',
    user_id: 'user-1',
    title: '3D Exterior Rendering',
    document_type: 'rendering',
    description: 'Photorealistic exterior view from street',
    file_url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
    file_name: 'Rendering_Exterior_01.jpg',
    file_size: 8500000,
    file_type: 'image/jpeg',
    version: 2,
    revision_code: 'B',
    status: 'approved',
    approved_by: 'Client',
    approved_at: '2024-12-12T10:00:00Z',
    tags: ['rendering', '3D', 'exterior'],
    created_at: '2024-11-25T12:00:00Z',
    updated_at: '2024-12-12T10:00:00Z',
  },
  {
    id: '6',
    job_id: 'job-2',
    user_id: 'user-1',
    title: 'Electrical Plan - Level 1',
    document_type: 'electrical',
    description: 'First floor electrical layout',
    file_url: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800',
    file_name: 'E-101_Electrical_L1.pdf',
    file_size: 2100000,
    file_type: 'application/pdf',
    version: 1,
    revision_code: 'A',
    scale: '1/4" = 1\'-0"',
    sheet_number: 'E-101',
    status: 'in_review',
    tags: ['electrical', 'MEP'],
    created_at: '2024-12-10T09:00:00Z',
    updated_at: '2024-12-10T09:00:00Z',
  },
];

const DesignStudioSection: React.FC<DesignStudioSectionProps> = ({ userId, jobs }) => {
  const [documents, setDocuments] = useState<DesignDocument[]>(sampleDocuments);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<DocumentType | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DesignDocument | null>(null);

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = selectedType === 'all' || doc.document_type === selectedType;
    const matchesStatus = selectedStatus === 'all' || doc.status === selectedStatus;
    const matchesJob = selectedJob === 'all' || doc.job_id === selectedJob;
    return matchesSearch && matchesType && matchesStatus && matchesJob;
  });

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    in_review: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    superseded: 'bg-orange-100 text-orange-700',
    archived: 'bg-slate-100 text-slate-700',
  };

  const statusIcons: Record<string, React.ReactNode> = {
    draft: <FileText className="w-4 h-4" />,
    in_review: <Clock className="w-4 h-4" />,
    approved: <CheckCircle className="w-4 h-4" />,
    superseded: <AlertCircle className="w-4 h-4" />,
    archived: <FolderOpen className="w-4 h-4" />,
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const stats = {
    total: documents.length,
    approved: documents.filter(d => d.status === 'approved').length,
    inReview: documents.filter(d => d.status === 'in_review').length,
    drafts: documents.filter(d => d.status === 'draft').length,
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Design Studio</h1>
          <p className="text-gray-600">Manage drawings, documents, and design revisions</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Upload className="w-5 h-5" />
          Upload Document
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Layers className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total Documents</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
              <p className="text-sm text-gray-500">Approved</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.inReview}</p>
              <p className="text-sm text-gray-500">In Review</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.drafts}</p>
              <p className="text-sm text-gray-500">Drafts</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as DocumentType | 'all')}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Types</option>
            {DOCUMENT_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="in_review">In Review</option>
            <option value="approved">Approved</option>
            <option value="superseded">Superseded</option>
            <option value="archived">Archived</option>
          </select>

          {/* Project Filter */}
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Projects</option>
            {jobs.map(job => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>

          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Documents Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDocuments.map((doc) => (
            <div
              key={doc.id}
              onClick={() => setSelectedDocument(doc)}
              className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
            >
              {/* Thumbnail */}
              <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                <img
                  src={doc.file_url}
                  alt={doc.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[doc.status]}`}>
                    {doc.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/70 text-white px-2 py-1 rounded text-xs">
                  <GitBranch className="w-3 h-3" />
                  Rev {doc.revision_code}
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 truncate">{doc.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{doc.sheet_number || DOCUMENT_TYPES.find(t => t.value === doc.document_type)?.label}</p>
                <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                  <span>{formatFileSize(doc.file_size)}</span>
                  <span>{new Date(doc.updated_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Document</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Sheet #</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Rev</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Updated</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDocuments.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedDocument(doc)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{doc.title}</p>
                        <p className="text-sm text-gray-500">{formatFileSize(doc.file_size)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {DOCUMENT_TYPES.find(t => t.value === doc.document_type)?.label}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{doc.sheet_number || '-'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-sm">
                      <GitBranch className="w-3 h-3" />
                      {doc.revision_code}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusColors[doc.status]}`}>
                      {statusIcons[doc.status]}
                      {doc.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(doc.updated_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" onClick={(e) => { e.stopPropagation(); }}>
                        <Eye className="w-4 h-4 text-gray-500" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" onClick={(e) => { e.stopPropagation(); }}>
                        <Download className="w-4 h-4 text-gray-500" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" onClick={(e) => { e.stopPropagation(); }}>
                        <Share2 className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredDocuments.length === 0 && (
        <div className="text-center py-12">
          <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
          <p className="text-gray-500">Try adjusting your filters or upload a new document</p>
        </div>
      )}

      {/* Document Detail Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedDocument(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedDocument.title}</h2>
                <p className="text-sm text-gray-500">{selectedDocument.sheet_number}</p>
              </div>
              <button onClick={() => setSelectedDocument(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
              {/* Preview */}
              <div className="aspect-[4/3] bg-gray-100 rounded-xl overflow-hidden">
                <img src={selectedDocument.file_url} alt={selectedDocument.title} className="w-full h-full object-cover" />
              </div>

              {/* Details */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                  <p className="text-gray-900">{selectedDocument.description || 'No description'}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Document Type</h3>
                    <p className="text-gray-900">{DOCUMENT_TYPES.find(t => t.value === selectedDocument.document_type)?.label}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedDocument.status]}`}>
                      {statusIcons[selectedDocument.status]}
                      {selectedDocument.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Revision</h3>
                    <p className="text-gray-900">Rev {selectedDocument.revision_code} (v{selectedDocument.version})</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Scale</h3>
                    <p className="text-gray-900">{selectedDocument.scale || 'N/A'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">File Size</h3>
                    <p className="text-gray-900">{formatFileSize(selectedDocument.file_size)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Last Updated</h3>
                    <p className="text-gray-900">{new Date(selectedDocument.updated_at).toLocaleDateString()}</p>
                  </div>
                </div>

                {selectedDocument.approved_by && (
                  <div className="bg-green-50 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-green-800 mb-1">Approved By</h3>
                    <p className="text-green-900">{selectedDocument.approved_by}</p>
                    <p className="text-sm text-green-700">{new Date(selectedDocument.approved_at!).toLocaleString()}</p>
                  </div>
                )}

                {selectedDocument.tags && selectedDocument.tags.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedDocument.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowUploadModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Upload Document</h2>
              <button onClick={() => setShowUploadModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-400 transition-colors cursor-pointer">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Drag and drop files here, or click to browse</p>
                <p className="text-sm text-gray-400">PDF, DWG, DXF, JPG, PNG up to 50MB</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Title</label>
                <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Enter document title" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  {DOCUMENT_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sheet Number</label>
                  <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="A-101" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Scale</label>
                  <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="1/4&quot; = 1'-0&quot;" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>{job.title}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button onClick={() => setShowUploadModal(false)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Upload Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DesignStudioSection;
