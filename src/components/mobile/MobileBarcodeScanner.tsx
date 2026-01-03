import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  XIcon,
  CameraIcon,
  SearchIcon,
  CheckIcon,
  AlertIcon,
  LocationIcon,
  PlusIcon,
  ClockIcon,
  RefreshIcon,
  ChevronRightIcon,
  FlashIcon,
} from '@/components/icons/Icons';
import {
  lookupByBarcode,
  searchItems,
  InventoryItem,
  ScannedItemResult,
  EquipmentUsageLog,
} from '@/data/inventoryDatabase';
import { Job } from '@/types';

// Barcode Icon
const BarcodeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h2M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
  </svg>
);

// Box Icon
const BoxIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);

// Wrench Icon
const WrenchIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
  </svg>
);

interface MobileBarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  jobs: Job[];
  userId: string;
  userName: string;
  onItemScanned?: (item: InventoryItem, action: string, jobId?: string) => void;
  onEquipmentAction?: (log: Omit<EquipmentUsageLog, 'id'>) => void;
}

type ScanMode = 'scan' | 'manual' | 'search' | 'result';
type ActionType = 'add_to_job' | 'check_out' | 'check_in' | 'log_usage' | 'report_issue';

const MobileBarcodeScanner: React.FC<MobileBarcodeScannerProps> = ({
  isOpen,
  onClose,
  jobs,
  userId,
  userName,
  onItemScanned,
  onEquipmentAction,
}) => {
  const [mode, setMode] = useState<ScanMode>('scan');
  const [manualCode, setManualCode] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<InventoryItem[]>([]);
  const [scanResult, setScanResult] = useState<ScannedItemResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);
  const [flashOn, setFlashOn] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [selectedJob, setSelectedJob] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [condition, setCondition] = useState<'excellent' | 'good' | 'fair' | 'poor' | 'needs_repair'>('good');
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Get current location
  useEffect(() => {
    if (isOpen && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        },
        { enableHighAccuracy: true }
      );
    }
  }, [isOpen]);

  // Initialize camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsScanning(true);
        setHasCamera(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCamera(false);
      setMode('manual');
    }
  }, []);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  }, []);

  // Start/stop camera based on mode
  useEffect(() => {
    if (isOpen && mode === 'scan') {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, mode, startCamera, stopCamera]);

  // Barcode detection using BarcodeDetector API (if available)
  useEffect(() => {
    if (!isScanning || !videoRef.current) return;

    let animationId: number;
    let barcodeDetector: any = null;

    // Check if BarcodeDetector is available
    if ('BarcodeDetector' in window) {
      // @ts-ignore
      barcodeDetector = new window.BarcodeDetector({
        formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e'],
      });
    }

    const detectBarcode = async () => {
      if (!videoRef.current || !barcodeDetector) {
        animationId = requestAnimationFrame(detectBarcode);
        return;
      }

      try {
        const barcodes = await barcodeDetector.detect(videoRef.current);
        if (barcodes.length > 0) {
          const code = barcodes[0].rawValue;
          handleBarcodeDetected(code);
          return;
        }
      } catch (error) {
        // Silently handle detection errors
      }

      animationId = requestAnimationFrame(detectBarcode);
    };

    if (barcodeDetector) {
      detectBarcode();
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isScanning]);

  // Handle barcode detection
  const handleBarcodeDetected = useCallback((code: string) => {
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 30, 50]);
    }

    const result = lookupByBarcode(code);
    setScanResult(result);
    setMode('result');
    stopCamera();
  }, [stopCamera]);

  // Manual code entry
  const handleManualSubmit = () => {
    if (!manualCode.trim()) return;
    handleBarcodeDetected(manualCode.trim());
  };

  // Search items
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length >= 2) {
      const results = searchItems(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  // Select item from search
  const handleSelectItem = (item: InventoryItem) => {
    const result: ScannedItemResult = {
      found: true,
      item,
    };
    setScanResult(result);
    setMode('result');
  };

  // Handle action
  const handleAction = (action: ActionType) => {
    setActionType(action);
    setShowActionSheet(true);
  };

  // Submit action
  const submitAction = () => {
    if (!scanResult?.item) return;

    const item = scanResult.item;

    if (actionType === 'add_to_job' && selectedJob) {
      onItemScanned?.(item, 'add_to_job', selectedJob);
    } else if (item.category === 'equipment' && onEquipmentAction) {
      const log: Omit<EquipmentUsageLog, 'id'> = {
        equipmentId: item.id,
        equipmentName: item.name,
        barcode: item.barcode,
        jobId: selectedJob || '',
        jobTitle: jobs.find(j => j.id === selectedJob)?.title || '',
        userId,
        userName,
        action: actionType === 'check_out' ? 'checked_out' : 
                actionType === 'check_in' ? 'checked_in' : 
                actionType === 'report_issue' ? 'damaged' : 'inspection',
        location: location ? {
          latitude: location.latitude,
          longitude: location.longitude,
        } : undefined,
        notes,
        condition,
        timestamp: new Date().toISOString(),
      };
      onEquipmentAction(log);
    }

    setActionSuccess(true);
    setTimeout(() => {
      setShowActionSheet(false);
      setActionSuccess(false);
      resetScanner();
    }, 1500);
  };

  // Reset scanner
  const resetScanner = () => {
    setScanResult(null);
    setManualCode('');
    setSearchQuery('');
    setSearchResults([]);
    setSelectedJob('');
    setQuantity(1);
    setNotes('');
    setActionType(null);
    setCondition('good');
    setMode('scan');
  };

  // Toggle flash
  const toggleFlash = async () => {
    if (streamRef.current) {
      const track = streamRef.current.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as any;
      if (capabilities.torch) {
        await track.applyConstraints({
          advanced: [{ torch: !flashOn } as any],
        });
        setFlashOn(!flashOn);
      }
    }
  };

  if (!isOpen) return null;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'material':
        return <BoxIcon className="w-5 h-5" />;
      case 'equipment':
        return <WrenchIcon className="w-5 h-5" />;
      case 'tool':
        return <WrenchIcon className="w-5 h-5" />;
      case 'safety':
        return <AlertIcon className="w-5 h-5" />;
      default:
        return <BoxIcon className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'material':
        return 'bg-blue-100 text-blue-700';
      case 'equipment':
        return 'bg-purple-100 text-purple-700';
      case 'tool':
        return 'bg-orange-100 text-orange-700';
      case 'safety':
        return 'bg-red-100 text-red-700';
      case 'consumable':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 px-4 py-3 flex items-center justify-between safe-area-top">
        <button
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 active:bg-white/20"
        >
          <XIcon className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-white font-semibold text-lg">Scan Item</h1>
        <div className="w-10" />
      </div>

      {/* Mode Tabs */}
      <div className="bg-gray-900 px-4 pb-3">
        <div className="flex bg-gray-800 rounded-xl p-1">
          <button
            onClick={() => setMode('scan')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              mode === 'scan' ? 'bg-emerald-500 text-white' : 'text-gray-400'
            }`}
          >
            <CameraIcon className="w-4 h-4 inline mr-1.5" />
            Scan
          </button>
          <button
            onClick={() => setMode('manual')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              mode === 'manual' ? 'bg-emerald-500 text-white' : 'text-gray-400'
            }`}
          >
            <BarcodeIcon className="w-4 h-4 inline mr-1.5" />
            Manual
          </button>
          <button
            onClick={() => setMode('search')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              mode === 'search' ? 'bg-emerald-500 text-white' : 'text-gray-400'
            }`}
          >
            <SearchIcon className="w-4 h-4 inline mr-1.5" />
            Search
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {/* Scan Mode */}
        {mode === 'scan' && (
          <div className="relative h-full">
            {hasCamera ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                
                {/* Scan overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    {/* Scan frame */}
                    <div className="w-64 h-64 border-2 border-white/50 rounded-2xl relative">
                      {/* Corner accents */}
                      <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                      <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                      <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
                      
                      {/* Scanning line animation */}
                      <div className="absolute inset-x-4 h-0.5 bg-emerald-400 animate-scan" />
                    </div>
                  </div>
                </div>

                {/* Flash toggle */}
                <button
                  onClick={toggleFlash}
                  className={`absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center ${
                    flashOn ? 'bg-yellow-400' : 'bg-white/20'
                  }`}
                >
                  <FlashIcon className={`w-6 h-6 ${flashOn ? 'text-gray-900' : 'text-white'}`} />
                </button>

                {/* Instructions */}
                <div className="absolute bottom-8 left-0 right-0 text-center">
                  <p className="text-white text-sm bg-black/50 px-4 py-2 rounded-full inline-block">
                    Position barcode or QR code within frame
                  </p>
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center">
                <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <CameraIcon className="w-10 h-10 text-gray-500" />
                </div>
                <h3 className="text-white text-lg font-semibold mb-2">Camera Not Available</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Please allow camera access or use manual entry
                </p>
                <button
                  onClick={() => setMode('manual')}
                  className="px-6 py-3 bg-emerald-500 text-white font-medium rounded-xl"
                >
                  Enter Code Manually
                </button>
              </div>
            )}
          </div>
        )}

        {/* Manual Entry Mode */}
        {mode === 'manual' && (
          <div className="h-full bg-gray-900 p-4">
            <div className="max-w-md mx-auto">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarcodeIcon className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-white text-xl font-semibold mb-2">Enter Code Manually</h2>
                <p className="text-gray-400 text-sm">
                  Type the barcode or QR code number
                </p>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter barcode or QR code..."
                  className="w-full px-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white text-lg text-center placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
                <button
                  onClick={handleManualSubmit}
                  disabled={!manualCode.trim()}
                  className="w-full py-4 bg-emerald-500 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed active:bg-emerald-600"
                >
                  Look Up Item
                </button>
              </div>

              {/* Quick codes */}
              <div className="mt-8">
                <p className="text-gray-500 text-sm mb-3">Quick test codes:</p>
                <div className="flex flex-wrap gap-2">
                  {['EQ-2024-001', 'EQ-2024-003', '012345678901', 'TL-2024-001'].map((code) => (
                    <button
                      key={code}
                      onClick={() => setManualCode(code)}
                      className="px-3 py-1.5 bg-gray-800 text-gray-300 text-sm rounded-lg active:bg-gray-700"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Mode */}
        {mode === 'search' && (
          <div className="h-full bg-gray-900 flex flex-col">
            <div className="p-4">
              <div className="relative">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search materials, equipment, tools..."
                  className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {searchResults.length > 0 ? (
                <div className="space-y-2">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectItem(item)}
                      className="w-full p-4 bg-gray-800 rounded-xl flex items-center gap-4 active:bg-gray-700 text-left"
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getCategoryColor(item.category)}`}>
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-medium truncate">{item.name}</h4>
                        <p className="text-gray-400 text-sm truncate">{item.brand} • {item.barcode}</p>
                      </div>
                      <ChevronRightIcon className="w-5 h-5 text-gray-500" />
                    </button>
                  ))}
                </div>
              ) : searchQuery.length >= 2 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No items found</p>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">Enter at least 2 characters to search</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Result Mode */}
        {mode === 'result' && (
          <div className="h-full bg-gray-100 overflow-y-auto pb-safe">
            {scanResult?.found && scanResult.item ? (
              <div>
                {/* Item Header */}
                <div className="bg-white p-4 border-b border-gray-200">
                  <div className="flex items-start gap-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${getCategoryColor(scanResult.item.category)}`}>
                      {getCategoryIcon(scanResult.item.category)}
                    </div>
                    <div className="flex-1">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium mb-1 ${getCategoryColor(scanResult.item.category)}`}>
                        {scanResult.item.category.charAt(0).toUpperCase() + scanResult.item.category.slice(1)}
                      </span>
                      <h2 className="text-gray-900 font-bold text-lg">{scanResult.item.name}</h2>
                      <p className="text-gray-500 text-sm">{scanResult.item.brand} • {scanResult.item.barcode}</p>
                    </div>
                  </div>
                </div>

                {/* GPS Location */}
                {location && (
                  <div className="bg-emerald-50 border-b border-emerald-100 px-4 py-3 flex items-center gap-3">
                    <LocationIcon className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-700 text-sm">
                      GPS: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                    </span>
                  </div>
                )}

                {/* Equipment Status */}
                {scanResult.item.category === 'equipment' && scanResult.currentStatus && (
                  <div className={`px-4 py-3 flex items-center gap-3 ${
                    scanResult.currentStatus.checkedOut ? 'bg-amber-50 border-b border-amber-100' : 'bg-green-50 border-b border-green-100'
                  }`}>
                    {scanResult.currentStatus.checkedOut ? (
                      <>
                        <AlertIcon className="w-5 h-5 text-amber-600" />
                        <div>
                          <p className="text-amber-700 text-sm font-medium">Currently Checked Out</p>
                          <p className="text-amber-600 text-xs">
                            By {scanResult.currentStatus.checkedOutBy} • {scanResult.currentStatus.checkedOutJob}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <CheckIcon className="w-5 h-5 text-green-600" />
                        <p className="text-green-700 text-sm font-medium">Available at {scanResult.currentStatus.lastLocation}</p>
                      </>
                    )}
                  </div>
                )}

                {/* Stock Info */}
                {scanResult.stockInfo && (
                  <div className="bg-white p-4 border-b border-gray-200">
                    <h3 className="text-gray-900 font-semibold mb-3">Stock Levels</h3>
                    <div className="grid grid-cols-4 gap-2">
                      <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-gray-900">{scanResult.stockInfo.onHand}</p>
                        <p className="text-xs text-gray-500">On Hand</p>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{scanResult.stockInfo.allocated}</p>
                        <p className="text-xs text-gray-500">Allocated</p>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{scanResult.stockInfo.available}</p>
                        <p className="text-xs text-gray-500">Available</p>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">{scanResult.stockInfo.onOrder}</p>
                        <p className="text-xs text-gray-500">On Order</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Item Details */}
                <div className="bg-white p-4 border-b border-gray-200">
                  <h3 className="text-gray-900 font-semibold mb-3">Details</h3>
                  <p className="text-gray-600 text-sm mb-4">{scanResult.item.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">Unit Price</span>
                      <span className="text-gray-900 font-medium">${scanResult.item.unitPrice.toFixed(2)} / {scanResult.item.unit}</span>
                    </div>
                    {scanResult.item.supplier && (
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-sm">Supplier</span>
                        <span className="text-gray-900">{scanResult.item.supplier}</span>
                      </div>
                    )}
                    {scanResult.item.supplierSku && (
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-sm">Supplier SKU</span>
                        <span className="text-gray-900">{scanResult.item.supplierSku}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Specifications */}
                {scanResult.item.specifications && Object.keys(scanResult.item.specifications).length > 0 && (
                  <div className="bg-white p-4 border-b border-gray-200">
                    <h3 className="text-gray-900 font-semibold mb-3">Specifications</h3>
                    <div className="space-y-2">
                      {Object.entries(scanResult.item.specifications).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-gray-500 text-sm">{key}</span>
                          <span className="text-gray-900 text-sm">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safety Info */}
                {scanResult.item.safetyInfo && (
                  <div className="bg-red-50 p-4 border-b border-red-100">
                    <div className="flex items-start gap-3">
                      <AlertIcon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-red-800 font-semibold mb-1">Safety Information</h3>
                        <p className="text-red-700 text-sm">{scanResult.item.safetyInfo}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Usage (Equipment) */}
                {scanResult.recentUsage && scanResult.recentUsage.length > 0 && (
                  <div className="bg-white p-4 border-b border-gray-200">
                    <h3 className="text-gray-900 font-semibold mb-3">Recent Activity</h3>
                    <div className="space-y-3">
                      {scanResult.recentUsage.slice(0, 3).map((log) => (
                        <div key={log.id} className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <ClockIcon className="w-4 h-4 text-gray-500" />
                          </div>
                          <div>
                            <p className="text-gray-900 text-sm font-medium">
                              {log.action.replace('_', ' ').charAt(0).toUpperCase() + log.action.replace('_', ' ').slice(1)}
                            </p>
                            <p className="text-gray-500 text-xs">
                              {log.userName} • {log.jobTitle}
                            </p>
                            <p className="text-gray-400 text-xs">
                              {new Date(log.timestamp).toLocaleDateString()} at {new Date(log.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="p-4 space-y-3">
                  <button
                    onClick={() => handleAction('add_to_job')}
                    className="w-full py-4 bg-emerald-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 active:bg-emerald-600"
                  >
                    <PlusIcon className="w-5 h-5" />
                    Add to Job
                  </button>

                  {scanResult.item.category === 'equipment' && (
                    <div className="grid grid-cols-2 gap-3">
                      {scanResult.currentStatus?.checkedOut ? (
                        <button
                          onClick={() => handleAction('check_in')}
                          className="py-3 bg-blue-500 text-white font-medium rounded-xl active:bg-blue-600"
                        >
                          Check In
                        </button>
                      ) : (
                        <button
                          onClick={() => handleAction('check_out')}
                          className="py-3 bg-blue-500 text-white font-medium rounded-xl active:bg-blue-600"
                        >
                          Check Out
                        </button>
                      )}
                      <button
                        onClick={() => handleAction('report_issue')}
                        className="py-3 bg-red-500 text-white font-medium rounded-xl active:bg-red-600"
                      >
                        Report Issue
                      </button>
                    </div>
                  )}

                  <button
                    onClick={resetScanner}
                    className="w-full py-3 bg-gray-200 text-gray-700 font-medium rounded-xl flex items-center justify-center gap-2 active:bg-gray-300"
                  >
                    <RefreshIcon className="w-5 h-5" />
                    Scan Another
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <AlertIcon className="w-10 h-10 text-red-500" />
                </div>
                <h3 className="text-gray-900 text-lg font-semibold mb-2">Item Not Found</h3>
                <p className="text-gray-500 text-sm mb-6">
                  This barcode is not in the inventory database
                </p>
                <button
                  onClick={resetScanner}
                  className="px-6 py-3 bg-emerald-500 text-white font-medium rounded-xl"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Sheet */}
      {showActionSheet && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-4 pb-safe animate-slide-up">
            {actionSuccess ? (
              <div className="py-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckIcon className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-gray-900 text-lg font-semibold">Success!</h3>
                <p className="text-gray-500 text-sm">Action recorded with GPS location</p>
              </div>
            ) : (
              <>
                <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
                <h3 className="text-gray-900 text-lg font-semibold mb-4">
                  {actionType === 'add_to_job' && 'Add to Job'}
                  {actionType === 'check_out' && 'Check Out Equipment'}
                  {actionType === 'check_in' && 'Check In Equipment'}
                  {actionType === 'report_issue' && 'Report Issue'}
                </h3>

                <div className="space-y-4">
                  {/* Job Selection */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Select Job</label>
                    <select
                      value={selectedJob}
                      onChange={(e) => setSelectedJob(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">Select a job...</option>
                      {jobs.map((job) => (
                        <option key={job.id} value={job.id}>{job.title}</option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity (for materials) */}
                  {actionType === 'add_to_job' && scanResult?.item?.category !== 'equipment' && (
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">Quantity</label>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-xl font-bold text-gray-600"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-center text-gray-900 text-lg font-medium"
                        />
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-xl font-bold text-gray-600"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Condition (for equipment) */}
                  {scanResult?.item?.category === 'equipment' && (
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">Condition</label>
                      <div className="grid grid-cols-5 gap-2">
                        {(['excellent', 'good', 'fair', 'poor', 'needs_repair'] as const).map((c) => (
                          <button
                            key={c}
                            onClick={() => setCondition(c)}
                            className={`py-2 px-1 rounded-lg text-xs font-medium ${
                              condition === c
                                ? 'bg-emerald-500 text-white'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {c === 'needs_repair' ? 'Repair' : c.charAt(0).toUpperCase() + c.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Notes (optional)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any notes..."
                      rows={2}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-emerald-500 resize-none"
                    />
                  </div>

                  {/* GPS indicator */}
                  {location && (
                    <div className="flex items-center gap-2 text-emerald-600 text-sm">
                      <LocationIcon className="w-4 h-4" />
                      <span>GPS location will be recorded</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowActionSheet(false)}
                    className="flex-1 py-4 bg-gray-200 text-gray-700 font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitAction}
                    disabled={!selectedJob && actionType !== 'check_in'}
                    className="flex-1 py-4 bg-emerald-500 text-white font-semibold rounded-xl disabled:opacity-50"
                  >
                    Confirm
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes scan {
          0%, 100% { top: 10%; }
          50% { top: 85%; }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        .pb-safe {
          padding-bottom: max(1rem, env(safe-area-inset-bottom));
        }
      `}</style>
    </div>
  );
};

export default MobileBarcodeScanner;
