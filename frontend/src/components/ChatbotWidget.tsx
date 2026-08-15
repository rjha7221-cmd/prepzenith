'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { X, Send, Sparkles, GraduationCap, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatbotWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat logs
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isOpen]);

  // Listen to global open event
  useEffect(() => {
    const openChat = () => setIsOpen(true);
    window.addEventListener('open-support-chat', openChat);
    return () => window.removeEventListener('open-support-chat', openChat);
  }, []);

  // Load welcome greeting on mount if history is empty
  useEffect(() => {
    if (isOpen && history.length === 0) {
      setHistory([
        {
          role: 'assistant',
          content: `Hi ${user?.fullName || 'there'}! I am the PrepZenith Coach, your personal placement mentor. Ask me anything about DSA, resume optimizations, mock interview guidelines, or company hiring processes!`
        }
      ]);
    }
  }, [isOpen, user]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userText = textToSend;
    setMessage('');
    setHistory(prev => [...prev, { role: 'user', content: userText }]);
    setLoading(true);

    try {
      const response = await api.post('/chat', {
        message: userText,
        history
      });
      setHistory(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
    } catch (error) {
      console.error("Chat error:", error);
      setHistory(prev => [
        ...prev, 
        { role: 'assistant', content: "Sorry, I am facing a network connection issue. Make sure the backend server is running!" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setHistory([
      {
        role: 'assistant',
        content: `Hi ${user?.fullName || 'there'}! I am the PrepZenith Coach, your personal placement mentor. Ask me anything about DSA, resume optimizations, mock interview guidelines, or company hiring processes!`
      }
    ]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(message);
  };

  // Only show chatbot if user is logged in
  if (!user) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="w-[340px] sm:w-[380px] h-[480px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col mb-4 backdrop-blur-xl transition-all duration-300 transform scale-100 origin-bottom-right">
          {/* Header */}
          <div className="bg-slate-950 border-b border-slate-850 px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ChatbotLogo className="w-8 h-8" active={isOpen} />
              <div>
                <motion.h4 
                  animate={{ 
                    textShadow: [
                      "0 0 2px rgba(99, 102, 241, 0.2)",
                      "0 0 8px rgba(99, 102, 241, 0.5)",
                      "0 0 2px rgba(99, 102, 241, 0.2)"
                    ] 
                  }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                  className="text-xs font-black text-slate-200 flex items-center gap-1 uppercase tracking-wider"
                >
                  PrepZenith Coach <Sparkles className="h-3 w-3 text-indigo-400" />
                </motion.h4>
                <p className="text-[9px] text-emerald-400 font-semibold uppercase tracking-wider">Placement Mentor • Online</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {history.length > 1 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Clear Chat History"
                  className="text-slate-400 hover:text-red-400 p-1.5 hover:bg-slate-900 rounded-lg transition-all flex items-center justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-200 p-1.5 hover:bg-slate-900 rounded-lg transition-all flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Chat area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[320px]">
            {history.map((msg, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}
              >
                {msg.role === 'assistant' && (
                  <ChatbotLogo className="w-6 h-6" active={false} />
                )}
                <div className={`px-3.5 py-2.5 rounded-2xl text-[11px] leading-relaxed max-w-[80%] whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-950 border border-slate-850 text-slate-200 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-start gap-2.5">
                <ChatbotLogo className="w-6 h-6" active={true} />
                <div className="bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-2xl rounded-tl-none text-[11px] text-slate-400 italic flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick recommendations options */}
          {history.length <= 1 && !loading && (
            <div className="px-5 pb-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleSendMessage("Give me resume ATS optimization tips")}
                className="text-[9px] font-semibold bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-450 hover:text-slate-200 px-2.5 py-1 rounded-full transition-all"
              >
                📝 Resume ATS Tips
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage("How do I prepare for HR interview rounds?")}
                className="text-[9px] font-semibold bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-450 hover:text-slate-200 px-2.5 py-1 rounded-full transition-all"
              >
                🤝 HR Interview Tips
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage("Recommend a 4-month DSA roadmap")}
                className="text-[9px] font-semibold bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-450 hover:text-slate-200 px-2.5 py-1 rounded-full transition-all"
              >
                🎯 DSA Roadmap
              </button>
            </div>
          )}

          {/* Input Form */}
          <div className="bg-slate-950 border-t border-slate-850 p-3">
            <form onSubmit={handleFormSubmit} className="flex gap-2 items-center">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask ZenithBot something..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500 text-slate-100 text-xs transition-all placeholder:text-slate-500"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!message.trim() || loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 text-white rounded-xl p-2.5 transition-all shrink-0 cursor-pointer"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Trigger Bubble Button (Saathi Agent style) */}
      <div className="relative flex flex-col items-end">
        {/* "✦ Ask" Tooltip Pill */}
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-2 bg-indigo-950/90 border border-indigo-800/50 text-indigo-200 font-extrabold text-[11px] px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer z-10 hover:bg-indigo-900/60 transition-colors"
            onClick={() => setIsOpen(true)}
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            <span className="text-indigo-400 font-black">✦</span>
            <span>Ask</span>
          </motion.div>
        )}

        {/* Circular Avatar Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-b from-indigo-600 to-indigo-950 border-2 border-indigo-500/50 shadow-2xl flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 relative overflow-visible"
          title="Chat with AI Coach"
        >
          {isOpen ? (
            <X className="h-6 w-6 text-white" />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-b from-indigo-900 to-indigo-955 flex items-center justify-center overflow-hidden">
              <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 35C10 30 14 28 20 28C26 28 30 30 30 35" fill="#38bdf8" />
                <circle cx="20" cy="20" r="7.5" fill="#ffedd5" />
                <path d="M12.5 20C12.5 15 15.5 12.5 20 12.5C24.5 12.5 27.5 15 27.5 20C27.5 16 26 13.5 20 13.5C14 13.5 12.5 16 12.5 20Z" fill="#7c2d12" />
                <path d="M13.5 18C16 14.5 20 14.5 20 14.5C20 14.5 24 14.5 26.5 18C25 15.5 22 15 20 15C18 15 15 15.5 13.5 18Z" fill="#7c2d12" />
                <circle cx="17.5" cy="19.5" r="1.2" fill="#1e293b" />
                <circle cx="22.5" cy="19.5" r="1.2" fill="#1e293b" />
                <path d="M17.5 22.2C18.2 23.2 21.8 23.2 22.5 22.2" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M12.5 20C12.5 14 15 11.5 20 11.5C25 11.5 27.5 14 27.5 20" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <rect x="11" y="18" width="2" height="4.5" rx="1" fill="#ffffff" />
                <rect x="27" y="18" width="2" height="4.5" rx="1" fill="#ffffff" />
                <path d="M27.5 21C26.5 24 24 25 22.5 24" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
                <circle cx="22" cy="24" r="0.8" fill="#ffffff" />
              </svg>
            </div>
          )}

          {/* Green Online status badge */}
          {!isOpen && (
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center shadow-md">
              <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

export function ChatbotLogo({ className = "h-5 w-5", active = true }: { className?: string; active?: boolean }) {
  return (
    <div className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-550 to-pink-500 p-1 shadow-md shadow-indigo-500/10 overflow-hidden shrink-0 ${className}`}>
      <motion.div
        animate={active ? { opacity: [0.15, 0.35, 0.15] } : { opacity: 0.15 }}
        transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
        className="absolute inset-0 bg-white"
      />
      <svg className="w-full h-full text-white z-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="6" width="16" height="12" rx="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <rect x="2" y="10" width="2" height="4" rx="0.5" fill="currentColor"/>
        <rect x="20" y="10" width="2" height="4" rx="0.5" fill="currentColor"/>
        <path d="M12 6V3M12 3C12.5 3 13 2.5 13 2C13 1.5 12.5 1 12 1C11.5 1 11 1.5 11 2C11 2.5 11.5 3 12 3Z" fill="currentColor" stroke="currentColor" strokeWidth="1"/>
        <motion.ellipse
          cx="9"
          cy="12"
          rx="1.5"
          ry="1.5"
          fill="#22d3ee"
          animate={active ? { scaleY: [1, 1, 1, 0.1, 1, 1, 1] } : {}}
          transition={{ repeat: Infinity, duration: 4.0, ease: "easeInOut" }}
        />
        <motion.ellipse
          cx="15"
          cy="12"
          rx="1.5"
          ry="1.5"
          fill="#22d3ee"
          animate={active ? { scaleY: [1, 1, 1, 0.1, 1, 1, 1] } : {}}
          transition={{ repeat: Infinity, duration: 4.0, ease: "easeInOut" }}
        />
        <path d="M9 15C10 16 14 16 15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </div>
  );
}
