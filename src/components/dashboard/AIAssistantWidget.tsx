import React, { useState, useRef, useEffect } from 'react';
import { SparklesIcon, SendIcon, XIcon, ChevronDownIcon } from '@/components/icons/Icons';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIAssistantWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

const AIAssistantWidget: React.FC<AIAssistantWidgetProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi! I'm your ProJob Shield AI Assistant. I can help you with:\n\n• Construction best practices\n• Documentation tips\n• Dispute resolution guidance\n• Project management advice\n• Safety compliance questions\n\nHow can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const quickQuestions = [
    "How do I document work properly?",
    "What should I include in a dispute report?",
    "Best practices for photo documentation",
    "How to handle change orders?",
  ];

  const getAIResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('document') || lowerMessage.includes('photo')) {
      return "Great question about documentation! Here are key tips:\n\n1. **Take photos before, during, and after** each phase of work\n2. **Include context** - wide shots showing the area, then close-ups of details\n3. **Capture timestamps** - ProJob Shield automatically adds GPS-verified timestamps\n4. **Document weather conditions** - especially important for exterior work\n5. **Note any issues** - photograph problems before fixing them\n\nWould you like more specific guidance on any of these points?";
    }

    if (lowerMessage.includes('dispute') || lowerMessage.includes('claim')) {
      return "For dispute resolution, here's what you need:\n\n1. **Chronological timeline** - all dated entries showing work progression\n2. **GPS-verified photos** - proves you were on-site when claimed\n3. **Weather records** - explains any delays\n4. **Communication logs** - emails, messages with client\n5. **Change order documentation** - any scope changes\n\nProJob Shield's PDF reports compile all this automatically. Would you like help generating a dispute report?";
    }

    if (lowerMessage.includes('change order') || lowerMessage.includes('scope')) {
      return "Change orders are critical for protecting your business:\n\n1. **Document immediately** - capture the request in writing\n2. **Get written approval** - before starting additional work\n3. **Photo the original scope** - show what was initially planned\n4. **Track additional costs** - materials, labor, time\n5. **Update the contract** - formal change order document\n\nAlways get client sign-off before proceeding with changes!";
    }

    if (lowerMessage.includes('safety') || lowerMessage.includes('osha')) {
      return "Safety compliance is essential:\n\n1. **Daily safety checklists** - document completion\n2. **PPE verification** - photo evidence of proper equipment\n3. **Hazard identification** - document and address issues\n4. **Training records** - keep certifications current\n5. **Incident reports** - document any accidents immediately\n\nProJob Shield's Safety Checklists feature helps you stay compliant!";
    }

    if (lowerMessage.includes('payment') || lowerMessage.includes('invoice')) {
      return "To ensure timely payments:\n\n1. **Document milestones** - photo proof of completed phases\n2. **Get sign-offs** - client approval at each stage\n3. **Track materials** - receipts and delivery photos\n4. **Progress reports** - regular updates to clients\n5. **Clear contracts** - payment terms spelled out\n\nWith ProJob Shield documentation, you have proof if payment disputes arise!";
    }

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return "Hello! I'm here to help with your construction project questions. What would you like to know about?\n\n• Documentation best practices\n• Dispute resolution\n• Project management\n• Safety compliance\n• Payment protection";
    }

    return "That's a great question! Here are some general tips:\n\n1. **Document everything** - photos, notes, timestamps\n2. **Communicate in writing** - keep records of all discussions\n3. **Use ProJob Shield features** - GPS verification, weather logging, PDF reports\n4. **Stay organized** - consistent naming and filing\n\nCould you be more specific about what you're trying to accomplish? I can provide more targeted advice!";
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getAIResponse(input),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    setTimeout(() => handleSend(), 100);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 w-96 h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden z-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <SparklesIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">AI Assistant</h3>
            <p className="text-purple-200 text-xs">Powered by ProJob Shield</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white/20 rounded-lg transition-colors"
        >
          <XIcon className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <p className="text-sm whitespace-pre-line">{message.content}</p>
              <p
                className={`text-xs mt-1 ${
                  message.role === 'user' ? 'text-blue-200' : 'text-gray-400'
                }`}
              >
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-500 mb-2">Quick questions:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickQuestion(question)}
                className="text-xs px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full hover:bg-purple-100 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything..."
            className="flex-1 px-4 py-3 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Floating AI Button Component
export const AIAssistantButton: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-4 right-4 w-14 h-14 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all flex items-center justify-center z-40 group"
    >
      <SparklesIcon className="w-7 h-7 text-white" />
      <span className="absolute right-full mr-3 px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        AI Assistant
      </span>
    </button>
  );
};

export default AIAssistantWidget;
