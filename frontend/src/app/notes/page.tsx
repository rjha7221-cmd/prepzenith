'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Clock, 
  FolderOpen, 
  Trash2, 
  Plus, 
  CheckSquare, 
  AlertOctagon, 
  FileText,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: 'notes' | 'revision' | 'mistakes';
  date: string;
  completed?: boolean;
}

export default function NotesPage() {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState('');
  const [activeCategory, setActiveCategory] = useState<'notes' | 'revision' | 'mistakes'>('notes');
  
  // Note Form states
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  
  const [notes, setNotes] = useState<NoteItem[]>([]);

  // AI Summarizer states
  const [summarizing, setSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const handleGenerateSummary = () => {
    if (notes.length === 0) {
      alert("Please add some notes or mistakes first to compile a summary!");
      return;
    }
    setSummarizing(true);
    setAiSummary(null);
    setTimeout(() => {
      setAiSummary(
        `💡 AI placement key takeaways:\n` +
        `• Focus: base cases (N=0,1) prevent stack overflow during recursion.\n` +
        `• System Design: prioritize event-driven patterns like Kafka pub-sub.\n` +
        `• Behaviour: limit introduction script to 90 seconds emphasizing technical competencies.`
      );
      setSummarizing(false);
    }, 1200);
  };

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

  // Load existing notes
  useEffect(() => {
    const saved = localStorage.getItem('placemint_interview_notes');
    if (saved) {
      setNotes(JSON.parse(saved));
    } else {
      // Default placeholder notes
      const defaults: NoteItem[] = [
        {
          id: '1',
          title: 'Forgot base case checking in Dynamic Programming',
          content: 'Always double-check base conditions for N=0 and N=1 in recursive DP frameworks to prevent stack overflows.',
          category: 'mistakes',
          date: '2026-07-09'
        },
        {
          id: '2',
          title: 'Review System Design Microservice Patterns',
          content: 'Revise event-driven pub-sub systems, Kafka clustering configurations, and database sharding protocols.',
          category: 'revision',
          date: '2026-07-08',
          completed: false
        },
        {
          id: '3',
          title: 'Self-Introduction Speech Pacing',
          content: 'Keep self-introduction under 90 seconds. Focus on project impacts and technical stack competencies instead of class percentages.',
          category: 'notes',
          date: '2026-07-10'
        }
      ];
      setNotes(defaults);
      localStorage.setItem('placemint_interview_notes', JSON.stringify(defaults));
    }
  }, []);

  const saveNotesToLocal = (newNotes: NoteItem[]) => {
    setNotes(newNotes);
    localStorage.setItem('placemint_interview_notes', JSON.stringify(newNotes));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    const newNote: NoteItem = {
      id: Date.now().toString(),
      title: noteTitle.trim(),
      content: noteContent.trim(),
      category: activeCategory,
      date: new Date().toISOString().split('T')[0]
    };

    const updated = [newNote, ...notes];
    saveNotesToLocal(updated);
    
    // Reset Form
    setNoteTitle('');
    setNoteContent('');
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    saveNotesToLocal(updated);
  };

  const toggleChecklistCompleted = (id: string) => {
    const updated = notes.map(n => {
      if (n.id === id) {
        return { ...n, completed: !n.completed };
      }
      return n;
    });
    saveNotesToLocal(updated);
  };

  const filteredNotes = notes.filter(n => n.category === activeCategory);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      {/* Sticky isolated Back Header */}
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

      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <main className="flex-1 space-y-6 overflow-y-auto pb-12">
          
          {/* Sub Header Title Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                NOTES | Self Review Journals
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xs">
              Keep personal logs of placement mock errors, custom study logs, and revision checksheets.
            </p>
          </div>

          {/* Graphic Banner */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-2xl overflow-hidden h-40 border border-slate-800 bg-slate-900/60 shadow-xl group"
          >
            <img 
              src="/notes_journal_banner.png" 
              alt="Notes Journal Banner" 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-all duration-700 pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex items-end p-6">
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block font-bold">REVISION LOGS</span>
                <h2 className="text-lg font-black text-slate-200 uppercase tracking-tight">Personal Placement Diary & Mistakes Log</h2>
              </div>
            </div>
          </motion.div>

          {/* Navigation Category Buttons */}
          <div className="flex bg-slate-900 border border-slate-850 p-1.5 rounded-2xl max-w-lg">
            <button
              onClick={() => setActiveCategory('notes')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeCategory === 'notes'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="h-4 w-4" />
              General Notes
            </button>
            <button
              onClick={() => setActiveCategory('revision')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeCategory === 'revision'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CheckSquare className="h-4 w-4" />
              Revision Checklist
            </button>
            <button
              onClick={() => setActiveCategory('mistakes')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeCategory === 'mistakes'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <AlertOctagon className="h-4 w-4" />
              Mistakes Log
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Note taking Form (Left 4/12 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-indigo-500/20 transition-all shadow-xl relative overflow-hidden group">
                <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/5 to-violet-600/5 rounded-2xl opacity-100 pointer-events-none" />
                
                <div className="space-y-1 relative z-10">
                  <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block font-bold">ADD RECORD ENTRY</span>
                  <h3 className="text-sm font-bold text-slate-200">
                    Write {activeCategory === 'notes' ? 'Note' : activeCategory === 'revision' ? 'Checklist Item' : 'Placement Mistake'}
                  </h3>
                </div>

                <form onSubmit={handleAddNote} className="space-y-4 relative z-10">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Title</label>
                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder={activeCategory === 'notes' ? 'e.g. DSA Base Cases' : activeCategory === 'revision' ? 'e.g. Master DP Subproblems' : 'e.g. Forgot edge constraints'}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Content details</label>
                    <textarea
                      rows={4}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Write core description details here..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Plus className="h-4 w-4" />
                    Save Note
                  </button>
                </form>
              </div>
            </div>

            {/* Notes output panel list (Right 8/12 cols) */}
            <div className="lg:col-span-8 flex flex-col justify-start space-y-4">
              
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Saved {activeCategory} List ({filteredNotes.length})
              </div>

              {/* AI Summaries Control card */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl text-left">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    AI Preparation Summary
                  </h3>
                  <button
                    onClick={handleGenerateSummary}
                    disabled={summarizing}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 text-white font-bold text-[9px] uppercase tracking-wider rounded-lg transition-all shadow cursor-pointer"
                  >
                    {summarizing ? "Analyzing..." : "Compile AI Summary"}
                  </button>
                </div>

                {aiSummary && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-950 p-4 border border-indigo-500/10 rounded-xl font-sans text-xs text-slate-350 leading-relaxed whitespace-pre-line border-dashed"
                  >
                    {aiSummary}
                  </motion.div>
                )}
              </div>

              {filteredNotes.length === 0 ? (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
                  <FolderOpen className="h-12 w-12 text-slate-600" />
                  <div className="space-y-1.5 max-w-sm">
                    <h4 className="font-bold text-slate-200 text-sm">No items found</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                      Write down your notes, revision tasks, or mistakes using the left panel form to build your learning log.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {filteredNotes.map((note) => (
                      <motion.div
                        key={note.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        whileHover={{ scale: 1.02 }}
                        className={`bg-slate-900/60 border rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-500/25 transition-all shadow-md group relative overflow-hidden cursor-default ${
                          note.category === 'mistakes'
                            ? 'border-red-950 bg-red-950/5'
                            : note.category === 'revision'
                              ? 'border-cyan-950 bg-cyan-950/5'
                              : 'border-slate-800/80 bg-slate-900/60'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex items-start gap-2.5">
                              {note.category === 'revision' && (
                                <input
                                  type="checkbox"
                                  checked={note.completed || false}
                                  onChange={() => toggleChecklistCompleted(note.id)}
                                  className="mt-0.5 rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0 focus:ring-offset-0 h-4 w-4 shrink-0 cursor-pointer"
                                />
                              )}
                              <div>
                                <h4 className={`text-xs font-bold text-slate-200 leading-snug ${note.completed ? 'line-through text-slate-500 font-semibold' : ''}`}>
                                  {note.title}
                                </h4>
                                <span className="text-[9px] text-slate-505 font-bold block mt-0.5 uppercase tracking-wider">{note.date}</span>
                              </div>
                            </div>

                            <button
                              onClick={() => handleDeleteNote(note.id)}
                              className="p-1 text-slate-500 hover:text-red-400 hover:bg-slate-955/60 rounded transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                              title="Delete log"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className={`text-[11px] text-slate-400 leading-relaxed ${note.completed ? 'line-through text-slate-650' : ''}`}>
                            {note.content}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
