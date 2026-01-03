import React, { useState, useMemo } from 'react';
import { Material, MaterialCategory, Job, ProjectMaterial, MATERIAL_CATEGORIES } from '@/types';
import { sampleMaterials, categoryIcons } from '@/data/materialsData';
import { 
  Search, 
  Filter, 
  Plus, 
  Share2, 
  ExternalLink, 
  ChevronDown, 
  X, 
  Package,
  Leaf,
  FileText,
  Star,
  ShoppingCart,
  Grid3X3,
  List,
  ArrowUpDown,
  Check,
  Copy,
  MessageSquare
} from 'lucide-react';

interface MaterialsSectionProps {
  userId: string;
  jobs: Job[];
}

const MaterialsSection: React.FC<MaterialsSectionProps> = ({ userId, jobs }) => {
  const [materials, setMaterials] = useState<Material[]>(sampleMaterials);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'brand'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAddToProjectModal, setShowAddToProjectModal] = useState(false);
  const [materialToShare, setMaterialToShare] = useState<Material | null>(null);
  const [materialToAdd, setMaterialToAdd] = useState<Material | null>(null);

  // Filter and sort materials
  const filteredMaterials = useMemo(() => {
    let result = [...materials];

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        m =>
          m.name.toLowerCase().includes(query) ||
          m.brand.toLowerCase().includes(query) ||
          m.description?.toLowerCase().includes(query) ||
          m.supplier?.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter(m => m.category === selectedCategory);
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'price':
          comparison = a.unit_price - b.unit_price;
          break;
        case 'brand':
          comparison = a.brand.localeCompare(b.brand);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [materials, searchQuery, selectedCategory, sortBy, sortOrder]);

  const getCategoryLabel = (category: MaterialCategory) => {
    return MATERIAL_CATEGORIES.find(c => c.value === category)?.label || category;
  };

  const handleShare = (material: Material) => {
    setMaterialToShare(material);
    setShowShareModal(true);
  };

  const handleAddToProject = (material: Material) => {
    setMaterialToAdd(material);
    setShowAddToProjectModal(true);
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Materials Library</h1>
          <p className="text-gray-600">Browse, track, and share construction materials across your projects</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Material
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search materials by name, brand, or supplier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as MaterialCategory | 'all')}
              className="appearance-none pl-4 pr-10 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white min-w-[180px]"
            >
              <option value="all">All Categories</option>
              {MATERIAL_CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [by, order] = e.target.value.split('-');
                setSortBy(by as 'name' | 'price' | 'brand');
                setSortOrder(order as 'asc' | 'desc');
              }}
              className="appearance-none pl-4 pr-10 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white min-w-[160px]"
            >
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="price-asc">Price (Low-High)</option>
              <option value="price-desc">Price (High-Low)</option>
              <option value="brand-asc">Brand (A-Z)</option>
              <option value="brand-desc">Brand (Z-A)</option>
            </select>
            <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          {/* View Toggle */}
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2.5 ${viewMode === 'grid' ? 'bg-emerald-50 text-emerald-600' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2.5 ${viewMode === 'list' ? 'bg-emerald-50 text-emerald-600' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {MATERIAL_CATEGORIES.slice(0, 8).map(cat => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === cat.value
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-gray-600">
          Showing <span className="font-semibold">{filteredMaterials.length}</span> materials
        </p>
      </div>

      {/* Materials Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMaterials.map(material => (
            <MaterialCard
              key={material.id}
              material={material}
              onView={() => setSelectedMaterial(material)}
              onShare={() => handleShare(material)}
              onAddToProject={() => handleAddToProject(material)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMaterials.map(material => (
            <MaterialListItem
              key={material.id}
              material={material}
              onView={() => setSelectedMaterial(material)}
              onShare={() => handleShare(material)}
              onAddToProject={() => handleAddToProject(material)}
            />
          ))}
        </div>
      )}

      {filteredMaterials.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No materials found</h3>
          <p className="text-gray-500">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Material Detail Modal */}
      {selectedMaterial && (
        <MaterialDetailModal
          material={selectedMaterial}
          onClose={() => setSelectedMaterial(null)}
          onShare={() => handleShare(selectedMaterial)}
          onAddToProject={() => handleAddToProject(selectedMaterial)}
        />
      )}

      {/* Share Modal */}
      {showShareModal && materialToShare && (
        <ShareMaterialModal
          material={materialToShare}
          onClose={() => {
            setShowShareModal(false);
            setMaterialToShare(null);
          }}
        />
      )}

      {/* Add to Project Modal */}
      {showAddToProjectModal && materialToAdd && (
        <AddToProjectModal
          material={materialToAdd}
          jobs={jobs}
          onClose={() => {
            setShowAddToProjectModal(false);
            setMaterialToAdd(null);
          }}
        />
      )}

      {/* Add Material Modal */}
      {showAddModal && (
        <AddMaterialModal
          onClose={() => setShowAddModal(false)}
          onAdd={(material) => {
            setMaterials([material, ...materials]);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
};

// Material Card Component
const MaterialCard: React.FC<{
  material: Material;
  onView: () => void;
  onShare: () => void;
  onAddToProject: () => void;
}> = ({ material, onView, onShare, onAddToProject }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow group">
      {/* Image */}
      <div className="relative aspect-square bg-gray-100 overflow-hidden">
        {material.image_url ? (
          <img
            src={material.image_url}
            alt={material.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-gray-300" />
          </div>
        )}
        {material.is_sustainable && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-green-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
            <Leaf className="w-3 h-3" />
            Eco-Friendly
          </div>
        )}
        <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare();
            }}
            className="p-2 bg-white rounded-full shadow-md hover:bg-gray-50"
          >
            <Share2 className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
            {MATERIAL_CATEGORIES.find(c => c.value === material.category)?.label || material.category}
          </span>
          <span className="text-lg font-bold text-gray-900">
            ${material.unit_price.toFixed(2)}
            <span className="text-xs font-normal text-gray-500">/{material.unit}</span>
          </span>
        </div>

        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{material.name}</h3>
        <p className="text-sm text-gray-500 mb-3">{material.brand}</p>

        <div className="flex gap-2">
          <button
            onClick={onView}
            className="flex-1 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            View Details
          </button>
          <button
            onClick={onAddToProject}
            className="flex-1 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

// Material List Item Component
const MaterialListItem: React.FC<{
  material: Material;
  onView: () => void;
  onShare: () => void;
  onAddToProject: () => void;
}> = ({ material, onView, onShare, onAddToProject }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        {/* Image */}
        <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
          {material.image_url ? (
            <img
              src={material.image_url}
              alt={material.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-8 h-8 text-gray-300" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                  {MATERIAL_CATEGORIES.find(c => c.value === material.category)?.label || material.category}
                </span>
                {material.is_sustainable && (
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded flex items-center gap-1">
                    <Leaf className="w-3 h-3" />
                    Eco
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-gray-900">{material.name}</h3>
              <p className="text-sm text-gray-500">{material.brand} • {material.supplier}</p>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-gray-900">
                ${material.unit_price.toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">per {material.unit}</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onShare}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <button
            onClick={onView}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Details
          </button>
          <button
            onClick={onAddToProject}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add to Project
          </button>
        </div>
      </div>
    </div>
  );
};

// Material Detail Modal
const MaterialDetailModal: React.FC<{
  material: Material;
  onClose: () => void;
  onShare: () => void;
  onAddToProject: () => void;
}> = ({ material, onClose, onShare, onAddToProject }) => {
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/materials/${material.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col lg:flex-row h-full">
          {/* Image */}
          <div className="lg:w-1/2 bg-gray-100">
            {material.image_url ? (
              <img
                src={material.image_url}
                alt={material.name}
                className="w-full h-64 lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-64 lg:h-full flex items-center justify-center">
                <Package className="w-24 h-24 text-gray-300" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="lg:w-1/2 p-6 overflow-y-auto max-h-[60vh] lg:max-h-[90vh]">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                  {MATERIAL_CATEGORIES.find(c => c.value === material.category)?.label || material.category}
                </span>
                {material.is_sustainable && (
                  <span className="ml-2 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded inline-flex items-center gap-1">
                    <Leaf className="w-3 h-3" />
                    Sustainable
                  </span>
                )}
              </div>
              <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <h2 className="text-xl font-bold text-gray-900 mb-2">{material.name}</h2>
            <p className="text-gray-600 mb-4">{material.brand}</p>

            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-3xl font-bold text-emerald-600">${material.unit_price.toFixed(2)}</span>
              <span className="text-gray-500">per {material.unit}</span>
            </div>

            {material.description && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 text-sm">{material.description}</p>
              </div>
            )}

            {material.specifications && Object.keys(material.specifications).length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Specifications</h3>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                  {Object.entries(material.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-gray-500">{key}</span>
                      <span className="font-medium text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {material.supplier && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Supplier</h3>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">{material.supplier}</span>
                  {material.supplier_url && (
                    <a
                      href={material.supplier_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-sm"
                    >
                      Visit Website <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {material.warranty_info && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Warranty</h3>
                <p className="text-gray-600 text-sm">{material.warranty_info}</p>
              </div>
            )}

            {material.data_sheet_url && (
              <a
                href={material.data_sheet_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 mb-6"
              >
                <FileText className="w-5 h-5" />
                <span>View Data Sheet</span>
              </a>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-gray-100">
              <button
                onClick={copyLink}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <button
                onClick={onShare}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <button
                onClick={onAddToProject}
                className="flex-1 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add to Project
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Share Material Modal
const ShareMaterialModal: React.FC<{
  material: Material;
  onClose: () => void;
}> = ({ material, onClose }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [permission, setPermission] = useState<'view' | 'edit'>('view');
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);

  const shareLink = `${window.location.origin}/materials/${material.id}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!email) return;
    setSending(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSending(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Share Material</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-6">
          {material.image_url ? (
            <img src={material.image_url} alt={material.name} className="w-12 h-12 rounded-lg object-cover" />
          ) : (
            <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-gray-400" />
            </div>
          )}
          <div>
            <h3 className="font-medium text-gray-900">{material.name}</h3>
            <p className="text-sm text-gray-500">{material.brand}</p>
          </div>
        </div>

        {/* Copy Link */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Share Link</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={shareLink}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-600"
            />
            <button
              onClick={copyLink}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">Share via Email</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@example.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Permission</label>
              <select
                value={permission}
                onChange={(e) => setPermission(e.target.value as 'view' | 'edit')}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="view">Can View</option>
                <option value="edit">Can Edit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message (optional)</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a personal message..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <button
              onClick={handleShare}
              disabled={!email || sending}
              className="w-full py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Send Invitation
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add to Project Modal
const AddToProjectModal: React.FC<{
  material: Material;
  jobs: Job[];
  onClose: () => void;
}> = ({ material, jobs, onClose }) => {
  const [selectedJob, setSelectedJob] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState('');
  const [adding, setAdding] = useState(false);

  const activeJobs = jobs.filter(j => j.status === 'active');

  const handleAdd = async () => {
    if (!selectedJob) return;
    setAdding(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setAdding(false);
    onClose();
  };

  const totalCost = material.unit_price * quantity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Add to Project</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-6">
          {material.image_url ? (
            <img src={material.image_url} alt={material.name} className="w-12 h-12 rounded-lg object-cover" />
          ) : (
            <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-gray-400" />
            </div>
          )}
          <div className="flex-1">
            <h3 className="font-medium text-gray-900">{material.name}</h3>
            <p className="text-sm text-gray-500">${material.unit_price.toFixed(2)} per {material.unit}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Project</label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="">Choose a project...</option>
              {activeJobs.map(job => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                -
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                min={1}
                className="w-20 text-center px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                +
              </button>
              <span className="text-gray-500">{material.unit}s</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location in Project (optional)</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Kitchen, Master Bathroom"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this material..."
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          {/* Total */}
          <div className="bg-emerald-50 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Estimated Total</span>
              <span className="text-2xl font-bold text-emerald-600">${totalCost.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={!selectedJob || adding}
            className="w-full py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {adding ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Add to Project
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Add Material Modal
const AddMaterialModal: React.FC<{
  onClose: () => void;
  onAdd: (material: Material) => void;
}> = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'lumber' as MaterialCategory,
    description: '',
    unit: 'piece',
    unit_price: 0,
    supplier: '',
    sku: '',
    is_sustainable: false,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const newMaterial: Material = {
      id: `mat-${Date.now()}`,
      ...formData,
      currency: 'USD',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onAdd(newMaterial);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Add New Material</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Material Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., 2x4x8 Premium Lumber"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand *</label>
              <input
                type="text"
                required
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g., Georgia-Pacific"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as MaterialCategory })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                {MATERIAL_CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  required
                  min={0}
                  step={0.01}
                  value={formData.unit_price}
                  onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                  className="w-full pl-7 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit *</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="piece">Piece</option>
                <option value="sheet">Sheet</option>
                <option value="roll">Roll</option>
                <option value="bag">Bag</option>
                <option value="box">Box</option>
                <option value="gallon">Gallon</option>
                <option value="bundle">Bundle</option>
                <option value="case">Case</option>
                <option value="each">Each</option>
                <option value="sqft">Sq Ft</option>
                <option value="lnft">Linear Ft</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="e.g., Home Depot"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="e.g., GP-2X4X8-KD"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the material..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <div className="col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_sustainable}
                  onChange={(e) => setFormData({ ...formData, is_sustainable: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">This is an eco-friendly/sustainable material</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-gray-700 bg-gray-100 font-semibold rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !formData.name || !formData.brand}
              className="flex-1 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Material
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MaterialsSection;
