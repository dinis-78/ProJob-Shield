import React, { useState } from 'react';
import { Job } from '@/types';
import { 
  Box, 
  Layers, 
  Eye, 
  EyeOff, 
  AlertTriangle, 
  Download, 
  Upload, 
  Maximize2, 
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move,
  Grid3X3,
  Package,
  Building2,
  Ruler,
  Settings,
  Filter,
  Search,
  ChevronRight,
  ChevronDown,
  Check,
  X
} from 'lucide-react';


interface BIMViewerSectionProps {
  userId: string;
  jobs: Job[];
}

interface BIMModel {
  id: string;
  name: string;
  type: 'architectural' | 'structural' | 'mep' | 'civil';
  version: string;
  lastUpdated: string;
  size: string;
  status: 'current' | 'outdated' | 'pending';
  visible: boolean;
}

interface ClashDetection {
  id: string;
  type: 'hard' | 'soft' | 'clearance';
  severity: 'critical' | 'major' | 'minor';
  discipline1: string;
  discipline2: string;
  location: string;
  description: string;
  status: 'open' | 'resolved' | 'ignored';
  assignedTo?: string;
}

interface ModelLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  color: string;
  children?: ModelLayer[];
}

const BIMViewerSection: React.FC<BIMViewerSectionProps> = ({ userId, jobs }) => {
  const [activeTab, setActiveTab] = useState<'viewer' | 'models' | 'clashes' | 'layers'>('viewer');
  const [selectedJob, setSelectedJob] = useState<string>(jobs[0]?.id || '');
  const [viewMode, setViewMode] = useState<'3d' | 'plan' | 'section' | 'elevation'>('3d');
  const [showMeasurements, setShowMeasurements] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [expandedLayers, setExpandedLayers] = useState<string[]>(['arch-1']);

  // Sample BIM models
  const [models, setModels] = useState<BIMModel[]>([
    { id: '1', name: 'Architectural Model', type: 'architectural', version: 'v2.4', lastUpdated: '2024-01-10', size: '245 MB', status: 'current', visible: true },
    { id: '2', name: 'Structural Model', type: 'structural', version: 'v2.2', lastUpdated: '2024-01-08', size: '128 MB', status: 'current', visible: true },
    { id: '3', name: 'MEP Model', type: 'mep', version: 'v2.1', lastUpdated: '2024-01-05', size: '312 MB', status: 'outdated', visible: true },
    { id: '4', name: 'Civil Model', type: 'civil', version: 'v1.8', lastUpdated: '2024-01-03', size: '89 MB', status: 'current', visible: false },
  ]);

  // Sample clash detections
  const [clashes, setClashes] = useState<ClashDetection[]>([
    { id: '1', type: 'hard', severity: 'critical', discipline1: 'Structural', discipline2: 'MEP', location: 'Level 2, Grid B-4', description: 'Steel beam intersects with HVAC duct', status: 'open' },
    { id: '2', type: 'hard', severity: 'major', discipline1: 'MEP', discipline2: 'Architectural', location: 'Level 1, Grid C-2', description: 'Pipe penetration through load-bearing wall', status: 'open', assignedTo: 'John Smith' },
    { id: '3', type: 'soft', severity: 'minor', discipline1: 'Electrical', discipline2: 'MEP', location: 'Level 3, Grid A-1', description: 'Conduit within 2" of sprinkler pipe', status: 'resolved' },
    { id: '4', type: 'clearance', severity: 'major', discipline1: 'MEP', discipline2: 'Structural', location: 'Basement, Grid D-5', description: 'Insufficient clearance for equipment access', status: 'open' },
    { id: '5', type: 'hard', severity: 'critical', discipline1: 'Structural', discipline2: 'Architectural', location: 'Level 4, Grid B-2', description: 'Column conflicts with window opening', status: 'ignored' },
  ]);

  // Sample layers
  const layers: ModelLayer[] = [
    {
      id: 'arch-1',
      name: 'Architectural',
      visible: true,
      locked: false,
      color: '#3B82F6',
      children: [
        { id: 'arch-walls', name: 'Walls', visible: true, locked: false, color: '#60A5FA' },
        { id: 'arch-floors', name: 'Floors', visible: true, locked: false, color: '#93C5FD' },
        { id: 'arch-roofs', name: 'Roofs', visible: true, locked: false, color: '#BFDBFE' },
        { id: 'arch-doors', name: 'Doors & Windows', visible: true, locked: false, color: '#DBEAFE' },
      ]
    },
    {
      id: 'struct-1',
      name: 'Structural',
      visible: true,
      locked: false,
      color: '#EF4444',
      children: [
        { id: 'struct-columns', name: 'Columns', visible: true, locked: false, color: '#F87171' },
        { id: 'struct-beams', name: 'Beams', visible: true, locked: false, color: '#FCA5A5' },
        { id: 'struct-foundations', name: 'Foundations', visible: true, locked: true, color: '#FECACA' },
      ]
    },
    {
      id: 'mep-1',
      name: 'MEP',
      visible: true,
      locked: false,
      color: '#10B981',
      children: [
        { id: 'mep-hvac', name: 'HVAC', visible: true, locked: false, color: '#34D399' },
        { id: 'mep-plumbing', name: 'Plumbing', visible: true, locked: false, color: '#6EE7B7' },
        { id: 'mep-electrical', name: 'Electrical', visible: false, locked: false, color: '#A7F3D0' },
        { id: 'mep-fire', name: 'Fire Protection', visible: true, locked: false, color: '#D1FAE5' },
      ]
    },
  ];

  const toggleModelVisibility = (modelId: string) => {
    setModels(models.map(m => 
      m.id === modelId ? { ...m, visible: !m.visible } : m
    ));
  };

  const toggleLayerExpand = (layerId: string) => {
    setExpandedLayers(prev => 
      prev.includes(layerId) 
        ? prev.filter(id => id !== layerId)
        : [...prev, layerId]
    );
  };

  const resolveClash = (clashId: string) => {
    setClashes(clashes.map(c => 
      c.id === clashId ? { ...c, status: 'resolved' } : c
    ));
  };

  const getClashStats = () => {
    const open = clashes.filter(c => c.status === 'open').length;
    const critical = clashes.filter(c => c.severity === 'critical' && c.status === 'open').length;
    const resolved = clashes.filter(c => c.status === 'resolved').length;
    return { open, critical, resolved, total: clashes.length };
  };

  const clashStats = getClashStats();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'major': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'minor': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      case 'ignored': return 'bg-gray-100 text-gray-500';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getModelTypeIcon = (type: string) => {
    switch (type) {
      case 'architectural': return <Building2 className="w-5 h-5 text-blue-500" />;
      case 'structural': return <Grid3X3 className="w-5 h-5 text-red-500" />;
      case 'mep': return <Box className="w-5 h-5 text-green-500" />;
      case 'civil': return <Layers className="w-5 h-5 text-amber-500" />;
      default: return <Package className="w-5 h-5 text-gray-500" />;
    }
  };


  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">BIM Viewer</h1>
          <p className="text-gray-600">3D model visualization, coordination, and clash detection</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {jobs.map(job => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Upload className="w-4 h-4" />
            Upload Model
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Models</p>
              <p className="text-xl font-bold text-gray-900">{models.filter(m => m.visible).length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Critical Clashes</p>
              <p className="text-xl font-bold text-red-600">{clashStats.critical}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Open Clashes</p>
              <p className="text-xl font-bold text-orange-600">{clashStats.open}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Check className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Resolved</p>
              <p className="text-xl font-bold text-green-600">{clashStats.resolved}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { id: 'viewer', label: '3D Viewer', icon: Package },
          { id: 'models', label: 'Models', icon: Layers },
          { id: 'clashes', label: 'Clash Detection', icon: AlertTriangle },
          { id: 'layers', label: 'Layers', icon: Grid3X3 },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'viewer' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 3D Viewer */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                {[
                  { id: '3d', label: '3D', icon: Package },
                  { id: 'plan', label: 'Plan', icon: Grid3X3 },
                  { id: 'section', label: 'Section', icon: Layers },
                  { id: 'elevation', label: 'Elevation', icon: Building2 },
                ].map(mode => (
                  <button
                    key={mode.id}
                    onClick={() => setViewMode(mode.id as any)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      viewMode === mode.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <mode.icon className="w-4 h-4" />
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowMeasurements(!showMeasurements)}
                  className={`p-2 rounded-lg transition-colors ${showMeasurements ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                  title="Measurements"
                >
                  <Ruler className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setShowGrid(!showGrid)}
                  className={`p-2 rounded-lg transition-colors ${showGrid ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                  title="Grid"
                >
                  <Grid3X3 className="w-5 h-5" />
                </button>
                <div className="w-px h-6 bg-gray-200" />
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Zoom In">
                  <ZoomIn className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Zoom Out">
                  <ZoomOut className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Pan">
                  <Move className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Reset View">
                  <RotateCcw className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Fullscreen">
                  <Maximize2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 3D Canvas Placeholder */}
            <div className="h-[500px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative">
              {/* Grid overlay */}
              {showGrid && (
                <div className="absolute inset-0 opacity-20">
                  <svg width="100%" height="100%">
                    <defs>
                      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#fff" strokeWidth="0.5"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                  </svg>
                </div>
              )}

              {/* 3D Building Visualization Placeholder */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Isometric building representation */}
                  <div className="relative transform -rotate-12">
                    <div className="w-64 h-48 bg-blue-500/30 border-2 border-blue-400 transform skew-y-6" />
                    <div className="absolute -top-16 left-0 w-64 h-16 bg-blue-600/40 border-2 border-blue-400 transform -skew-x-12" />
                    <div className="absolute top-0 -right-16 w-16 h-48 bg-blue-700/30 border-2 border-blue-400 transform skew-y-6" />
                    
                    {/* MEP overlay */}
                    <div className="absolute top-8 left-8 w-48 h-2 bg-green-500/60 rounded" />
                    <div className="absolute top-16 left-8 w-48 h-2 bg-green-500/60 rounded" />
                    <div className="absolute top-24 left-8 w-48 h-2 bg-green-500/60 rounded" />
                    
                    {/* Structural overlay */}
                    <div className="absolute top-0 left-16 w-2 h-48 bg-red-500/60 rounded" />
                    <div className="absolute top-0 left-32 w-2 h-48 bg-red-500/60 rounded" />
                    <div className="absolute top-0 left-48 w-2 h-48 bg-red-500/60 rounded" />
                    
                    {/* Clash indicator */}
                    <div className="absolute top-12 left-30 w-6 h-6 bg-red-500 rounded-full animate-pulse flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>
              </div>

              {/* View info */}
              <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm">
                <span className="text-gray-400">View:</span> {viewMode.toUpperCase()} | 
                <span className="text-gray-400 ml-2">Scale:</span> 1:100
              </div>

              {/* Legend */}
              <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-2">Disciplines</div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-white">
                    <div className="w-3 h-3 bg-blue-500 rounded" />
                    <span>Architectural</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white">
                    <div className="w-3 h-3 bg-red-500 rounded" />
                    <span>Structural</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white">
                    <div className="w-3 h-3 bg-green-500 rounded" />
                    <span>MEP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-4">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <Search className="w-4 h-4 text-gray-400" />
                  Search Elements
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <Filter className="w-4 h-4 text-gray-400" />
                  Filter by Discipline
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <Download className="w-4 h-4 text-gray-400" />
                  Export View
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <Settings className="w-4 h-4 text-gray-400" />
                  View Settings
                </button>
              </div>
            </div>

            {/* Active Clashes */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Active Clashes</h3>
              <div className="space-y-2">
                {clashes.filter(c => c.status === 'open').slice(0, 3).map(clash => (
                  <div 
                    key={clash.id}
                    className={`p-2 rounded-lg border ${getSeverityColor(clash.severity)} cursor-pointer hover:opacity-80 transition-opacity`}
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-xs font-medium truncate">{clash.location}</span>
                    </div>
                    <p className="text-xs mt-1 truncate">{clash.description}</p>
                  </div>
                ))}
                <button 
                  onClick={() => setActiveTab('clashes')}
                  className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium py-2"
                >
                  View All Clashes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'models' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Federated Models</h3>
              <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                <Upload className="w-4 h-4" />
                Upload New
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {models.map(model => (
              <div key={model.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      {getModelTypeIcon(model.type)}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{model.name}</h4>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span>{model.version}</span>
                        <span>{model.size}</span>
                        <span>Updated {model.lastUpdated}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      model.status === 'current' ? 'bg-green-100 text-green-700' :
                      model.status === 'outdated' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {model.status}
                    </span>
                    <button
                      onClick={() => toggleModelVisibility(model.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        model.visible ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {model.visible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'clashes' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Clash Detection Results</h3>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                  <Filter className="w-4 h-4" />
                  Filter
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                  <RotateCcw className="w-4 h-4" />
                  Run Detection
                </button>
              </div>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {clashes.map(clash => (
              <div key={clash.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      clash.severity === 'critical' ? 'bg-red-100' :
                      clash.severity === 'major' ? 'bg-orange-100' :
                      'bg-yellow-100'
                    }`}>
                      <AlertTriangle className={`w-5 h-5 ${
                        clash.severity === 'critical' ? 'text-red-600' :
                        clash.severity === 'major' ? 'text-orange-600' :
                        'text-yellow-600'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900">{clash.description}</h4>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getSeverityColor(clash.severity)}`}>
                          {clash.severity}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span>{clash.discipline1} vs {clash.discipline2}</span>
                        <span>{clash.location}</span>
                        <span className="capitalize">{clash.type} clash</span>
                      </div>
                      {clash.assignedTo && (
                        <p className="text-sm text-gray-500 mt-1">Assigned to: {clash.assignedTo}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(clash.status)}`}>
                      {clash.status}
                    </span>
                    {clash.status === 'open' && (
                      <button
                        onClick={() => resolveClash(clash.id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Mark as Resolved"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'layers' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Model Layers</h3>
          </div>
          <div className="p-4">
            <div className="space-y-1">
              {layers.map(layer => (
                <div key={layer.id}>
                  <div 
                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                    onClick={() => toggleLayerExpand(layer.id)}
                  >
                    <div className="flex items-center gap-3">
                      {layer.children ? (
                        expandedLayers.includes(layer.id) ? (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        )
                      ) : (
                        <div className="w-4" />
                      )}
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: layer.color }} />
                      <span className="font-medium text-gray-900">{layer.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className={`p-1 rounded ${layer.visible ? 'text-blue-600' : 'text-gray-300'}`}>
                        {layer.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  {layer.children && expandedLayers.includes(layer.id) && (
                    <div className="ml-8 space-y-1">
                      {layer.children.map(child => (
                        <div 
                          key={child.id}
                          className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-4" />
                            <div className="w-3 h-3 rounded" style={{ backgroundColor: child.color }} />
                            <span className="text-sm text-gray-700">{child.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button className={`p-1 rounded ${child.visible ? 'text-blue-600' : 'text-gray-300'}`}>
                              {child.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BIMViewerSection;
