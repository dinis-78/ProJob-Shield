import React, { useRef, useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  RotateCcw, 
  Pen, 
  FileSignature,
  Shield,
  Clock,
  MapPin,
  AlertCircle
} from 'lucide-react';

interface ClientSignatureCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (signatureData: SignatureData) => Promise<void>;
  milestoneTitle: string;
  milestoneDescription?: string;
  clientName: string;
}

export interface SignatureData {
  signatureDataUrl: string;
  signedAt: string;
  clientName: string;
  ipAddress?: string;
  userAgent?: string;
  gpsLocation?: {
    latitude: number;
    longitude: number;
  };
}

const ClientSignatureCapture: React.FC<ClientSignatureCaptureProps> = ({
  isOpen,
  onClose,
  onSubmit,
  milestoneTitle,
  milestoneDescription,
  clientName
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      initCanvas();
      requestGPSLocation();
    }
  }, [isOpen]);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    // Set drawing style
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Clear canvas with white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw signature line
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, rect.height - 40);
    ctx.lineTo(rect.width - 20, rect.height - 40);
    ctx.stroke();

    // Reset stroke style for signature
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2.5;
  };

  const requestGPSLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setGpsError(null);
        },
        (error) => {
          setGpsError('Location access denied');
        },
        { enableHighAccuracy: true }
      );
    }
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const coords = getCoordinates(e);
    setLastPoint(coords);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing || !lastPoint) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const coords = getCoordinates(e);

    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    setLastPoint(coords);
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPoint(null);
  };

  const clearSignature = () => {
    setHasSignature(false);
    initCanvas();
  };

  const handleSubmit = async () => {
    if (!hasSignature || !agreed) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsSubmitting(true);

    try {
      const signatureDataUrl = canvas.toDataURL('image/png');
      
      const signatureData: SignatureData = {
        signatureDataUrl,
        signedAt: new Date().toISOString(),
        clientName,
        userAgent: navigator.userAgent,
        gpsLocation: gpsLocation || undefined
      };

      await onSubmit(signatureData);
      onClose();
    } catch (error) {
      console.error('Error submitting signature:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl text-white">
                <FileSignature className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Sign Milestone</h2>
                <p className="text-sm text-gray-500">Approve completion of this milestone</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Milestone Info */}
        <div className="p-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-blue-100">
          <h3 className="font-semibold text-gray-900 mb-1">{milestoneTitle}</h3>
          {milestoneDescription && (
            <p className="text-sm text-gray-600">{milestoneDescription}</p>
          )}
        </div>

        {/* Signature Area */}
        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Pen className="w-4 h-4 inline mr-1" />
              Draw your signature below
            </label>
            <div className="relative border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-gray-50">
              <canvas
                ref={canvasRef}
                className="w-full h-48 cursor-crosshair touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
              {!hasSignature && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <p className="text-gray-400 text-sm">Sign here</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-gray-500">
                Signing as: <span className="font-medium">{clientName}</span>
              </p>
              <button
                onClick={clearSignature}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Clear
              </button>
            </div>
          </div>

          {/* Verification Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
              <Clock className="w-3 h-3" />
              Timestamped
            </span>
            {gpsLocation ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                <MapPin className="w-3 h-3" />
                GPS Verified
              </span>
            ) : gpsError ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                <AlertCircle className="w-3 h-3" />
                {gpsError}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                <MapPin className="w-3 h-3" />
                Getting location...
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
              <Shield className="w-3 h-3" />
              Legally Binding
            </span>
          </div>

          {/* Agreement Checkbox */}
          <label className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">
              I, <strong>{clientName}</strong>, acknowledge that I have reviewed the work completed for this milestone and approve it as satisfactory. This digital signature is legally binding.
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!hasSignature || !agreed || isSubmitting}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                Sign & Approve
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientSignatureCapture;
