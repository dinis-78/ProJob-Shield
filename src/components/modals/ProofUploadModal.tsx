import React, { useState, useRef } from 'react';
import { XIcon, CameraIcon, CloudUploadIcon, PhotoIcon, VideoIcon, DocumentIcon, LocationIcon, CheckCircleIcon, WifiOffIcon } from '@/components/icons/Icons';
import { supabase } from '@/lib/supabase';
import { uploadProofFile } from '@/lib/storage';
import { Job, ProofEntry } from '@/types';
import { useOffline } from '@/hooks/useOffline';

interface ProofUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job;
  userId: string;
  onProofAdded: (proof: ProofEntry) => void;
}

const ProofUploadModal: React.FC<ProofUploadModalProps> = ({ isOpen, onClose, job, userId, onProofAdded }) => {
  const [entryType, setEntryType] = useState<'photo' | 'video' | 'document' | 'note'>('photo');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { isOnline, addToQueue } = useOffline();

  if (!isOpen) return null;

  const entryTypes = [
    { value: 'photo', label: 'Photo', icon: PhotoIcon },
    { value: 'video', label: 'Video', icon: VideoIcon },
    { value: 'document', label: 'Document', icon: DocumentIcon },
    { value: 'note', label: 'Note', icon: DocumentIcon },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target?.result as string);
        reader.readAsDataURL(selectedFile);
      } else {
        setPreview(null);
      }
    }
  };

  const getLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setGettingLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setGettingLocation(false);
          alert('Unable to get location. Please enable location services.');
        }
      );
    } else {
      setGettingLocation(false);
      alert('Geolocation is not supported by your browser.');
    }
  };

  // Convert file to base64 for offline storage
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (!title) {
      alert('Please enter a title for this proof entry.');
      return;
    }

    setLoading(true);

    const proofData = {
      job_id: job.id,
      user_id: userId,
      entry_type: entryType,
      title,
      description: description || null,
      gps_latitude: gpsLocation?.lat || null,
      gps_longitude: gpsLocation?.lng || null,
      timestamp: new Date().toISOString(),
    };

    // If offline, queue the upload
    if (!isOnline) {
      try {
        let fileData = undefined;
        if (file) {
          const base64 = await fileToBase64(file);
          fileData = {
            name: file.name,
            type: file.type,
            base64
          };
        }

        await addToQueue({
          type: 'proof_upload',
          data: proofData,
          timestamp: Date.now(),
          url: `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/proof_entries`,
          status: 'pending',
          fileData
        });

        // Create a temporary local proof entry
        const tempProof: ProofEntry = {
          id: `offline-${Date.now()}`,
          ...proofData,
          file_url: preview || undefined,
          file_name: file?.name,
          file_size: file?.size,
          created_at: new Date().toISOString(),
        };

        onProofAdded(tempProof);
        onClose();
        
        // Reset form
        setTitle('');
        setDescription('');
        setFile(null);
        setPreview(null);
        setGpsLocation(null);
        
      } catch (err) {
        console.error('Error queuing proof:', err);
        alert('Failed to save proof offline. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Online upload - use secure storage utility
    try {
      let fileUrl = null;
      let fileName = null;
      let fileSize = null;

      // Upload file if present using secure storage
      if (file) {
        const uploadResult = await uploadProofFile(userId, job.id, file);
        
        if (uploadResult.error) {
          throw new Error(uploadResult.error);
        }

        // Store the path, not the signed URL (signed URLs expire)
        // The path will be used to generate new signed URLs when viewing
        fileUrl = uploadResult.path;
        fileName = file.name;
        fileSize = file.size;
      }

      // Create proof entry
      const { data, error } = await supabase
        .from('proof_entries')
        .insert({
          ...proofData,
          file_url: fileUrl,
          file_name: fileName,
          file_size: fileSize,
        })
        .select()
        .single();

      if (error) throw error;

      onProofAdded(data);
      onClose();
      
      // Reset form
      setTitle('');
      setDescription('');
      setFile(null);
      setPreview(null);
      setGpsLocation(null);
      
    } catch (err) {
      console.error('Error adding proof:', err);
      alert('Failed to add proof entry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <CameraIcon className="w-8 h-8" />
            <span className="text-xl font-bold">Add Proof Entry</span>
            {!isOnline && (
              <span className="ml-2 px-2 py-1 bg-amber-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
                <WifiOffIcon className="w-3 h-3" />
                Offline
              </span>
            )}
          </div>
          <p className="text-green-100">
            {job.title}
          </p>
        </div>

        {/* Offline Banner */}
        {!isOnline && (
          <div className="bg-amber-50 border-b border-amber-200 px-8 py-3">
            <div className="flex items-center gap-2 text-amber-800">
              <WifiOffIcon className="w-5 h-5" />
              <p className="text-sm">
                <strong>You're offline.</strong> This proof will be saved locally and uploaded when you're back online.
              </p>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[60vh]">
          {/* Entry Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Entry Type</label>
            <div className="grid grid-cols-4 gap-2">
              {entryTypes.map((type) => {
                const IconComponent = type.icon;
                return (
                  <button
                    key={type.value}
                    onClick={() => setEntryType(type.value as any)}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      entryType === type.value
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <IconComponent className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-xs font-medium">{type.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Before photo - Kitchen cabinets"
            />
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              placeholder="Add details about this entry..."
            />
          </div>

          {/* File Upload */}
          {entryType !== 'note' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload {entryType === 'photo' ? 'Photo' : entryType === 'video' ? 'Video' : 'Document'}
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-green-500 hover:bg-green-50 transition-all"
              >
                {preview ? (
                  <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                ) : file ? (
                  <div className="flex items-center justify-center gap-3">
                    <DocumentIcon className="w-8 h-8 text-gray-400" />
                    <span className="text-gray-600">{file.name}</span>
                  </div>
                ) : (
                  <>
                    <CloudUploadIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Click to upload or drag and drop</p>
                    <p className="text-sm text-gray-400 mt-1">
                      {entryType === 'photo' ? 'PNG, JPG up to 10MB' : 
                       entryType === 'video' ? 'MP4, MOV up to 100MB' : 
                       'PDF, DOC up to 25MB'}
                    </p>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept={
                  entryType === 'photo' ? 'image/*' :
                  entryType === 'video' ? 'video/*' :
                  '.pdf,.doc,.docx'
                }
                className="hidden"
                capture={entryType === 'photo' ? 'environment' : undefined}
              />
            </div>
          )}

          {/* GPS Location */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">GPS Location</label>
            <button
              onClick={getLocation}
              disabled={gettingLocation}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
                gpsLocation
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-gray-300 hover:border-green-500 hover:bg-green-50'
              }`}
            >
              {gettingLocation ? (
                <>
                  <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Getting location...
                </>
              ) : gpsLocation ? (
                <>
                  <CheckCircleIcon className="w-5 h-5" />
                  Location captured: {gpsLocation.lat.toFixed(4)}, {gpsLocation.lng.toFixed(4)}
                </>
              ) : (
                <>
                  <LocationIcon className="w-5 h-5" />
                  Capture Current Location
                </>
              )}
            </button>
          </div>

          {/* Timestamp Info */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircleIcon className="w-5 h-5 text-green-600" />
              <span>Timestamp will be automatically recorded: <strong>{new Date().toLocaleString()}</strong></span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 text-gray-700 font-semibold hover:bg-gray-200 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !title}
            className="px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {isOnline ? 'Uploading...' : 'Saving...'}
              </>
            ) : (
              <>
                {!isOnline && <WifiOffIcon className="w-4 h-4" />}
                {isOnline ? 'Add Proof Entry' : 'Save Offline'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProofUploadModal;
