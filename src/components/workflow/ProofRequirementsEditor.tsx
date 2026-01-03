import React, { useState, useEffect } from 'react';
import { ProofRequirement, ProofRequirementType, ChecklistItem, PROOF_REQUIREMENT_TYPES } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  XIcon,
  PlusIcon,
  TrashIcon,
  CameraIcon,
  VideoIcon,
  DocumentIcon,
  CheckCircleIcon,
  LocationIcon,
  ClockIcon,
  AlertIcon,
  GripVerticalIcon,
} from '@/components/icons/Icons';

interface ProofRequirementsEditorProps {
  jobId: string;
  requirements: ProofRequirement[];
  onRequirementsUpdated: (requirements: ProofRequirement[]) => void;
  readOnly?: boolean;
}

const ProofRequirementsEditor: React.FC<ProofRequirementsEditorProps> = ({
  jobId,
  requirements,
  onRequirementsUpdated,
  readOnly = false,
}) => {
  const [localRequirements, setLocalRequirements] = useState<ProofRequirement[]>(requirements);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRequirement, setEditingRequirement] = useState<ProofRequirement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLocalRequirements(requirements);
  }, [requirements]);

  const getRequirementIcon = (type: ProofRequirementType) => {
    switch (type) {
      case 'photo':
        return <CameraIcon className="w-5 h-5" />;
      case 'video':
        return <VideoIcon className="w-5 h-5" />;
      case 'document':
        return <DocumentIcon className="w-5 h-5" />;
      case 'signature':
        return <DocumentIcon className="w-5 h-5" />;
      case 'checklist':
        return <CheckCircleIcon className="w-5 h-5" />;
      case 'gps_location':
        return <LocationIcon className="w-5 h-5" />;
      default:
        return <DocumentIcon className="w-5 h-5" />;
    }
  };

  const handleAddRequirement = async (requirement: Partial<ProofRequirement>) => {
    setLoading(true);
    setError(null);
    try {
      const newRequirement = {
        job_id: jobId,
        requirement_type: requirement.requirement_type,
        title: requirement.title,
        description: requirement.description || null,
        min_count: requirement.min_count || 1,
        is_required: requirement.is_required ?? true,
        require_gps: requirement.require_gps ?? false,
        require_timestamp: requirement.require_timestamp ?? true,
        checklist_items: requirement.checklist_items || [],
        is_satisfied: false,
        display_order: localRequirements.length,
      };

      const { data, error } = await supabase
        .from('proof_requirements')
        .insert(newRequirement)
        .select()
        .single();

      if (error) throw error;

      const updatedRequirements = [...localRequirements, data];
      setLocalRequirements(updatedRequirements);
      onRequirementsUpdated(updatedRequirements);
      setShowAddModal(false);
    } catch (err: any) {
      setError(err.message || 'Failed to add requirement');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRequirement = async (requirement: ProofRequirement) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('proof_requirements')
        .update({
          title: requirement.title,
          description: requirement.description,
          min_count: requirement.min_count,
          is_required: requirement.is_required,
          require_gps: requirement.require_gps,
          require_timestamp: requirement.require_timestamp,
          checklist_items: requirement.checklist_items,
        })
        .eq('id', requirement.id)
        .select()
        .single();

      if (error) throw error;

      const updatedRequirements = localRequirements.map(r => 
        r.id === requirement.id ? data : r
      );
      setLocalRequirements(updatedRequirements);
      onRequirementsUpdated(updatedRequirements);
      setEditingRequirement(null);
    } catch (err: any) {
      setError(err.message || 'Failed to update requirement');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRequirement = async (requirementId: string) => {
    if (!confirm('Are you sure you want to delete this requirement?')) return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('proof_requirements')
        .delete()
        .eq('id', requirementId);

      if (error) throw error;

      const updatedRequirements = localRequirements.filter(r => r.id !== requirementId);
      setLocalRequirements(updatedRequirements);
      onRequirementsUpdated(updatedRequirements);
    } catch (err: any) {
      setError(err.message || 'Failed to delete requirement');
    } finally {
      setLoading(false);
    }
  };

  const satisfiedCount = localRequirements.filter(r => r.is_satisfied).length;
  const totalRequired = localRequirements.filter(r => r.is_required).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Proof Requirements</h3>
          <p className="text-sm text-gray-500">
            {satisfiedCount} of {totalRequired} required items complete
          </p>
        </div>
        {!readOnly && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Add Requirement
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="bg-gray-100 rounded-full h-3 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-500"
          style={{ width: `${totalRequired > 0 ? (satisfiedCount / totalRequired) * 100 : 0}%` }}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
          <AlertIcon className="w-5 h-5 text-red-600" />
          <span className="text-red-700">{error}</span>
          <button onClick={() => setError(null)} className="ml-auto text-red-600 hover:text-red-800">
            <XIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Requirements List */}
      {localRequirements.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
          <DocumentIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 mb-2">No Requirements Defined</h4>
          <p className="text-gray-500 mb-4">
            Add proof requirements to ensure job completion is properly documented.
          </p>
          {!readOnly && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
            >
              Add First Requirement
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {localRequirements.map((requirement, index) => (
            <div
              key={requirement.id}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                requirement.is_satisfied
                  ? 'bg-green-50 border-green-200'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Drag Handle */}
              {!readOnly && (
                <div className="cursor-grab text-gray-400 hover:text-gray-600">
                  <GripVerticalIcon className="w-5 h-5" />
                </div>
              )}

              {/* Icon */}
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                requirement.is_satisfied ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
              }`}>
                {getRequirementIcon(requirement.requirement_type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{requirement.title}</h4>
                    {requirement.description && (
                      <p className="text-sm text-gray-500 mt-1">{requirement.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full capitalize">
                        {requirement.requirement_type}
                      </span>
                      <span className="text-gray-500">
                        Min: {requirement.min_count}
                      </span>
                      {requirement.require_gps && (
                        <span className="flex items-center gap-1 text-blue-600">
                          <LocationIcon className="w-3 h-3" />
                          GPS Required
                        </span>
                      )}
                      {requirement.require_timestamp && (
                        <span className="flex items-center gap-1 text-gray-500">
                          <ClockIcon className="w-3 h-3" />
                          Timestamp
                        </span>
                      )}
                      {requirement.is_required && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full font-medium">
                          Required
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    {requirement.is_satisfied ? (
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full flex items-center gap-1">
                        <CheckCircleIcon className="w-4 h-4" />
                        Complete
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm font-medium rounded-full">
                        Pending
                      </span>
                    )}
                  </div>
                </div>

                {/* Checklist Items */}
                {requirement.requirement_type === 'checklist' && requirement.checklist_items && (
                  <div className="mt-3 space-y-2">
                    {requirement.checklist_items.map((item: ChecklistItem, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          disabled={readOnly}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          onChange={() => {/* TODO: Update checklist item */}}
                        />
                        <span className={item.completed ? 'line-through text-gray-400' : 'text-gray-700'}>
                          {item.item}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              {!readOnly && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingRequirement(requirement)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <DocumentIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteRequirement(requirement.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || editingRequirement) && (
        <RequirementModal
          requirement={editingRequirement}
          onSave={(req) => editingRequirement ? handleUpdateRequirement(req as ProofRequirement) : handleAddRequirement(req)}
          onClose={() => {
            setShowAddModal(false);
            setEditingRequirement(null);
          }}
          loading={loading}
        />
      )}
    </div>
  );
};

// Requirement Modal Component
interface RequirementModalProps {
  requirement: ProofRequirement | null;
  onSave: (requirement: Partial<ProofRequirement>) => void;
  onClose: () => void;
  loading: boolean;
}

const RequirementModal: React.FC<RequirementModalProps> = ({
  requirement,
  onSave,
  onClose,
  loading,
}) => {
  const [formData, setFormData] = useState({
    requirement_type: requirement?.requirement_type || 'photo' as ProofRequirementType,
    title: requirement?.title || '',
    description: requirement?.description || '',
    min_count: requirement?.min_count || 1,
    is_required: requirement?.is_required ?? true,
    require_gps: requirement?.require_gps ?? false,
    require_timestamp: requirement?.require_timestamp ?? true,
    checklist_items: requirement?.checklist_items || [],
  });
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requirement) {
      onSave({ ...requirement, ...formData });
    } else {
      onSave(formData);
    }
  };

  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setFormData({
        ...formData,
        checklist_items: [
          ...formData.checklist_items,
          { id: Date.now().toString(), item: newChecklistItem.trim(), completed: false },
        ],
      });
      setNewChecklistItem('');
    }
  };

  const removeChecklistItem = (index: number) => {
    setFormData({
      ...formData,
      checklist_items: formData.checklist_items.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">
            {requirement ? 'Edit Requirement' : 'Add Requirement'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <XIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[60vh]">
          {/* Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Requirement Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PROOF_REQUIREMENT_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, requirement_type: type.value })}
                  className={`p-3 rounded-lg border text-center transition-colors ${
                    formData.requirement_type === type.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-xl">{type.icon}</span>
                  <span className="block text-xs mt-1">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Before Photos"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 resize-none"
              rows={2}
              placeholder="Additional instructions..."
            />
          </div>

          {/* Min Count */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Count
            </label>
            <input
              type="number"
              value={formData.min_count}
              onChange={(e) => setFormData({ ...formData, min_count: parseInt(e.target.value) || 1 })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
              min={1}
            />
          </div>

          {/* Checklist Items */}
          {formData.requirement_type === 'checklist' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Checklist Items
              </label>
              <div className="space-y-2 mb-3">
                {formData.checklist_items.map((item: ChecklistItem, index: number) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="flex-1 px-3 py-2 bg-gray-50 rounded-lg text-sm">
                      {item.item}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeChecklistItem(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <XIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newChecklistItem}
                  onChange={(e) => setNewChecklistItem(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Add checklist item..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())}
                />
                <button
                  type="button"
                  onClick={addChecklistItem}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {/* Options */}
          <div className="space-y-3">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.is_required}
                onChange={(e) => setFormData({ ...formData, is_required: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Required for job completion</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.require_gps}
                onChange={(e) => setFormData({ ...formData, require_gps: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Require GPS location</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.require_timestamp}
                onChange={(e) => setFormData({ ...formData, require_timestamp: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Require timestamp</span>
            </label>
          </div>
        </form>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-200 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !formData.title}
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : requirement ? 'Update' : 'Add Requirement'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProofRequirementsEditor;
