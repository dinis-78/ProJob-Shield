import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MicrophoneIcon, StopIcon, TrashIcon, SendIcon } from '@/components/icons/Icons';

interface VoiceRecorderProps {
  onSend: (audioBlob: Blob, duration: number) => void;
  onCancel: () => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onSend, onCancel }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handleSend = () => {
    if (audioBlob) {
      onSend(audioBlob, duration);
      resetRecorder();
    }
  };

  const resetRecorder = () => {
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setDuration(0);
    onCancel();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-100 rounded-lg">
      {/* Recording indicator */}
      {isRecording && (
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-red-600">Recording</span>
        </div>
      )}

      {/* Duration */}
      <span className="text-sm font-mono text-gray-600 min-w-[50px]">
        {formatDuration(duration)}
      </span>

      {/* Waveform visualization (simplified) */}
      {isRecording && (
        <div className="flex items-center gap-0.5 h-8">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="w-1 bg-blue-500 rounded-full animate-pulse"
              style={{
                height: `${Math.random() * 100}%`,
                animationDelay: `${i * 50}ms`,
              }}
            />
          ))}
        </div>
      )}

      {/* Audio preview */}
      {audioUrl && !isRecording && (
        <audio src={audioUrl} controls className="h-8 flex-1" />
      )}

      {/* Controls */}
      <div className="flex items-center gap-2 ml-auto">
        {!isRecording && !audioBlob && (
          <Button
            onClick={startRecording}
            className="bg-red-500 hover:bg-red-600 text-white rounded-full w-10 h-10"
          >
            <MicrophoneIcon className="w-5 h-5" />
          </Button>
        )}

        {isRecording && (
          <Button
            onClick={stopRecording}
            className="bg-gray-700 hover:bg-gray-800 text-white rounded-full w-10 h-10"
          >
            <StopIcon className="w-5 h-5" />
          </Button>
        )}

        {audioBlob && !isRecording && (
          <>
            <Button
              variant="ghost"
              onClick={resetRecorder}
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              <TrashIcon className="w-5 h-5" />
            </Button>
            <Button
              onClick={handleSend}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <SendIcon className="w-5 h-5 mr-1" />
              Send
            </Button>
          </>
        )}

        {!audioBlob && (
          <Button variant="ghost" onClick={onCancel} className="text-gray-500">
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
};

export default VoiceRecorder;
