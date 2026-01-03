import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Job } from '@/types';
import { useOffline } from '@/hooks/useOffline';
import { supabase } from '@/lib/supabase';
import { useSwipeGesture } from '@/hooks/useSwipeGesture';
import {
  CameraIcon,
  VideoIcon,
  DocumentIcon,
  PencilIcon,
  SignatureIcon,
  LocationIcon,
  CloudIcon,
  XIcon,
  CheckIcon,
  ChevronLeftIcon,
  CloudUploadIcon,
  WifiOffIcon,
  RefreshIcon
} from '@/components/icons/Icons';

interface MobileProofCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  jobs: Job[];
  userId: string;
  onProofCaptured: () => void;
}

type ProofType = 'photo' | 'video' | 'document' | 'note' | 'signature';

interface GPSData {
  latitude: number;
  longitude: number;
  accuracy: number;
}

const MobileProofCapture: React.FC<MobileProofCaptureProps> = ({
  isOpen,
  onClose,
  jobs,
  userId,
  onProofCaptured
}) => {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [proofType, setProofType] = useState<ProofType>('photo');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [gpsData, setGpsData] = useState<GPSData | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [weather, setWeather] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [step, setStep] = useState<'select-job' | 'capture' | 'details'>('select-job');
  const [cameraMode, setCameraMode] = useState<'environment' | 'user'>('environment');
  const [showCameraPreview, setShowCameraPreview] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { isOnline, addToQueue, pendingCount } = useOffline();

  // Swipe to go back
  const { handlers: swipeHandlers } = useSwipeGesture({
    onSwipeRight: () => {
      if (step === 'details') {
        setStep('capture');
      } else if (step === 'capture') {
        setStep('select-job');
        setSelectedJob(null);
      } else {
        onClose();
      }
    },
    threshold: 100,
  });

  // Get GPS location with better error handling
  const getGPSLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation not supported');
      return;
    }
    
    setGpsLoading(true);
    setGpsError(null);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsData({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setGpsLoading(false);
      },
      (error) => {
        console.error('GPS error:', error);
        let errorMessage = 'Unable to get location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }
        setGpsError(errorMessage);
        setGpsLoading(false);
      },
      { 
        enableHighAccuracy: true, 
        timeout: 15000,
        maximumAge: 60000 
      }
    );
  }, []);

  // Get GPS when entering capture step
  useEffect(() => {
    if (isOpen && step === 'capture' && !gpsData && !gpsLoading) {
      getGPSLocation();
    }
  }, [isOpen, step, gpsData, gpsLoading, getGPSLocation]);

  // Cleanup camera stream
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Start camera preview
  const startCameraPreview = async () => {
    try {
      const constraints = {
        video: {
          facingMode: cameraMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      
      setShowCameraPreview(true);
    } catch (err) {
      console.error('Camera error:', err);
      // Fallback to file input
      cameraInputRef.current?.click();
    }
  };

  // Capture photo from video stream
  const captureFromStream = () => {
    if (!videoRef.current || !streamRef.current) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(videoRef.current, 0, 0);
    
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `proof-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setFile(file);
        setPreview(canvas.toDataURL('image/jpeg'));
        
        // Auto-generate title
        if (!title) {
          setTitle(`Photo - ${new Date().toLocaleString()}`);
        }
        
        // Stop camera
        stopCameraPreview();
        setStep('details');
      }
    }, 'image/jpeg', 0.9);
  };

  // Stop camera preview
  const stopCameraPreview = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCameraPreview(false);
  };

  // Toggle camera facing mode
  const toggleCameraMode = async () => {
    const newMode = cameraMode === 'environment' ? 'user' : 'environment';
    setCameraMode(newMode);
    
    if (showCameraPreview) {
      stopCameraPreview();
      setTimeout(() => {
        startCameraPreview();
      }, 100);
    }
  };

  const proofTypes: { type: ProofType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { type: 'photo', label: 'Photo', icon: CameraIcon },
    { type: 'video', label: 'Video', icon: VideoIcon },
    { type: 'document', label: 'Doc', icon: DocumentIcon },
    { type: 'note', label: 'Note', icon: PencilIcon },
    { type: 'signature', label: 'Sign', icon: SignatureIcon }
  ];

  const handleFileCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      
      // Create preview for images/videos
      if (selectedFile.type.startsWith('image/') || selectedFile.type.startsWith('video/')) {
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target?.result as string);
        reader.readAsDataURL(selectedFile);
      }
      
      // Auto-generate title from filename
      if (!title) {
        const baseName = selectedFile.name.replace(/\.[^/.]+$/, '');
        setTitle(baseName.replace(/[-_]/g, ' '));
      }
      
      setStep('details');
    }
  };

  const handleCameraCapture = () => {
    // Try native camera first on mobile
    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      cameraInputRef.current?.click();
    } else {
      startCameraPreview();
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async () => {
    if (!selectedJob || !title) return;
    
    setUploading(true);
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 30, 50]);
    }
    
    const proofData = {
      job_id: selectedJob.id,
      user_id: userId,
      entry_type: proofType,
      title,
      description,
      gps_latitude: gpsData?.latitude,
      gps_longitude: gpsData?.longitude,
      weather_conditions: weather,
      timestamp: new Date().toISOString()
    };

    try {
      if (!isOnline) {
        // Save offline with file data
        let fileData = null;
        if (file) {
          const reader = new FileReader();
          fileData = await new Promise<{ name: string; type: string; base64: string }>((resolve) => {
            reader.onload = () => {
              resolve({
                name: file.name,
                type: file.type,
                base64: reader.result as string
              });
            };
            reader.readAsDataURL(file);
          });
        }

        await addToQueue({
          type: 'proof_upload',
          data: { ...proofData, fileData },
          timestamp: Date.now(),
          url: `${window.location.origin}/api/proof-entries`
        });

        onProofCaptured();
        resetForm();
        onClose();
        return;
      }

      // Upload file if present
      let fileUrl = null;
      if (file) {
        const fileName = `${userId}/${selectedJob.id}/${Date.now()}-${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('proof-files')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('proof-files')
          .getPublicUrl(fileName);

        fileUrl = urlData.publicUrl;
      }

      // Insert proof entry
      const { error } = await supabase
        .from('proof_entries')
        .insert({
          ...proofData,
          file_url: fileUrl,
          file_name: file?.name,
          file_size: file?.size
        });

      if (error) throw error;

      onProofCaptured();
      resetForm();
      onClose();
    } catch (err) {
      console.error('Error saving proof:', err);
      // If online upload fails, save offline
      if (isOnline) {
        await addToQueue({
          type: 'proof_upload',
          data: proofData,
          timestamp: Date.now(),
          url: `${window.location.origin}/api/proof-entries`
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedJob(null);
    setProofType('photo');
    setTitle('');
    setDescription('');
    setFile(null);
    setPreview(null);
    setWeather('');
    setGpsData(null);
    setGpsError(null);
    setStep('select-job');
    stopCameraPreview();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  // Camera Preview Mode
  if (showCameraPreview) {
    return (
      <div className="fixed inset-0 z-50 bg-black">
        {/* Camera Video Feed */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        
        {/* Camera Controls Overlay */}
        <div className="absolute inset-0 flex flex-col">
          {/* Top bar */}
          <div className="flex items-center justify-between p-4 safe-area-top">
            <button
              onClick={stopCameraPreview}
              className="w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center active:bg-black/70"
            >
              <XIcon className="w-6 h-6 text-white" />
            </button>
            
            <button
              onClick={toggleCameraMode}
              className="w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center active:bg-black/70"
            >
              <RefreshIcon className="w-6 h-6 text-white" />
            </button>
          </div>
          
          {/* Spacer */}
          <div className="flex-1" />
          
          {/* Bottom controls */}
          <div className="flex items-center justify-center pb-12 safe-area-bottom">
            <button
              onClick={captureFromStream}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center active:scale-95 transition-transform shadow-2xl"
            >
              <div className="w-16 h-16 bg-white rounded-full border-4 border-gray-300" />
            </button>
          </div>
        </div>
        
        {/* GPS indicator */}
        {gpsData && (
          <div className="absolute bottom-32 left-4 right-4 flex justify-center">
            <div className="bg-black/50 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
              <LocationIcon className="w-4 h-4 text-emerald-400" />
              <span className="text-white text-sm">Location captured</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 z-50 bg-gray-900"
      {...swipeHandlers}
    >
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 safe-area-top">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={step === 'select-job' ? handleClose : () => {
              if (step === 'details') setStep('capture');
              else if (step === 'capture') {
                setStep('select-job');
                setSelectedJob(null);
              }
            }}
            className="w-12 h-12 -ml-2 flex items-center justify-center text-white rounded-xl active:bg-gray-800 touch-target"
          >
            {step === 'select-job' ? (
              <XIcon className="w-6 h-6" />
            ) : (
              <ChevronLeftIcon className="w-6 h-6" />
            )}
          </button>
          
          <h1 className="text-lg font-semibold text-white">
            {step === 'select-job' ? 'Select Job' : step === 'capture' ? 'Capture Proof' : 'Add Details'}
          </h1>
          
          <div className="w-12 h-12 flex items-center justify-center">
            {!isOnline && (
              <div className="flex items-center gap-1 text-amber-400">
                <WifiOffIcon className="w-5 h-5" />
              </div>
            )}
          </div>
        </div>
        
        {/* Progress indicator */}
        <div className="flex gap-1 px-4 pb-3">
          <div className={`h-1 flex-1 rounded-full ${step === 'select-job' || step === 'capture' || step === 'details' ? 'bg-emerald-500' : 'bg-gray-700'}`} />
          <div className={`h-1 flex-1 rounded-full ${step === 'capture' || step === 'details' ? 'bg-emerald-500' : 'bg-gray-700'}`} />
          <div className={`h-1 flex-1 rounded-full ${step === 'details' ? 'bg-emerald-500' : 'bg-gray-700'}`} />
        </div>
      </div>

      {/* Content */}
      <div className="h-[calc(100vh-120px)] overflow-y-auto pb-32 safe-area-bottom scrollbar-hide">
        {/* Step 1: Select Job */}
        {step === 'select-job' && (
          <div className="p-4 space-y-3">
            <p className="text-gray-400 text-sm mb-4">Select a job to add proof to:</p>
            {jobs.filter(j => j.status === 'active').map((job) => (
              <button
                key={job.id}
                onClick={() => {
                  setSelectedJob(job);
                  setStep('capture');
                  if ('vibrate' in navigator) navigator.vibrate(10);
                }}
                className="w-full p-5 bg-gray-800 rounded-2xl text-left active:bg-gray-700 active:scale-[0.98] transition-all touch-target"
              >
                <h3 className="font-semibold text-white text-lg">{job.title}</h3>
                <p className="text-gray-400 text-sm mt-1">{job.client_name}</p>
                <p className="text-gray-500 text-xs mt-2">{job.address}, {job.city}</p>
              </button>
            ))}
            {jobs.filter(j => j.status === 'active').length === 0 && (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BriefcaseIcon className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-400 text-lg font-medium">No active jobs</p>
                <p className="text-gray-500 text-sm mt-1">Create a job first to add proof</p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Capture */}
        {step === 'capture' && (
          <div className="p-4">
            {/* Selected Job */}
            <div className="bg-gray-800 rounded-2xl p-5 mb-6">
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Job</p>
              <h3 className="font-semibold text-white text-lg">{selectedJob?.title}</h3>
              <p className="text-gray-400 text-sm">{selectedJob?.address}</p>
            </div>

            {/* GPS Status */}
            <div className="bg-gray-800 rounded-2xl p-5 mb-6">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                  gpsData ? 'bg-emerald-500/20' : gpsLoading ? 'bg-amber-500/20' : gpsError ? 'bg-red-500/20' : 'bg-gray-700'
                }`}>
                  <LocationIcon className={`w-7 h-7 ${
                    gpsData ? 'text-emerald-400' : gpsLoading ? 'text-amber-400 animate-pulse' : gpsError ? 'text-red-400' : 'text-gray-400'
                  }`} />
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium text-lg">
                    {gpsLoading ? 'Getting location...' : gpsData ? 'Location captured' : gpsError || 'Location unavailable'}
                  </p>
                  {gpsData && (
                    <p className="text-gray-400 text-sm">
                      Accuracy: {Math.round(gpsData.accuracy)}m
                    </p>
                  )}
                </div>
                {(gpsError || (!gpsData && !gpsLoading)) && (
                  <button
                    onClick={getGPSLocation}
                    className="px-4 py-2.5 bg-gray-700 text-white text-sm font-medium rounded-xl active:bg-gray-600 touch-target"
                  >
                    Retry
                  </button>
                )}
              </div>
            </div>

            {/* Proof Type Selection */}
            <div className="mb-6">
              <p className="text-gray-400 text-sm mb-3 font-medium">Proof Type</p>
              <div className="grid grid-cols-5 gap-2">
                {proofTypes.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => {
                      setProofType(type);
                      if ('vibrate' in navigator) navigator.vibrate(10);
                    }}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all active:scale-95 touch-target ${
                      proofType === type
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                        : 'bg-gray-800 text-gray-400 active:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-7 h-7" />
                    <span className="text-xs font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Capture Buttons */}
            <div className="space-y-3">
              {(proofType === 'photo' || proofType === 'video') && (
                <>
                  <button
                    onClick={handleCameraCapture}
                    className="w-full py-5 bg-emerald-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-3 active:bg-emerald-600 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/30 touch-target"
                  >
                    <CameraIcon className="w-7 h-7" />
                    <span className="text-lg">Open Camera</span>
                  </button>
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept={proofType === 'photo' ? 'image/*' : 'video/*'}
                    capture="environment"
                    onChange={handleFileCapture}
                    className="hidden"
                  />
                </>
              )}
              
              <button
                onClick={handleFileSelect}
                className="w-full py-5 bg-gray-800 text-white font-semibold rounded-2xl flex items-center justify-center gap-3 active:bg-gray-700 active:scale-[0.98] transition-all touch-target"
              >
                <CloudUploadIcon className="w-7 h-7" />
                <span className="text-lg">{proofType === 'note' ? 'Add Note' : 'Choose from Files'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={
                  proofType === 'photo' ? 'image/*' :
                  proofType === 'video' ? 'video/*' :
                  proofType === 'document' ? '.pdf,.doc,.docx' :
                  '*/*'
                }
                onChange={handleFileCapture}
                className="hidden"
              />

              {proofType === 'note' && (
                <button
                  onClick={() => setStep('details')}
                  className="w-full py-5 bg-emerald-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-3 active:bg-emerald-600 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/30 touch-target"
                >
                  <PencilIcon className="w-7 h-7" />
                  <span className="text-lg">Write Note</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Details */}
        {step === 'details' && (
          <div className="p-4 space-y-5">
            {/* Preview */}
            {preview && (
              <div className="relative rounded-2xl overflow-hidden bg-gray-800">
                {proofType === 'photo' ? (
                  <img src={preview} alt="Preview" className="w-full h-56 object-cover" />
                ) : proofType === 'video' ? (
                  <video src={preview} className="w-full h-56 object-cover" controls playsInline />
                ) : null}
                <button
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                    setStep('capture');
                  }}
                  className="absolute top-3 right-3 w-10 h-10 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center active:bg-black/80"
                >
                  <XIcon className="w-5 h-5 text-white" />
                </button>
              </div>
            )}

            {/* Title */}
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Foundation inspection"
                className="w-full px-5 py-4 bg-gray-800 text-white text-lg rounded-2xl border border-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details about this proof entry..."
                rows={4}
                className="w-full px-5 py-4 bg-gray-800 text-white rounded-2xl border border-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
              />
            </div>

            {/* Weather */}
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Weather Conditions</label>
              <div className="relative">
                <CloudIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-500" />
                <input
                  type="text"
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  placeholder="e.g., Sunny, 72°F"
                  className="w-full pl-14 pr-5 py-4 bg-gray-800 text-white rounded-2xl border border-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
              </div>
            </div>

            {/* GPS Info */}
            {gpsData && (
              <div className="bg-gray-800 rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <LocationIcon className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-white font-medium">GPS Verified</p>
                  <p className="text-gray-400 text-sm">
                    {gpsData.latitude.toFixed(6)}, {gpsData.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
            )}

            {/* Offline Notice */}
            {!isOnline && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex items-center gap-4">
                <WifiOffIcon className="w-8 h-8 text-amber-400 flex-shrink-0" />
                <div>
                  <p className="text-amber-400 font-semibold">Offline Mode</p>
                  <p className="text-amber-400/80 text-sm">
                    This proof will be saved locally and synced when you're back online.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Action */}
      {step === 'details' && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 safe-area-bottom">
          <div className="flex gap-3">
            <button
              onClick={() => setStep('capture')}
              className="flex-1 py-5 bg-gray-800 text-white font-semibold rounded-2xl active:bg-gray-700 active:scale-[0.98] transition-all touch-target"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={!title || uploading}
              className="flex-1 py-5 bg-emerald-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:bg-emerald-600 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/30 touch-target"
            >
              {uploading ? (
                <>
                  <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckIcon className="w-6 h-6" />
                  <span>Save Proof</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Briefcase icon for empty state
const BriefcaseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

export default MobileProofCapture;
