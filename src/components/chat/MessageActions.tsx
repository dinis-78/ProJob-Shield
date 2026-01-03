import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  ReplyIcon,
  ForwardIcon,
  PinIcon,
  PinFilledIcon,
  SmileIcon,
  TrashIcon,
  CopyIcon,
} from '@/components/icons/Icons';

interface MessageActionsProps {
  messageId: string;
  isOwnMessage: boolean;
  isPinned: boolean;
  onReply: () => void;
  onForward: () => void;
  onPin: () => void;
  onDelete: () => void;
  onReact: (emoji: string) => void;
  onCopy: () => void;
}

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export const MessageActions: React.FC<MessageActionsProps> = ({
  messageId,
  isOwnMessage,
  isPinned,
  onReply,
  onForward,
  onPin,
  onDelete,
  onReact,
  onCopy,
}) => {
  const [showReactions, setShowReactions] = useState(false);

  return (
    <div className="flex items-center gap-1 bg-white rounded-lg shadow-lg border p-1">
      {/* Quick Reactions */}
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          className="w-7 h-7 text-gray-500 hover:text-yellow-500"
          onClick={() => setShowReactions(!showReactions)}
        >
          <SmileIcon className="w-4 h-4" />
        </Button>
        
        {showReactions && (
          <div className="absolute bottom-full left-0 mb-1 flex gap-1 bg-white rounded-full shadow-lg border p-1">
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full transition-transform hover:scale-125"
                onClick={() => {
                  onReact(emoji);
                  setShowReactions(false);
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Reply */}
      <Button
        variant="ghost"
        size="icon"
        className="w-7 h-7 text-gray-500 hover:text-blue-500"
        onClick={onReply}
        title="Reply"
      >
        <ReplyIcon className="w-4 h-4" />
      </Button>

      {/* Forward */}
      <Button
        variant="ghost"
        size="icon"
        className="w-7 h-7 text-gray-500 hover:text-green-500"
        onClick={onForward}
        title="Forward"
      >
        <ForwardIcon className="w-4 h-4" />
      </Button>

      {/* Copy */}
      <Button
        variant="ghost"
        size="icon"
        className="w-7 h-7 text-gray-500 hover:text-purple-500"
        onClick={onCopy}
        title="Copy"
      >
        <CopyIcon className="w-4 h-4" />
      </Button>

      {/* Pin */}
      <Button
        variant="ghost"
        size="icon"
        className={`w-7 h-7 ${isPinned ? 'text-amber-500' : 'text-gray-500 hover:text-amber-500'}`}
        onClick={onPin}
        title={isPinned ? 'Unpin' : 'Pin'}
      >
        {isPinned ? <PinFilledIcon className="w-4 h-4" /> : <PinIcon className="w-4 h-4" />}
      </Button>

      {/* Delete (only for own messages) */}
      {isOwnMessage && (
        <Button
          variant="ghost"
          size="icon"
          className="w-7 h-7 text-gray-500 hover:text-red-500"
          onClick={onDelete}
          title="Delete"
        >
          <TrashIcon className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
};

export default MessageActions;
