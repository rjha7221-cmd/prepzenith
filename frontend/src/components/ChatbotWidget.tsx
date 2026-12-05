'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { X, Send, Sparkles, Trash2, Maximize2, Minimize2, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-500/15 text-indigo-300 font-mono text-[11.5px] border border-indigo-500/20"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  // Split fenced code blocks first
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-[13px] leading-[1.6] tracking-[-0.005em]" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3).replace(/^[a-zA-Z]+\n/, '');
          return (
            <pre
              key={segIdx}
              className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto text-[11.5px] font-mono text-emerald-300 leading-relaxed my-1.5"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = segment.split('\n');
        return (
          <div key={segIdx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lineIdx} className="h-1" />;

              // Headings (###, ##, #)
              if (/^#{1,3}\s+/.test(trimmed)) {
                const headingText = trimmed.replace(/^#{1,3}\s+/, '');
                return (
                  <div key={lineIdx} className="font-bold text-[13.5px] text-indigo-300 pt-1">
                    {renderInlineMarkdown(headingText)}
                  </div>
                );
              }

              // Blockquote
              if (trimmed.startsWith('> ')) {
                return (
                  <div
                    key={lineIdx}
                    className="border-l-2 border-indigo-500 bg-indigo-500/10 pl-3 py-1.5 pr-2 rounded-r-lg text-[12px] text-indigo-200"
                  >
                    {renderInlineMarkdown(trimmed.slice(2))}
                  </div>
                );
              }

              // Bullet lists (*, -, •)
              if (/^(\*|-|•)\s+/.test(trimmed)) {
                const itemText = trimmed.replace(/^(\*|-|•)\s+/, '');
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-indigo-400 font-bold mt-0.5 shrink-0">•</span>
                    <span className="flex-1">{renderInlineMarkdown(itemText)}</span>
                  </div>
                );
              }

              // Numbered lists (1. ...)
              const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
              if (numMatch) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-indigo-400 font-extrabold text-[12px] mt-0.5 shrink-0">{numMatch[1]}</span>
                    <span className="flex-1">{renderInlineMarkdown(numMatch[2])}</span>
                  </div>
                );
              }

              return <p key={lineIdx}>{renderInlineMarkdown(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function ChatbotWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isOpen, loading]);

  useEffect(() => {
    const openChat = () => setIsOpen(true);
    window.addEventListener('open-support-chat', openChat);
    return () => window.removeEventListener('open-support-chat', openChat);
  }, []);

  useEffect(() => {
    if (isOpen && history.length === 0) {
      setHistory([
        {
          role: 'assistant',
          content: `Hi **${user?.fullName || 'there'}**! I am **ZenithBot**, your PrepZenith AI Placement Coach. Ask me anything about Python, DSA, resume ATS optimization, or interview preparation!`
        }
      ]);
    }
  }, [isOpen, user]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userText = textToSend.trim();
    setMessage('');
    const currentHistory = [...history];
    setHistory(prev => [...prev, { role: 'user', content: userText }]);
    setLoading(true);

    try {
      const response = await api.post('/chat', {
        message: userText,
        history: currentHistory
      });
      setHistory(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
    } catch (error) {
      console.error("Chat error:", error);
      setHistory(prev => [
        ...prev,
        { role: 'assistant', content: "Sorry, I am having trouble reaching the AI server right now. Please try again in a few seconds!" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const handleClearChat = () => {
    setHistory([
      {
        role: 'assistant',
        content: `Hi **${user?.fullName || 'there'}**! I am **ZenithBot**, your PrepZenith AI Placement Coach. Ask me anything about Python, DSA, resume ATS optimization, or interview preparation!`
      }
    ]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(message);
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className={`${
              isExpanded
                ? 'w-[92vw] sm:w-[520px] h-[78vh] sm:h-[640px]'
                : 'w-[92vw] sm:w-[410px] h-[530px]'
            } bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col mb-4 backdrop-blur-xl transition-all duration-300`}
          >
            {/* Header */}
            <div className="bg-slate-950 border-b border-slate-850 px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <ChatbotLogo className="w-9 h-9" active={isOpen} />
                <div>
                  <h4
                    className="text-xs font-extrabold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider"
                    style={{ fontFamily: 'var(--font-sora), Sora, sans-serif' }}
                  >
                    PrepZenith Coach <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  </h4>
                  <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Groq AI Mentor • Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  title={isExpanded ? "Compact View" : "Expand Chat"}
                  className="hidden sm:flex text-slate-400 hover:text-slate-200 p-1.5 hover:bg-slate-900 rounded-lg transition-all items-center justify-center cursor-pointer"
                >
                  {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </button>
                {history.length > 1 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="Clear Chat History"
                    className="text-slate-400 hover:text-red-400 p-1.5 hover:bg-slate-900 rounded-lg transition-all flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-slate-400 hover:text-slate-200 p-1.5 hover:bg-slate-900 rounded-lg transition-all flex items-center justify-center cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
              {history.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}
                >
                  {msg.role === 'assistant' && (
                    <ChatbotLogo className="w-7 h-7 mt-0.5" active={false} />
                  )}
                  <div className={`group relative px-4 py-3 rounded-2xl max-w-[85%] shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-indigo-600 to-blue-600 text-white rounded-tr-sm text-[13px] leading-relaxed font-medium'
                      : 'bg-slate-950 border border-slate-850 text-slate-200 rounded-tl-sm'
                  }`}>
                    {msg.role === 'user' ? (
                      <span>{msg.content}</span>
                    ) : (
                      <>
                        <FormattedMessage content={msg.content} />
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.content, idx)}
                          className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-indigo-400 transition-colors cursor-pointer"
                          title="Copy answer"
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex items-start gap-2.5">
                  <ChatbotLogo className="w-7 h-7" active={true} />
                  <div className="bg-slate-950 border border-slate-850 px-4 py-3 rounded-2xl rounded-tl-sm text-xs text-slate-400 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.18s]" />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.36s]" />
                    <span className="ml-1 text-[11px] font-medium text-slate-400">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            {history.length <= 1 && !loading && (
              <div className="px-4 pb-3 flex flex-wrap gap-1.5 shrink-0">
                {[
                  { label: "🐍 Python Prep Plan", prompt: "Give me a structured Python placement preparation plan" },
                  { label: "📝 Resume ATS Tips", prompt: "Give me resume ATS optimization tips" },
                  { label: "🤝 HR Interview Tips", prompt: "How do I prepare for HR interview rounds?" },
                  { label: "🎯 DSA Roadmap", prompt: "Recommend a 4-month DSA roadmap" },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleSendMessage(chip.prompt)}
                    className="text-[11px] font-semibold bg-slate-950 hover:bg-indigo-600/15 border border-slate-800 hover:border-indigo-500/40 text-slate-300 hover:text-indigo-300 px-3 py-1.5 rounded-full transition-all cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <div className="bg-slate-950 border-t border-slate-850 p-3.5 shrink-0">
              <form onSubmit={handleFormSubmit} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask ZenithBot anything..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-slate-100 text-[13px] transition-all placeholder:text-slate-500"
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Bubble */}
      <div className="relative flex flex-col items-end">
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-2 bg-indigo-950/90 border border-indigo-800/50 text-indigo-200 font-extrabold text-[11px] px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer z-10 hover:bg-indigo-900/60 transition-colors"
            onClick={() => setIsOpen(true)}
            style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}
          >
            <span className="text-indigo-400 font-black">✦</span>
            <span>Ask AI Coach</span>
          </motion.div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-b from-indigo-600 to-indigo-950 border-2 border-indigo-500/50 shadow-2xl flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 relative overflow-visible"
          title="Chat with AI Coach"
        >
          {isOpen ? (
            <X className="h-6 w-6 text-white" />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-b from-indigo-900 to-indigo-950 flex items-center justify-center overflow-hidden">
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
    <div className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-1 shadow-md shadow-indigo-500/10 overflow-hidden shrink-0 ${className}`}>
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
