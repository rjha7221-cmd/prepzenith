'use client';

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import PageTransition from '../../components/PageTransition';
import { 
  Terminal, 
  Play, 
  Send, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  Code,
  List,
  Sparkles,
  Info,
  Star,
  Search,
  ArrowLeft,
  BookOpen
} from 'lucide-react';

export default function CodingPage() {
  const { user, refreshProfile } = useAuth();
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'dashboard' | 'workspace'>('dashboard');

  // Dashboard filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    const saved = localStorage.getItem('placemint_coding_bookmarks');
    if (saved) {
      setBookmarks(JSON.parse(saved));
    }
  }, []);

  const toggleBookmark = (qId: string) => {
    const saved = localStorage.getItem('placemint_coding_bookmarks');
    let current = saved ? JSON.parse(saved) : [];
    let updated;
    if (current.includes(qId)) {
      updated = current.filter((id: string) => id !== qId);
    } else {
      updated = [...current, qId];
    }
    setBookmarks(updated);
    localStorage.setItem('placemint_coding_bookmarks', JSON.stringify(updated));
  };

  // Questions and active selection
  const [questions, setQuestions] = useState<any[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<any>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(true);

  // Coding workspace states
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  
  // Running/Submitting states
  const [executing, setExecuting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submitResult, setSubmitResult] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState('');
  const [consoleTab, setConsoleTab] = useState<'testcase' | 'result'>('testcase');
  const [customInput, setCustomInput] = useState('');

  // Update clock dynamically
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      setCurrentTime(`${dateStr} | ${timeStr}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Load all coding questions
  useEffect(() => {
    async function loadQuestions() {
      let queryId = '';
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        queryId = params.get('id') || '';
      }

      try {
        const response = await api.get('/coding/questions');
        setQuestions(response.data);
        
        if (queryId) {
          const detailsResponse = await api.get(`/coding/questions/${queryId}`);
          const activeQ = detailsResponse.data;
          setActiveQuestion(activeQ);
          if (activeQ.test_cases && activeQ.test_cases.length > 0) {
            setCustomInput(activeQ.test_cases[0].input || '');
          }
          if (activeQ.base_code && activeQ.base_code[language]) {
            setCode(activeQ.base_code[language]);
          }
          setViewMode('workspace');
        } else {
          setViewMode('dashboard');
        }
      } catch (err) {
        console.error("Error loading questions:", err);
      } finally {
        setLoadingQuestions(false);
      }
    }
    loadQuestions();
  }, []);

  const getBoilerplate = (lang: string, q: any) => {
    if (q?.base_code && q.base_code[lang]) {
      return q.base_code[lang];
    }
    const cleanTitle = q?.title ? q.title.replace(/[^a-zA-Z0-9]/g, '') : 'solution';
    const functionName = cleanTitle.charAt(0).toLowerCase() + cleanTitle.slice(1);
    
    switch (lang) {
      case 'python':
        return `def ${functionName}():\n    # Write your python code here\n    pass\n`;
      case 'cpp':
        return `#include <iostream>\nusing namespace std;\n\nclass Solution {\npublic:\n    void ${functionName}() {\n        // Write your C++ code here\n    }\n};\n`;
      case 'java':
        return `import java.util.*;\n\nclass Solution {\n    public static void main(String[] args) {\n        // Write your Java code here\n    }\n}\n`;
      default:
        return `function ${functionName}() {\n  // Write your JavaScript code here\n}\n`;
    }
  };

  // Update boilerplate when language changes
  useEffect(() => {
    if (activeQuestion) {
      setCode(getBoilerplate(language, activeQuestion));
      setRunResult(null);
      setSubmitResult(null);
    }
  }, [language, activeQuestion]);

  const handleSelectQuestion = async (qId: string) => {
    setRunResult(null);
    setSubmitResult(null);
    setConsoleTab('testcase');
    try {
      const response = await api.get(`/coding/questions/${qId}`);
      setActiveQuestion(response.data);
      if (response.data.test_cases && response.data.test_cases.length > 0) {
        setCustomInput(response.data.test_cases[0].input || '');
      } else {
        setCustomInput('');
      }
      setViewMode('workspace');
      
      // Update URL query parameters
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('id', qId);
        window.history.pushState({}, '', url.toString());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBackToDashboard = () => {
    setViewMode('dashboard');
    setActiveQuestion(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('id');
      window.history.pushState({}, '', url.toString());
    }
  };

  const handleRunCode = async () => {
    if (executing || submitting) return;
    setExecuting(true);
    setRunResult(null);
    setSubmitResult(null);
    setConsoleTab('result');

    try {
      const response = await api.post('/coding/run', {
        code,
        language,
        input: customInput
      });
      setRunResult(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmitCode = async () => {
    if (executing || submitting) return;
    setSubmitting(true);
    setRunResult(null);
    setSubmitResult(null);
    setConsoleTab('result');

    try {
      const response = await api.post('/coding/submit', {
        questionId: activeQuestion.id,
        code,
        language
      });
      setSubmitResult(response.data);
      if (response.data.status === 'Accepted') {
        refreshProfile(); // Refresh coins/level/XP
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const getLineNumbers = () => {
    const lines = code.split('\n').length;
    return Array.from({ length: Math.max(15, lines) }, (_, i) => i + 1).join('\n');
  };

  // Get categories for dashboard sidebar
  const categories = ['All', ...Array.from(new Set(questions.map(q => q.category)))];

  // Filter questions for dashboard display
  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff = difficultyFilter === 'All' || q.difficulty === difficultyFilter;
    const matchesCat = categoryFilter === 'All' || q.category === categoryFilter;
    return matchesSearch && matchesDiff && matchesCat;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      {/* Sticky isolated Back Header */}
      {viewMode === 'dashboard' && (
        <header className="bg-slate-950 border-b border-slate-850 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shrink-0">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-all bg-slate-900 border border-slate-805 px-3 py-1.5 rounded-xl cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sahi Hai Placement Suite</span>
        </header>
      )}

      <PageTransition>
        {viewMode === 'dashboard' ? (
          <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <main className="flex-1 space-y-6 flex flex-col justify-between pb-12">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
                <div className="space-y-1">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                    CODING ARENA | SDE Placement Challenges
                  </h1>
                  <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                    <Clock className="h-3.5 w-3.5" />
                    {currentTime || 'LOADING DATE & TIME...'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-extrabold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full uppercase tracking-wider">
                    {questions.length} Coding Problems Active
                  </span>
                </div>
              </div>

              {/* Visual Coding Hero Banner */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="relative rounded-3xl overflow-hidden h-36 border border-slate-800/80 shadow-xl group"
              >
                <img
                  src="/dashboard_mockup.png"
                  alt="Coding Arena"
                  className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent flex items-end justify-between p-5">
                  <div>
                    <span className="text-[9px] font-extrabold text-cyan-400 uppercase tracking-widest block">100+ DSA PROBLEMS • JS, PYTHON, C++, JAVA</span>
                    <h2 className="text-base font-black text-white uppercase tracking-tight">Practice Company-Grade Algorithms & Earn XP</h2>
                  </div>
                </div>
              </motion.div>

              {/* Stats & Search Panel */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-stretch">
                <div className="md:col-span-3 bg-slate-900/60 border border-slate-800/80 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-xl">
                  {/* Search box */}
                  <div className="relative flex-1 w-full">
                    <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search questions by title or keyword..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-xs transition-all placeholder:text-slate-655"
                    />
                  </div>

                  {/* Difficulty Selector */}
                  <div className="flex gap-1.5 shrink-0 bg-slate-950 p-1.5 rounded-xl border border-slate-850 w-full md:w-auto">
                    {(['All', 'Easy', 'Medium', 'Hard'] as const).map(diff => (
                      <button
                        key={diff}
                        onClick={() => setDifficultyFilter(diff)}
                        className={`flex-1 md:flex-initial px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-widest transition-all cursor-pointer ${
                          difficultyFilter === diff
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Score Stats card */}
                <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-center shadow-xl">
                  <div className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest">Your Code Standing</div>
                  <div className="text-xl font-black text-slate-200 mt-1">{user?.xpPoints || 0} XP Points</div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase mt-0.5">Rank: Placement Ready</div>
                </div>
              </div>

              {/* Main List Section */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch flex-1">
                {/* Category filters */}
                <div className="lg:col-span-1 bg-slate-900/60 border border-slate-800/80 p-4 rounded-2xl space-y-3 shadow-xl">
                  <h3 className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center gap-2">
                    <List className="h-4.5 w-4.5 text-indigo-400" />
                    Categories
                  </h3>
                  <div className="flex flex-col gap-1">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setCategoryFilter(cat)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all font-semibold cursor-pointer border ${
                          categoryFilter === cat
                            ? 'bg-indigo-600/10 border-indigo-500/35 text-indigo-400'
                            : 'border-transparent text-slate-400 hover:bg-slate-950/40 hover:text-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {bookmarks.length > 0 && (
                    <div className="pt-4 border-t border-slate-855 space-y-2">
                      <h4 className="text-[10px] font-extrabold text-yellow-500 uppercase tracking-widest flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-yellow-500" /> Bookmarks
                      </h4>
                      <div className="flex flex-col gap-1">
                        {questions.filter(q => bookmarks.includes(q.id)).slice(0, 5).map(q => (
                          <button
                            key={q.id}
                            onClick={() => handleSelectQuestion(q.id)}
                            className="text-left text-[11px] text-slate-400 hover:text-slate-200 truncate cursor-pointer"
                          >
                            ★ {q.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Question List Grid */}
                <div className="lg:col-span-3 bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
                  <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
                    {loadingQuestions ? (
                      <div className="space-y-3 animate-pulse">
                        <div className="h-12 bg-slate-950 rounded-xl w-full border border-slate-850" />
                        <div className="h-12 bg-slate-950 rounded-xl w-full border border-slate-850" />
                        <div className="h-12 bg-slate-950 rounded-xl w-full border border-slate-850" />
                      </div>
                    ) : filteredQuestions.length === 0 ? (
                      <div className="text-center py-12 text-slate-500 text-xs font-semibold">
                        No coding challenges match your search filters.
                      </div>
                    ) : (
                      filteredQuestions.map((q) => (
                        <div
                          key={q.id}
                          className="bg-slate-950/40 p-4 border border-slate-850 hover:border-indigo-500/20 rounded-xl flex items-center justify-between gap-4 transition-all"
                        >
                          <div className="space-y-1 truncate">
                            <div className="flex items-center gap-2 truncate">
                              <span className="text-xs font-bold text-slate-200">{q.id.toUpperCase()}. {q.title}</span>
                              <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                                q.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                q.difficulty === 'Medium' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                                'bg-red-505/10 text-red-405 border border-red-505/20'
                              }`}>
                                {q.difficulty}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-550 font-medium block truncate max-w-sm">{q.category} • award {q.difficulty === 'Easy' ? '20' : '40'} XP</span>
                          </div>

                          <button
                            onClick={() => handleSelectQuestion(q.id)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] uppercase tracking-wider py-2 px-4 rounded-lg shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
                          >
                            Solve Challenge
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </main>
          </div>
        ) : (
          /* WORKSPACE MODE: Distraction-free splits */
          <div className="flex flex-col h-screen bg-slate-950">
            {/* Split workspace Header */}
            <header className="bg-slate-950 border-b border-slate-850 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBackToDashboard}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 border border-slate-805 text-slate-400 hover:text-white hover:bg-slate-850 transition-all cursor-pointer active:scale-95"
                  title="Back to Dashboard"
                >
                  <ArrowLeft className="h-4.5 w-4.5" />
                </button>
                <div className="space-y-0.5">
                  <h2 className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    {activeQuestion?.id.toUpperCase()}. {activeQuestion?.title}
                    <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                      activeQuestion?.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400' :
                      activeQuestion?.difficulty === 'Medium' ? 'bg-orange-500/10 text-orange-400' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {activeQuestion?.difficulty}
                    </span>
                  </h2>
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">{activeQuestion?.category}</span>
                </div>
              </div>

              {/* Language selection dropdown */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">Language:</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-slate-905 border border-slate-855 rounded-xl px-3.5 py-1.5 text-xs text-slate-350 focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                  <option value="java">Java</option>
                </select>
              </div>
            </header>

            {/* Split panes body */}
            <div className="flex-1 flex overflow-hidden min-h-0 bg-slate-955/20">
              
              {/* Left Pane: Question details */}
              <div className="w-1/2 border-r border-slate-850/80 flex flex-col overflow-y-auto p-6 space-y-5 scrollbar-thin">
                <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-indigo-400" />
                    Problem Description
                  </span>
                  <button
                    onClick={() => toggleBookmark(activeQuestion.id)}
                    className="p-1 rounded text-slate-500 hover:text-yellow-400 hover:bg-slate-900 transition-all cursor-pointer flex items-center justify-center"
                    title={bookmarks.includes(activeQuestion.id) ? "Remove Bookmark" : "Bookmark Question"}
                  >
                    <Star className={`h-4.5 w-4.5 ${bookmarks.includes(activeQuestion.id) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-500'}`} />
                  </button>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {activeQuestion?.description}
                </p>

                {/* Constraints if present */}
                <div className="bg-slate-900/30 border border-slate-900/80 p-4 rounded-xl space-y-1.5">
                  <div className="text-[9px] text-slate-505 font-extrabold uppercase tracking-widest">Challenge Guidelines</div>
                  <p className="text-[10px] text-slate-550 leading-relaxed">
                    Write optimized, modular code. Make sure that loops terminate cleanly and memory parameters do not exceed default JavaScript environment bounds.
                  </p>
                </div>

                {/* Example cases */}
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Examples</span>
                  {activeQuestion?.test_cases?.slice(0, 2).map((tc: any, i: number) => (
                    <div key={i} className="bg-slate-950 p-4 border border-slate-850 rounded-xl text-[10px] font-mono space-y-1 text-left">
                      <div><span className="text-slate-500 font-bold">Input:</span> {tc.input}</div>
                      <div><span className="text-slate-500 font-bold">Output:</span> {tc.output}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Pane: Code editor & compiler console splits */}
              <div className="w-1/2 flex flex-col overflow-hidden min-h-0">
                
                {/* Code editor workspace block */}
                <div className="flex-1 flex flex-col p-6 min-h-0">
                  <div className="flex justify-between items-center pb-2">
                    <span className="text-xs font-bold text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
                      <Code className="h-4 w-4 text-indigo-400" />
                      Editor Workspace
                    </span>
                  </div>

                  <div className="flex-1 flex bg-slate-950 font-mono text-[11px] leading-relaxed overflow-hidden relative border border-slate-850 rounded-xl focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/25 transition-all shadow-inner">
                    <pre className="py-4 px-3 text-slate-600 bg-slate-950 text-right select-none border-r border-slate-900 min-w-[2.5rem] overflow-hidden">
                      {getLineNumbers()}
                    </pre>
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="flex-1 bg-transparent py-4 px-3 outline-none resize-none text-slate-200 font-mono"
                      style={{ tabSize: 4 }}
                    />
                  </div>

                  {/* Actions row */}
                  <div className="flex justify-end gap-3 pt-3 shrink-0">
                    <button
                      onClick={handleRunCode}
                      disabled={executing || submitting}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all disabled:opacity-50 cursor-pointer active:scale-95"
                    >
                      <Play className="h-3.5 w-3.5 fill-slate-350 stroke-none" />
                      Run Code
                    </button>
                    <button
                      onClick={handleSubmitCode}
                      disabled={executing || submitting}
                      className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold text-white transition-all disabled:bg-indigo-800/40 shadow cursor-pointer active:scale-95"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit Code
                    </button>
                  </div>
                </div>

                {/* Compiler console output drawer block (bottom) */}
                <div className="h-1/3 border-t border-slate-850/80 p-6 flex flex-col space-y-3 overflow-hidden min-h-[160px] shrink-0 bg-slate-950/50">
                  <div className="flex border-b border-slate-850 gap-4 shrink-0">
                    <button
                      onClick={() => setConsoleTab('testcase')}
                      className={`pb-2 text-[10px] font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                        consoleTab === 'testcase'
                          ? 'border-indigo-500 text-indigo-400'
                          : 'border-transparent text-slate-500 hover:text-slate-350'
                      }`}
                    >
                      Custom Testcase
                    </button>
                    <button
                      onClick={() => setConsoleTab('result')}
                      className={`pb-2 text-[10px] font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                        consoleTab === 'result'
                          ? 'border-indigo-500 text-indigo-400'
                          : 'border-transparent text-slate-500 hover:text-slate-350'
                      }`}
                    >
                      Console Output
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto min-h-0">
                    {consoleTab === 'testcase' ? (
                      <div className="space-y-1.5 h-full">
                        <textarea
                          value={customInput}
                          onChange={(e) => setCustomInput(e.target.value)}
                          placeholder="e.g. [2, 7, 11, 15]"
                          className="w-full h-full bg-slate-950 border border-slate-850 rounded-xl p-3 font-mono text-[10px] text-slate-350 focus:outline-none focus:border-slate-800 resize-none"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {executing && <div className="text-[11px] text-slate-500 italic animate-pulse">Running compilation checks in sandboxed sandbox environment...</div>}
                        {submitting && <div className="text-[11px] text-slate-500 italic animate-pulse">Running code through full hidden test suite of placement database...</div>}

                        {!executing && !submitting && runResult && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase border ${
                                runResult.status === 'Accepted'
                                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                                  : 'bg-red-500/10 border-red-500/25 text-red-400'
                              }`}>
                                {runResult.status}
                              </span>
                              <span className="text-[9px] text-slate-500 font-bold uppercase">
                                Runtime: {runResult.time}ms • Memory: {runResult.memory}KB
                              </span>
                            </div>
                            <pre className="bg-slate-950 p-3 border border-slate-850 rounded-xl font-mono text-[9px] text-slate-350 whitespace-pre-wrap max-h-24 overflow-y-auto">
                              {runResult.stdout || runResult.stderr || 'No stdout logged.'}
                            </pre>
                          </div>
                        )}

                        {!executing && !submitting && submitResult && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded border flex items-center gap-1 ${
                                submitResult.status === 'Accepted'
                                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                                  : 'bg-red-500/10 border-red-500/25 text-red-400'
                              }`}>
                                {submitResult.status === 'Accepted' ? <CheckCircle className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                                {submitResult.status === 'Accepted' ? 'Accepted' : submitResult.status}
                              </span>
                              <span className="text-[9px] text-slate-500 font-bold uppercase">
                                Passed {submitResult.testCasesPassed} / {submitResult.totalTestCases} test cases
                              </span>
                            </div>
                            {submitResult.status === 'Accepted' && (
                              <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">
                                🎉 Solution accepted! Points awarded. Check other coding problems.
                              </p>
                            )}
                          </div>
                        )}

                        {!executing && !submitting && !runResult && !submitResult && (
                          <div className="text-center py-4 text-xs text-slate-655 font-medium">
                            No log record. Press "Run Code" or "Submit Code" to view sandbox compiler outcomes.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}
      </PageTransition>
    </div>
  );
}
