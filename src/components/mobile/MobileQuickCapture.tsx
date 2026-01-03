import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  CameraIcon,
  LocationIcon,
  XIcon,
  CheckIcon,
  RefreshIcon,
  CloudUploadIcon,
  WifiOffIcon,
  ImageIcon
} from '@/components/icons/Icons';
import { useOffline } from '@/hooks/useOffline';

interface GPSData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

interface CapturedPhoto {
  id: string;
  dataUrl: string;
  file: File;
  gps: GPSData | null;
  timestamp: number;
  note?: string;
}

interface MobileQuickCaptureProps {
  jobId?: string;
  jobTitle?: string;
  onPhotosCaptured: (photos: CapturedPhoto[]) => void;
  onClose: () => void;
}

const MobileQuickCapture: React.FC<MobileQuickCaptureProps> = ({
  jobId,
  jobTitle,
  onPhotosCaptured,
  onClose
}) => {
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [gpsData, setGpsData] = useState<GPSData | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraMode, setCameraMode] = useState<'environment' | 'user'>('environment');
  const [uploading, setUploading] = useState(false);
  const [note, setNote] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { isOnline, addToQueue, pendingCount } = useOffline();

  // Get GPS location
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
          accuracy: position.coords.accuracy,
          timestamp: Date.now()
        });
        setGpsLoading(false);
        
        // Haptic feedback on success
        if ('vibrate' in navigator) {
          navigator.vibrate([30, 20, 30]);
        }
      },
      (error) => {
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
        maximumAge: 30000 
      }
    );
  }, []);

  // Get GPS on mount
  useEffect(() => {
    getGPSLocation();
  }, [getGPSLocation]);

  // Start camera preview
  const startCamera = async () => {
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
      
      setShowCamera(true);
    } catch (err) {
      console.error('Camera error:', err);
      // Fallback to file input
      cameraInputRef.current?.click();
    }
  };

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  }, []);

  // Capture photo from video stream
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !streamRef.current) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(videoRef.current, 0, 0);
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
    
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        
        const newPhoto: CapturedPhoto = {
          id: `photo-${Date.now()}`,
          dataUrl,
          file,
          gps: gpsData,
          timestamp: Date.now()
        };
        
        setCapturedPhotos(prev => [...prev, newPhoto]);
      }
    }, 'image/jpeg', 0.9);
  }, [gpsData]);

  // Handle file input
  const handleFileCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const newPhoto: CapturedPhoto = {
          id: `photo-${Date.now()}-${Math.random()}`,
          dataUrl,
          file,
          gps: gpsData,
          timestamp: Date.now()
        };
        setCapturedPhotos(prev => [...prev, newPhoto]);
      };
      reader.readAsDataURL(file);
    });
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  };

  // Remove photo
  const removePhoto = (id: string) => {
    setCapturedPhotos(prev => prev.filter(p => p.id !== id));
    if ('vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  // Toggle camera facing mode
  const toggleCameraMode = async () => {
    const newMode = cameraMode === 'environment' ? 'user' : 'environment';
    setCameraMode(newMode);
    
    if (showCamera) {
      stopCamera();
      setTimeout(() => startCamera(), 100);
    }
  };

  // Submit photos
  const handleSubmit = async () => {
    if (capturedPhotos.length === 0) return;
    
    setUploading(true);
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 30, 50]);
    }
    
    // Add note to photos
    const photosWithNote = capturedPhotos.map(photo => ({
      ...photo,
      note: note || undefined
    }));
    
    if (!isOnline) {
      // Queue for offline sync
      await addToQueue({
        type: 'photo_upload',
        data: {
          jobId,
          photos: photosWithNote.map(p => ({
            ...p,
            dataUrl: p.dataUrl // Include base64 for offline storage
          })),
          timestamp: Date.now()
        },
        timestamp: Date.now(),
        url: `${window.location.origin}/api/photos`
      });
    }
    
    onPhotosCaptured(photosWithNote);
    setUploading(false);
    stopCamera();
    onClose();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Camera view
  if (showCamera) {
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
          <div className="flex items-center justify-between p-4 safe-area-top bg-gradient-to-b from-black/50 to-transparent">
            <button
              onClick={stopCamera}
              className="w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center active:bg-black/70"
            >
              <XIcon className="w-6 h-6 text-white" />
            </button>
            
            <div className="flex items-center gap-3">
              {/* Photo count */}
              {capturedPhotos.length > 0 && (
                <div className="bg-emerald-500 text-white px-3 py-1.5 rounded-full text-sm font-semibold">
                  {capturedPhotos.length} photo{capturedPhotos.length > 1 ? 's' : ''}
                </div>
              )}
              
              <button
                onClick={toggleCameraMode}
                className="w-12 h-12 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center active:bg-black/70"
              >
                <RefreshIcon className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>
          
          {/* GPS indicator */}
          <div className="flex justify-center mt-2">
            <div className={`px-4 py-2 rounded-full flex items-center gap-2 ${
              gpsData ? 'bg-emerald-500/80' : gpsLoading ? 'bg-amber-500/80' : 'bg-red-500/80'
            } backdrop-blur-sm`}>
              <LocationIcon className={`w-4 h-4 text-white ${gpsLoading ? 'animate-pulse' : ''}`} />
              <span className="text-white text-sm font-medium">
                {gpsLoading ? 'Getting location...' : gpsData ? `GPS: ±${Math.round(gpsData.accuracy)}m` : 'No GPS'}
              </span>
            </div>
          </div>
          
          {/* Spacer */}
          <div className="flex-1" />
          
          {/* Captured photos preview */}
          {capturedPhotos.length > 0 && (
            <div className="px-4 mb-4">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {capturedPhotos.map((photo) => (
                  <div key={photo.id} className="relative flex-shrink-0">
                    <img 
                      src={photo.dataUrl} 
                      alt="Captured"
                      className="w-16 h-16 rounded-xl object-cover border-2 border-white/50"
                    />
                    <button
                      onClick={() => removePhoto(photo.id)}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                    >
                      <XIcon className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Bottom controls */}
          <div className="flex items-center justify-center gap-6 pb-12 safe-area-bottom bg-gradient-to-t from-black/50 to-transparent pt-8">
            {/* Gallery button */}
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center active:bg-white/30"
            >
              <ImageIcon className="w-7 h-7 text-white" />
            </button>
            
            {/* Capture button */}
            <button
              onClick={capturePhoto}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center active:scale-95 transition-transform shadow-2xl"
            >
              <div className="w-16 h-16 bg-white rounded-full border-4 border-gray-300" />
            </button>
            
            {/* Done button */}
            {capturedPhotos.length > 0 ? (
              <button
                onClick={() => {
                  stopCamera();
                }}
                className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center active:bg-emerald-600 shadow-lg"
              >
                <CheckIcon className="w-7 h-7 text-white" />
              </button>
            ) : (
              <div className="w-14 h-14" /> // Spacer
            )}
          </div>
        </div>
        
        {/* Hidden file input */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          onChange={handleFileCapture}
          className="hidden"
        />
      </div>
    );
  }

  // Main capture interface
  return (
    <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 safe-area-top">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={onClose}
            className="w-12 h-12 -ml-2 flex items-center justify-center text-white rounded-xl active:bg-gray-800"
          >
            <XIcon className="w-6 h-6" />
          </button>
          
          <h1 className="text-lg font-semibold text-white">Quick Capture</h1>
          
          <div className="w-12 h-12 flex items-center justify-center">
            {!isOnline && <WifiOffIcon className="w-5 h-5 text-amber-400" />}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Job Info */}
        {jobTitle && (
          <div className="bg-gray-800 rounded-2xl p-4">
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Job</p>
            <h3 className="font-semibold text-white text-lg">{jobTitle}</h3>
          </div>
        )}

        {/* GPS Status */}
        <div className="bg-gray-800 rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
              gpsData ? 'bg-emerald-500/20' : gpsLoading ? 'bg-amber-500/20' : 'bg-red-500/20'
            }`}>
              <LocationIcon className={`w-7 h-7 ${
                gpsData ? 'text-emerald-400' : gpsLoading ? 'text-amber-400 animate-pulse' : 'text-red-400'
              }`} />
            </div>
            <div className="flex-1">
              <p className="text-white font-medium text-lg">
                {gpsLoading ? 'Getting location...' : gpsData ? 'Location captured' : gpsError || 'Location unavailable'}
              </p>
              {gpsData && (
                <p className="text-gray-400 text-sm">
                  Accuracy: ±{Math.round(gpsData.accuracy)}m
                </p>
              )}
            </div>
            {(gpsError || (!gpsData && !gpsLoading)) && (
              <button
                onClick={getGPSLocation}
                className="px-4 py-2.5 bg-gray-700 text-white text-sm font-medium rounded-xl active:bg-gray-600"
              >
                Retry
              </button>
            )}
          </div>
        </div>

        {/* Capture Buttons */}
        <div className="space-y-3">
          <button
            onClick={startCamera}
            className="w-full py-5 bg-emerald-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-3 active:bg-emerald-600 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/30"
          >
            <CameraIcon className="w-7 h-7" />
            <span className="text-lg">Open Camera</span>
          </button>
          
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="w-full py-5 bg-gray-800 text-white font-semibold rounded-2xl flex items-center justify-center gap-3 active:bg-gray-700 active:scale-[0.98] transition-all"
          >
            <ImageIcon className="w-7 h-7" />
            <span className="text-lg">Choose from Gallery</span>
          </button>
        </div>

        {/* Captured Photos */}
        {capturedPhotos.length > 0 && (
          <div className="bg-gray-800 rounded-2xl p-4">
            <p className="text-gray-400 text-sm font-medium mb-3">
              {capturedPhotos.length} photo{capturedPhotos.length > 1 ? 's' : ''} captured
            </p>
            <div className="grid grid-cols-3 gap-2">
              {capturedPhotos.map((photo) => (
                <div key={photo.id} className="relative aspect-square">
                  <img 
                    src={photo.dataUrl} 
                    alt="Captured"
                    className="w-full h-full rounded-xl object-cover"
                  />
                  <button
                    onClick={() => removePhoto(photo.id)}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg"
                  >
                    <XIcon className="w-4 h-4 text-white" />
                  </button>
                  {photo.gps && (
                    <div className="absolute bottom-1 left-1 bg-emerald-500/80 backdrop-blur-sm rounded-full p-1">
                      <LocationIcon className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Note */}
        {capturedPhotos.length > 0 && (
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Add a note (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Describe what these photos show..."
              rows={3}
              className="w-full px-4 py-3 bg-gray-800 text-white rounded-2xl border border-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
            />
          </div>
        )}

        {/* Offline Notice */}
        {!isOnline && capturedPhotos.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-4">
            <WifiOffIcon className="w-8 h-8 text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-amber-400 font-semibold">Offline Mode</p>
              <p className="text-amber-400/80 text-sm">
                Photos will sync when you're back online.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action */}
      {capturedPhotos.length > 0 && (
        <div className="sticky bottom-0 p-4 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 safe-area-bottom">
          <button
            onClick={handleSubmit}
            disabled={uploading}
            className="w-full py-5 bg-emerald-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50 active:bg-emerald-600 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/30"
          >
            {uploading ? (
              <>
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <CloudUploadIcon className="w-6 h-6" />
                <span>Save {capturedPhotos.length} Photo{capturedPhotos.length > 1 ? 's' : ''}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileCapture}
        className="hidden"
      />
    </div>
  );
};

export default MobileQuickCapture;
