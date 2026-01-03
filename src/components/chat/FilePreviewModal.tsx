import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { XIcon, DownloadIcon, MaximizeIcon, ChevronLeftIcon, ChevronRightIcon } from '@/components/icons/Icons';

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string;
  fileName: string;
  fileType: 'image' | 'document' | 'pdf';
  allFiles?: { url: string; name: string; type: 'image' | 'document' | 'pdf' }[];
  currentIndex?: number;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  isOpen,
  onClose,
  fileUrl,
  fileName,
  fileType,
  allFiles = [],
  currentIndex = 0,
}) => {
  const [activeIndex, setActiveIndex] = useState(currentIndex);
  const [zoom, setZoom] = useState(1);

  if (!isOpen) return null;

  const currentFile = allFiles.length > 0 ? allFiles[activeIndex] : { url: fileUrl, name: fileName, type: fileType };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(activeIndex - 1);
      setZoom(1);
    }
  };

  const handleNext = () => {
    if (activeIndex < allFiles.length - 1) {
      setActiveIndex(activeIndex + 1);
      setZoom(1);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentFile.url;
    link.download = currentFile.name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.5));

  const renderPreview = () => {
    switch (currentFile.type) {
      case 'image':
        return (
          <div className="flex items-center justify-center h-full overflow-auto">
            <img
              src={currentFile.url}
              alt={currentFile.name}
              className="max-w-full max-h-full object-contain transition-transform duration-200"
              style={{ transform: `scale(${zoom})` }}
            />
          </div>
        );
      case 'pdf':
        return (
          <iframe
            src={`${currentFile.url}#toolbar=1`}
            className="w-full h-full border-0"
            title={currentFile.name}
          />
        );
      case 'document':
        // For documents, try to use Google Docs viewer
        const encodedUrl = encodeURIComponent(currentFile.url);
        return (
          <iframe
            src={`https://docs.google.com/viewer?url=${encodedUrl}&embedded=true`}
            className="w-full h-full border-0"
            title={currentFile.name}
          />
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="text-lg mb-4">Preview not available for this file type</p>
            <Button onClick={handleDownload}>
              <DownloadIcon className="w-4 h-4 mr-2" />
              Download File
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 bg-gradient-to-b from-black/50 to-transparent">
        <div className="flex items-center gap-4">
          <h3 className="text-white font-medium truncate max-w-md">{currentFile.name}</h3>
          {allFiles.length > 1 && (
            <span className="text-gray-400 text-sm">
              {activeIndex + 1} / {allFiles.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {currentFile.type === 'image' && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomOut}
                className="text-white hover:bg-white/20"
              >
                -
              </Button>
              <span className="text-white text-sm min-w-[50px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomIn}
                className="text-white hover:bg-white/20"
              >
                +
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            className="text-white hover:bg-white/20"
          >
            <DownloadIcon className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.open(currentFile.url, '_blank')}
            className="text-white hover:bg-white/20"
          >
            <MaximizeIcon className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <XIcon className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Navigation Arrows */}
      {allFiles.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrev}
            disabled={activeIndex === 0}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-30"
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNext}
            disabled={activeIndex === allFiles.length - 1}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-30"
          >
            <ChevronRightIcon className="w-6 h-6" />
          </Button>
        </>
      )}

      {/* Preview Content */}
      <div className="w-full h-full pt-16 pb-4 px-16">
        {renderPreview()}
      </div>

      {/* Thumbnail Strip */}
      {allFiles.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 p-4 bg-gradient-to-t from-black/50 to-transparent">
          {allFiles.map((file, index) => (
            <button
              key={index}
              onClick={() => {
                setActiveIndex(index);
                setZoom(1);
              }}
              className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                index === activeIndex ? 'border-blue-500 scale-110' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              {file.type === 'image' ? (
                <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-700 flex items-center justify-center text-white text-xs">
                  {file.type.toUpperCase()}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilePreviewModal;
