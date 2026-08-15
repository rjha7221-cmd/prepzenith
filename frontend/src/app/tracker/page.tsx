'use client';

import React, { useState, useEffect } from 'react';
import PageTransition from '../../components/PageTransition';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  Briefcase, 
  DollarSign, 
  Calendar,
  Sparkles,
  TrendingUp,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface JobApplication {
  id: string;
  company: string;
  role: string;
  salary: string;
  date: string;
  stage: 'Wishlist' | 'Applied' | 'OA' | 'Interview' | 'HR' | 'Offer' | 'Rejected';
}

const STAGES = ['Wishlist', 'Applied', 'OA', 'Interview', 'HR', 'Offer', 'Rejected'] as const;

export default function TrackerPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New job form states
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newSalary, setNewSalary] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newStage, setNewStage] = useState<typeof STAGES[number]>('Wishlist');

  // Load state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('placemint_job_applications');
    if (saved) {
      setApplications(JSON.parse(saved));
    } else {
      const defaultApps: JobApplication[] = [
        { id: '1', company: 'Google', role: 'Associate Data Analyst', salary: '₹12.5L/yr', date: '2026-07-10', stage: 'Applied' },
        { id: '2', company: 'Microsoft', role: 'Machine Learning Intern', salary: '₹60K/mo', date: '2026-07-12', stage: 'OA' },
        { id: '3', company: 'Amazon', role: 'Software Development Engineer', salary: '₹22L/yr', date: '2026-07-08', stage: 'Interview' },
        { id: '4', company: 'TCS', role: 'System Engineer', salary: '₹7.5L/yr', date: '2026-07-01', stage: 'Offer' }
      ];
      setApplications(defaultApps);
      localStorage.setItem('placemint_job_applications', JSON.stringify(defaultApps));
    }
  }, []);

  const saveToLocal = (updatedList: JobApplication[]) => {
    setApplications(updatedList);
    localStorage.setItem('placemint_job_applications', JSON.stringify(updatedList));
  };

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim()) return;

    const newApp: JobApplication = {
      id: Date.now().toString(),
      company: newCompany,
      role: newRole,
      salary: newSalary || 'Not specified',
      date: newDate || new Date().toISOString().split('T')[0],
      stage: newStage
    };

    const updated = [...applications, newApp];
    saveToLocal(updated);
    
    // Reset form
    setNewCompany('');
    setNewRole('');
    setNewSalary('');
    setNewDate('');
    setNewStage('Wishlist');
    setShowAddModal(false);
  };

  const handleDeleteJob = (id: string) => {
    const updated = applications.filter(app => app.id !== id);
    saveToLocal(updated);
  };

  const moveStage = (id: string, direction: 'left' | 'right') => {
    const updated = applications.map(app => {
      if (app.id === id) {
        const currentIndex = STAGES.indexOf(app.stage);
        let nextIndex = currentIndex;
        if (direction === 'left' && currentIndex > 0) nextIndex -= 1;
        if (direction === 'right' && currentIndex < STAGES.length - 1) nextIndex += 1;
        return { ...app, stage: STAGES[nextIndex] };
      }
      return app;
    });
    saveToLocal(updated);
  };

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
        <main className="flex-1 space-y-6 flex flex-col justify-between pb-12 overflow-x-hidden">
          
          {/* Header Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                JOB TRACKER | Kanban pipeline
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
                Track active corporate applications
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow cursor-pointer active:scale-95 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add application
            </button>
          </div>

          {/* Kanban Board Container (Scrollable) */}
          <div className="flex-1 overflow-x-auto pb-4 flex gap-4 items-stretch min-h-[450px]">
            {STAGES.map((colStage) => {
              const stageApps = applications.filter(app => app.stage === colStage);
              
              return (
                <div 
                  key={colStage} 
                  className="w-72 bg-slate-900/40 border border-slate-850/80 rounded-2xl p-4 flex flex-col gap-4 shrink-0 min-h-[420px]"
                >
                  {/* Column Header */}
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{colStage}</span>
                    <span className="text-[9px] font-extrabold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">{stageApps.length}</span>
                  </div>

                  {/* Cards stack */}
                  <div className="flex-1 space-y-3 overflow-y-auto max-h-[380px] scrollbar-thin">
                    <AnimatePresence>
                      {stageApps.map((app) => (
                        <motion.div
                          key={app.id}
                          layoutId={app.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-slate-950 p-4 border border-slate-850 hover:border-indigo-500/25 rounded-xl space-y-3 text-left group relative transition-all"
                        >
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-bold text-slate-200">{app.company}</h4>
                            <p className="text-[10px] text-slate-500 font-semibold">{app.role}</p>
                          </div>

                          <div className="flex flex-col gap-1 text-[9px] text-slate-500">
                            <div className="flex items-center gap-1.5">
                              <DollarSign className="h-3 w-3 text-emerald-400" />
                              <span>{app.salary}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3 w-3 text-indigo-400" />
                              <span>{app.date}</span>
                            </div>
                          </div>

                          {/* Control arrows & delete button */}
                          <div className="flex justify-between items-center pt-2 border-t border-slate-900">
                            <button
                              onClick={() => handleDeleteJob(app.id)}
                              className="text-slate-650 hover:text-red-400 p-1 rounded transition-colors cursor-pointer"
                              title="Delete Card"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>

                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => moveStage(app.id, 'left')}
                                disabled={colStage === STAGES[0]}
                                className="p-1 rounded bg-slate-900 border border-slate-850 hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-slate-900 text-slate-400 cursor-pointer"
                              >
                                <ChevronLeft className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => moveStage(app.id, 'right')}
                                disabled={colStage === STAGES[STAGES.length - 1]}
                                className="p-1 rounded bg-slate-900 border border-slate-850 hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-slate-900 text-slate-400 cursor-pointer"
                              >
                                <ChevronRight className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {stageApps.length === 0 && (
                      <div className="py-12 text-center text-[10px] text-slate-600 font-medium italic">
                        No cards in this stage
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

          {/* Add Job Modal */}
          {showAddModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl relative">
                
                <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">New Application Card</h3>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddJob} className="space-y-4 text-left">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Company Name</label>
                    <input 
                      type="text" 
                      value={newCompany} 
                      onChange={(e) => setNewCompany(e.target.value)} 
                      placeholder="e.g. Netflix, Amazon" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Job Position Role</label>
                    <input 
                      type="text" 
                      value={newRole} 
                      onChange={(e) => setNewRole(e.target.value)} 
                      placeholder="e.g. Software Engineer" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Package / Salary (optional)</label>
                    <input 
                      type="text" 
                      value={newSalary} 
                      onChange={(e) => setNewSalary(e.target.value)} 
                      placeholder="e.g. ₹15,00,000/yr" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Application Date</label>
                    <input 
                      type="date" 
                      value={newDate} 
                      onChange={(e) => setNewDate(e.target.value)} 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Current Stage</label>
                    <select
                      value={newStage}
                      onChange={(e: any) => setNewStage(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-855 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-300"
                    >
                      {STAGES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow cursor-pointer active:scale-95"
                  >
                    Pin Card to Board
                  </button>
                </form>

              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
