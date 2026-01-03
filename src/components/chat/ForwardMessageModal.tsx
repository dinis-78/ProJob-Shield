import React, { useState } from 'react';
import { Job, ChatMessage } from '@/types';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  XIcon,
  ForwardIcon,
  SearchIcon,
  CheckIcon,
} from '@/components/icons/Icons';

interface ForwardMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: ChatMessage;
  jobs: Job[];
  currentJobId: string;
  currentUserId: string;
  currentUserName: string;
}

export const ForwardMessageModal: React.FC<ForwardMessageModalProps> = ({
  isOpen,
  onClose,
  message,
  jobs,
  currentJobId,
  currentUserId,
  currentUserName,
}) => {
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isForwarding, setIsForwarding] = useState(false);
  const [forwardedTo, setForwardedTo] = useState<string[]>([]);

  if (!isOpen) return null;

  const availableJobs = jobs.filter(
    (job) =>
      job.id !== currentJobId &&
      (job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.client_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const toggleJobSelection = (jobId: string) => {
    setSelectedJobs((prev) =>
      prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [...prev, jobId]
    );
  };

  const handleForward = async () => {
    if (selectedJobs.length === 0) return;

    setIsForwarding(true);

    try {
      for (const jobId of selectedJobs) {
        const forwardedMessage = {
          job_id: jobId,
          sender_id: currentUserId,
          sender_name: currentUserName,
          sender_type: 'contractor' as const,
          content: message.content,
          message_type: 'forwarded' as const,
          attachment_url: message.attachment_url,
          attachment_name: message.attachment_name,
          attachment_size: message.attachment_size,
          forwarded_from_job_id: currentJobId,
          forwarded_from_message_id: message.id,
          read_by: [currentUserId],
          delivered_to: [currentUserId],
          reactions: {},
        };

        await supabase.from('messages').insert(forwardedMessage);
        setForwardedTo((prev) => [...prev, jobId]);
      }

      // Close after a brief delay to show success
      setTimeout(() => {
        onClose();
        setSelectedJobs([]);
        setForwardedTo([]);
      }, 1000);
    } catch (error) {
      console.error('Error forwarding message:', error);
    } finally {
      setIsForwarding(false);
    }
  };

  const getMessagePreview = () => {
    switch (message.message_type) {
      case 'image':
        return 'Photo';
      case 'document':
        return message.attachment_name || 'Document';
      case 'voice':
        return 'Voice message';
      case 'proof_reference':
        return `Proof: ${message.proof_reference_title}`;
      default:
        return message.content?.substring(0, 100) || '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md m-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-green-600 to-green-700">
          <div className="flex items-center gap-2 text-white">
            <ForwardIcon className="w-5 h-5" />
            <h3 className="font-semibold">Forward Message</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <XIcon className="w-5 h-5" />
          </Button>
        </div>

        {/* Message Preview */}
        <div className="p-4 bg-gray-50 border-b">
          <p className="text-xs text-gray-500 mb-1">Forwarding:</p>
          <div className="bg-white rounded-lg p-3 border">
            <p className="text-sm font-medium text-gray-900 mb-1">
              {message.sender_name}
            </p>
            <p className="text-sm text-gray-600 truncate">{getMessagePreview()}</p>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-9 pr-4 py-2 bg-gray-100 border-0 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        {/* Job List */}
        <ScrollArea className="max-h-64">
          {availableJobs.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p className="text-sm">No other conversations available</p>
            </div>
          ) : (
            <div className="divide-y">
              {availableJobs.map((job) => {
                const isSelected = selectedJobs.includes(job.id);
                const isForwarded = forwardedTo.includes(job.id);

                return (
                  <button
                    key={job.id}
                    onClick={() => !isForwarded && toggleJobSelection(job.id)}
                    disabled={isForwarded}
                    className={`w-full p-4 text-left flex items-center gap-3 transition-colors ${
                      isSelected
                        ? 'bg-green-50'
                        : isForwarded
                        ? 'bg-gray-50 opacity-60'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {/* Selection indicator */}
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected || isForwarded
                          ? 'bg-green-600 border-green-600'
                          : 'border-gray-300'
                      }`}
                    >
                      {(isSelected || isForwarded) && (
                        <CheckIcon className="w-3 h-3 text-white" />
                      )}
                    </div>

                    {/* Job info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {job.title}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {job.client_name}
                      </p>
                    </div>

                    {/* Status badge */}
                    {isForwarded && (
                      <Badge className="bg-green-100 text-green-700">
                        Sent
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {selectedJobs.length} selected
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleForward}
              disabled={selectedJobs.length === 0 || isForwarding}
              className="bg-green-600 hover:bg-green-700"
            >
              {isForwarding ? (
                <div className="w-4 h-4 border-2 border-white rounded-full animate-spin border-t-transparent" />
              ) : (
                <>
                  <ForwardIcon className="w-4 h-4 mr-1" />
                  Forward
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForwardMessageModal;
