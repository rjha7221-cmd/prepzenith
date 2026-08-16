'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { 
  ShieldAlert, 
  Clock, 
  Users, 
  Activity, 
  AlertCircle, 
  Plus, 
  Trophy, 
  Building2, 
  BookOpen, 
  DollarSign, 
  Sparkles,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState('');
  
  // Tab: 'overview' | 'students' | 'recruiter' | 'system' | 'databases'
  const [adminTab, setAdminTab] = useState<'overview' | 'students' | 'recruiter' | 'system' | 'databases'>('overview');

  // Recruiter Dashboard States
  const [candidateEmail, setCandidateEmail] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');
  const [recruiterScheduledList, setRecruiterScheduledList] = useState<any[]>([
    { id: '1', name: 'Sneha Reddy', date: '2026-07-20', time: '11:00 AM', status: 'Scheduled' },
    { id: '2', name: 'Amit Verma', date: '2026-07-22', time: '02:30 PM', status: 'Scheduled' }
  ]);
  const [selectedCandidateA, setSelectedCandidateA] = useState('Rishi Ojha');
  const [selectedCandidateB, setSelectedCandidateB] = useState('Sneha Reddy');

  const handleInviteCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateEmail.trim()) return;
    setInviteStatus(`Successfully sent mock interview invitation code to ${candidateEmail}!`);
    setCandidateEmail('');
    setTimeout(() => setInviteStatus(''), 4000);
  };

  // Stats and database lists loaded from API
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const [questions, setQuestions] = useState<any[]>([]);
  const [newQTitle, setNewQTitle] = useState('');
  const [newQCategory, setNewQCategory] = useState('Arrays');
  const [newQDifficulty, setNewQDifficulty] = useState('Easy');

  const [companies, setCompanies] = useState<any[]>([]);
  const [newCName, setNewCName] = useState('');
  const [newCDifficulty, setNewCDifficulty] = useState('Medium');

  const [blogs, setBlogs] = useState<any[]>([]);
  const [newBTitle, setNewBTitle] = useState('');

  // Diagnostics history modal states
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [studentHistory, setStudentHistory] = useState<any>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [modalTab, setModalTab] = useState<'resumes' | 'interviews' | 'coding'>('resumes');

  const handleViewStudentHistory = async (studentId: string, studentName: string) => {
    setSelectedStudent({ id: studentId, full_name: studentName });
    setLoadingHistory(true);
    setShowStudentModal(true);
    setStudentHistory(null);
    try {
      const response = await api.get(`/admin/users/${studentId}/history`);
      setStudentHistory(response.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load user diagnostic progress logs.");
    } finally {
      setLoadingHistory(false);
    }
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

  // Fetch admin stats from API
  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data);
      setQuestions(response.data.questions || []);
      setCompanies(response.data.companies || []);
      setBlogs(response.data.blogs || []);
    } catch (e) {
      console.error("Error loading admin stats:", e);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [user, loading, router]);

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQTitle.trim()) return;
    try {
      const response = await api.post('/admin/questions', {
        title: newQTitle.trim(),
        category: newQCategory,
        difficulty: newQDifficulty
      });
      setQuestions([...questions, response.data]);
      setNewQTitle('');
      alert("Coding question added successfully to database!");
    } catch (err) {
      console.error(err);
      alert("Failed to add question to database.");
    }
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCName.trim()) return;
    try {
      const response = await api.post('/admin/companies', {
        name: newCName.trim(),
        difficulty: newCDifficulty
      });
      setCompanies([...companies, response.data]);
      setNewCName('');
      alert("Recruiter profile added successfully to database!");
    } catch (err) {
      console.error(err);
      alert("Failed to register recruiter company.");
    }
  };

  const handleAddBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBTitle.trim()) return;
    try {
      const response = await api.post('/admin/blogs', {
        title: newBTitle.trim()
      });
      setBlogs([...blogs, response.data]);
      setNewBTitle('');
      alert("Placement guide posted successfully to blog database!");
    } catch (err) {
      console.error(err);
      alert("Failed to post placement guide.");
    }
  };

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="text-sm text-slate-400">Verifying administrative role credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar className="hidden lg:flex shrink-0 rounded-3xl border border-slate-800 bg-slate-950/50" />

        <main className="flex-1 space-y-6 overflow-y-auto pb-12">
          
          {/* Sub Header Title Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight flex items-center gap-2">
                <ShieldAlert className="h-6 w-6 text-indigo-500" />
                ADMIN PANEL | Operations Control
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            <span className="text-[9px] font-extrabold bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 px-3 py-1 rounded-full uppercase tracking-wider shrink-0 w-fit">
              System Admin Role Linked
            </span>
          </div>

          {/* Telemetry Graphic Banner (Glow) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-2xl overflow-hidden h-40 border border-slate-800 bg-slate-900/60 shadow-xl group"
          >
            <img 
              src="/admin_telemetry_banner.png" 
              alt="Admin Telemetry Banner" 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-all duration-700 pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex items-end p-6">
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block font-bold">SYSTEM TELEMETRY</span>
                <h2 className="text-lg font-black text-slate-200 uppercase tracking-tight">AI Placement Dashboard Operations</h2>
              </div>
            </div>
          </motion.div>

          {/* Admin Subtabs navigation */}
          <div className="flex border-b border-slate-850 gap-4">
            <button
              onClick={() => setAdminTab('overview')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                adminTab === 'overview'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              Dashboard Overview
            </button>
            <button
              onClick={() => setAdminTab('students')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                adminTab === 'students'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              Student Management
            </button>
            <button
              onClick={() => setAdminTab('recruiter')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                adminTab === 'recruiter'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              Recruiter Dashboard
            </button>
            <button
              onClick={() => setAdminTab('system')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                adminTab === 'system'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              System Monitoring & Logs
            </button>
            <button
              onClick={() => setAdminTab('databases')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                adminTab === 'databases'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              Placement Configuration
            </button>
          </div>

          {loadingStats ? (
            <div className="text-center py-12 space-y-2">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-indigo-500" />
              <p className="text-xs text-slate-400">Fetching live database metrics...</p>
            </div>
          ) : stats ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={adminTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* TAB 1: OVERVIEW */}
                {adminTab === 'overview' && (
                  <div className="space-y-6">
                    
                    {/* Analytics metrics grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      
                      {/* Accounts Created */}
                      <motion.div 
                        whileHover={{ scale: 1.02, y: -2 }}
                        className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-xl transition-all cursor-default"
                      >
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Accounts Created</span>
                          <Users className="h-4.5 w-4.5 text-indigo-400" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-2xl font-black text-slate-100">{stats.activeUsers} Users</div>
                          <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                            <span>Total Registered Accounts</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Total Interviews */}
                      <motion.div 
                        whileHover={{ scale: 1.02, y: -2 }}
                        className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-xl transition-all cursor-default"
                      >
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Total Interviews</span>
                          <Activity className="h-4.5 w-4.5 text-cyan-400" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-2xl font-black text-slate-100">{stats.dailyInterviews} Rounds</div>
                          <div className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1">
                            <span>All-Time Completed Mock Sessions</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Revenue Dashboard */}
                      <motion.div 
                        whileHover={{ scale: 1.02, y: -2 }}
                        className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-xl transition-all cursor-default"
                      >
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Monthly Revenue</span>
                          <DollarSign className="h-4.5 w-4.5 text-emerald-400" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-2xl font-black text-slate-100">₹{stats.revenue.toLocaleString('en-IN')}</div>
                          <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                            <span>↑ 8% from last week</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* AI Usage token scale */}
                      <motion.div 
                        whileHover={{ scale: 1.02, y: -2 }}
                        className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-xl transition-all cursor-default"
                      >
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">AI Uptime & Usage</span>
                          <Sparkles className="h-4.5 w-4.5 text-violet-400" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-2xl font-black text-slate-100">{(stats.aiUsage / 1000000).toFixed(2)}M tokens</div>
                          <div className="text-[9px] text-violet-400 font-bold uppercase tracking-wider">98.9% server health</div>
                        </div>
                      </motion.div>

                    </div>

                    {/* Subscriptions breakdown */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-355 uppercase tracking-wider">Subscription Reports</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                          <div className="text-lg font-black text-slate-200">{stats.subscriptionReports?.free} Users</div>
                          <div className="text-[10px] text-slate-500 mt-1 uppercase font-bold">Free tier users</div>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                          <div className="text-lg font-black text-indigo-400">{stats.subscriptionReports?.pro} Users</div>
                          <div className="text-[10px] text-slate-500 mt-1 uppercase font-bold">Pro tier users</div>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                          <div className="text-lg font-black text-violet-400">{stats.subscriptionReports?.elite} Users</div>
                          <div className="text-[10px] text-slate-500 mt-1 uppercase font-bold">Elite institute users</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB: RECRUITER PORTAL */}
                {adminTab === 'recruiter' && (
                  <div className="space-y-6 text-left">
                    
                    {/* Upper grid: Invite and Scheduler */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Invite candidates card */}
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider block font-bold">Invite Placement Candidates</h3>
                        <p className="text-[10px] text-slate-500 leading-normal">Send an automated email invite key to candidates containing portal credentials.</p>
                        
                        {inviteStatus && (
                          <div className="text-xs text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl">
                            {inviteStatus}
                          </div>
                        )}

                        <form onSubmit={handleInviteCandidate} className="space-y-3">
                          <input
                            type="email"
                            value={candidateEmail}
                            onChange={(e) => setCandidateEmail(e.target.value)}
                            placeholder="candidate@university.edu"
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                            required
                          />
                          <button
                            type="submit"
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow cursor-pointer"
                          >
                            Send Portal Invitation
                          </button>
                        </form>
                      </div>

                      {/* Scheduled Interviews Logs */}
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider block font-bold">Upcoming Scheduled Interviews</h3>
                        
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {recruiterScheduledList.map((sch) => (
                            <div key={sch.id} className="bg-slate-950 p-3 border border-slate-855 rounded-xl flex justify-between items-center text-xs">
                              <div>
                                <span className="font-bold text-slate-200 block">{sch.name}</span>
                                <span className="text-[9px] text-slate-500">{sch.date} at {sch.time}</span>
                              </div>
                              <span className="text-[8px] font-black bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 px-2 py-0.5 rounded uppercase">
                                {sch.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Candidate Side-by-Side Comparison Matrix */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider block font-bold">Side-by-Side Candidate Comparison</h3>
                      <p className="text-[10px] text-slate-500 leading-normal">Select two candidates to compare their placement diagnostics, scores, and mock interview logs side-by-side.</p>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Candidate A</label>
                          <select
                            value={selectedCandidateA}
                            onChange={(e) => setSelectedCandidateA(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-350 cursor-pointer"
                          >
                            <option value="Rishi Ojha">Rishi Ojha (B.Tech CS)</option>
                            <option value="Sneha Reddy">Sneha Reddy (Data Science)</option>
                            <option value="Amit Verma">Amit Verma (ML Engineer)</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Candidate B</label>
                          <select
                            value={selectedCandidateB}
                            onChange={(e) => setSelectedCandidateB(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-350 cursor-pointer"
                          >
                            <option value="Rishi Ojha">Rishi Ojha (B.Tech CS)</option>
                            <option value="Sneha Reddy">Sneha Reddy (Data Science)</option>
                            <option value="Amit Verma">Amit Verma (ML Engineer)</option>
                          </select>
                        </div>
                      </div>

                      {/* Comparison Grid display */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-900">
                        {/* Candidate A Card */}
                        <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-black flex items-center justify-center text-xs">
                              {selectedCandidateA.charAt(0)}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-205">{selectedCandidateA}</h4>
                              <p className="text-[9px] text-slate-500">Relational databases, System Design</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {[
                              { label: "Resume ATS Score", val: selectedCandidateA === 'Rishi Ojha' ? 84 : selectedCandidateA === 'Sneha Reddy' ? 92 : 88, color: "text-indigo-400" },
                              { label: "Interview Confidence", val: selectedCandidateA === 'Rishi Ojha' ? 89 : selectedCandidateA === 'Sneha Reddy' ? 95 : 82, color: "text-cyan-400" },
                              { label: "DSA Challenges Solved", val: selectedCandidateA === 'Rishi Ojha' ? 12 : selectedCandidateA === 'Sneha Reddy' ? 24 : 8, suffix: " solved", color: "text-violet-400" }
                            ].map((row) => (
                              <div key={row.label} className="flex justify-between items-center text-[10px] py-1 border-b border-slate-900/60">
                                <span className="text-slate-500 font-semibold">{row.label}</span>
                                <span className={`font-black ${row.color}`}>{row.val}{row.suffix || "%"}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Candidate B Card */}
                        <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 font-black flex items-center justify-center text-xs">
                              {selectedCandidateB.charAt(0)}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-205">{selectedCandidateB}</h4>
                              <p className="text-[9px] text-slate-500">Relational databases, System Design</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {[
                              { label: "Resume ATS Score", val: selectedCandidateB === 'Rishi Ojha' ? 84 : selectedCandidateB === 'Sneha Reddy' ? 92 : 88, color: "text-indigo-400" },
                              { label: "Interview Confidence", val: selectedCandidateB === 'Rishi Ojha' ? 89 : selectedCandidateB === 'Sneha Reddy' ? 95 : 82, color: "text-cyan-400" },
                              { label: "DSA Challenges Solved", val: selectedCandidateB === 'Rishi Ojha' ? 12 : selectedCandidateB === 'Sneha Reddy' ? 24 : 8, suffix: " solved", color: "text-violet-400" }
                            ].map((row) => (
                              <div key={row.label} className="flex justify-between items-center text-[10px] py-1 border-b border-slate-900/60">
                                <span className="text-slate-500 font-semibold">{row.label}</span>
                                <span className={`font-black ${row.color}`}>{row.val}{row.suffix || "%"}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                    </div>

                  </div>
                )}

                {/* TAB: STUDENT MANAGEMENT */}
                {adminTab === 'students' && (
                  <div className="space-y-6">
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                        <div className="text-left">
                          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Registered Student Roster</h3>
                          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Click on a user card to view their diagnostic profile details and history.</p>
                        </div>
                        <span className="text-[10px] font-bold bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 px-3 py-1 rounded-full uppercase shrink-0">
                          {stats.users?.length || 0} Students Registered
                        </span>
                      </div>
                      
                      {/* Grid list of students */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                        {stats.users?.map((usr: any) => (
                          <div
                            key={usr.id}
                            onClick={() => handleViewStudentHistory(usr.id, usr.full_name)}
                            className="bg-slate-950 p-4 border border-slate-850 hover:border-indigo-500/30 rounded-2xl cursor-pointer hover:bg-slate-900/40 transition-all flex flex-col justify-between space-y-4 shadow-md group relative overflow-hidden"
                          >
                            <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/5 to-violet-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                            
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-black flex items-center justify-center text-sm shadow-inner uppercase">
                                {usr.full_name.charAt(0)}
                              </div>
                              <div className="space-y-0.5 truncate text-left">
                                <h4 className="font-bold text-slate-200 text-xs truncate group-hover:text-indigo-400 transition-colors">{usr.full_name}</h4>
                                <p className="text-[9px] text-slate-500 truncate">{usr.email}</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center bg-slate-900/60 p-2 rounded-xl border border-slate-850/40">
                              <div>
                                <span className="text-[8px] text-slate-505 uppercase font-bold block">Level</span>
                                <span className="text-xs font-black text-slate-200">{usr.level}</span>
                              </div>
                              <div className="border-x border-slate-855">
                                <span className="text-[8px] text-slate-505 uppercase font-bold block">XP Pts</span>
                                <span className="text-xs font-black text-indigo-400">{usr.xp_points}</span>
                              </div>
                              <div>
                                <span className="text-[8px] text-slate-505 uppercase font-bold block">Coins</span>
                                <span className="text-xs font-black text-yellow-500">{usr.coins}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  </div>
                )}

                {/* TAB 2: SYSTEM MONITORING */}
                {adminTab === 'system' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                    
                    {/* Error logs monitor */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-xl relative overflow-hidden group">
                      <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/5 to-violet-500/5 rounded-2xl opacity-100 pointer-events-none" />
                      
                      <div className="space-y-1.5 relative z-10">
                        <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block font-bold">LIVE STACKTRACE</span>
                        <h3 className="text-sm font-bold text-slate-200">System Error Logs</h3>
                      </div>

                      <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl font-mono text-[10px] text-indigo-400 space-y-2 h-64 overflow-y-auto relative z-10">
                        <div className="text-slate-500 border-b border-slate-900 pb-1.5 uppercase font-bold">Server Output logs</div>
                        <div className="space-y-1.5 text-slate-350">
                          <div><span className="text-red-500">[500 ERROR]</span> GET /api/auth/profile - database connection timeout</div>
                          <div><span className="text-slate-500">[200 OK]</span> POST /api/resume/analyze - 248ms</div>
                          <div><span className="text-yellow-500">[404 NOT FOUND]</span> GET /api/interview/evaluation/err-99 - 14ms</div>
                          <div><span className="text-slate-500">[200 OK]</span> POST /api/coding/submit - 450ms</div>
                          <div><span className="text-red-500">[500 ERROR]</span> POST /api/nodemailer/send-otp - SMTP authentication rejection</div>
                        </div>
                      </div>
                    </div>

                    {/* Feedback management */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 flex flex-col shadow-xl">
                      <h3 className="text-sm font-bold text-slate-200">User Feedback Management</h3>
                      <div className="space-y-3.5 flex-1 overflow-y-auto max-h-64 pr-1">
                        {stats.feedbacks?.map((f: any) => (
                          <div key={f.id} className="bg-slate-950 p-3.5 border border-slate-850 rounded-xl space-y-1.5 text-left">
                            <div className="flex justify-between items-center text-[9px] font-bold">
                              <span className="text-slate-400">{f.author}</span>
                              <span className="text-yellow-400 font-extrabold">★ {f.rating}.0 Rating</span>
                            </div>
                            <p className="text-[10px] text-slate-355 italic">"{f.content}"</p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

                {/* TAB 3: PLACEMENT DATABASES CONFIG */}
                {adminTab === 'databases' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Question Bank management */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                        <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                        Manage Question Bank
                      </h3>

                      <form onSubmit={handleAddQuestion} className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-850 items-end">
                        <div className="space-y-1">
                          <label className="text-[8px] font-bold text-slate-400 uppercase">Question Title</label>
                          <input 
                            type="text" 
                            value={newQTitle} 
                            onChange={(e) => setNewQTitle(e.target.value)}
                            placeholder="e.g. Reverse List" 
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-[10px] focus:outline-none" 
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-bold text-slate-400 uppercase">Category</label>
                          <select 
                            value={newQCategory} 
                            onChange={(e) => setNewQCategory(e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-[10px] focus:outline-none"
                          >
                            <option value="Arrays">Arrays</option>
                            <option value="Stacks">Stacks</option>
                            <option value="Trees">Trees</option>
                          </select>
                        </div>
                        <button 
                          type="submit" 
                          className="py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-[10px] text-white font-bold uppercase transition-all cursor-pointer shadow-md shadow-indigo-600/10 active:scale-95"
                        >
                          Add Q
                        </button>
                      </form>

                      <div className="space-y-2 max-h-44 overflow-y-auto">
                        {questions.map((q) => (
                          <div key={q.id} className="flex justify-between items-center bg-slate-955 p-2 border border-slate-850 rounded-lg text-left">
                            <div className="text-[11px] font-semibold text-slate-200">{q.title} <span className="text-[9px] text-slate-500">({q.category})</span></div>
                            <span className="text-[8px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">{q.difficulty}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Company Management */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="h-4.5 w-4.5 text-cyan-400" />
                        Manage Recruiter Database
                      </h3>

                      <form onSubmit={handleAddCompany} className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-850 items-end">
                        <div className="space-y-1">
                          <label className="text-[8px] font-bold text-slate-400 uppercase">Recruiter Name</label>
                          <input 
                            type="text" 
                            value={newCName} 
                            onChange={(e) => setNewCName(e.target.value)}
                            placeholder="e.g. Netflix" 
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-[10px] focus:outline-none" 
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-bold text-slate-400 uppercase">Difficulty</label>
                          <select 
                            value={newCDifficulty} 
                            onChange={(e) => setNewCDifficulty(e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-[10px] focus:outline-none"
                          >
                            <option value="Hard">Hard</option>
                            <option value="Medium">Medium</option>
                            <option value="Easy">Easy</option>
                          </select>
                        </div>
                        <button 
                          type="submit" 
                          className="py-1.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-[10px] text-white font-bold uppercase transition-all cursor-pointer shadow-md shadow-cyan-600/10 active:scale-95"
                        >
                          Add Company
                        </button>
                      </form>

                      <div className="space-y-2 max-h-44 overflow-y-auto">
                        {companies.map((c) => (
                          <div key={c.id} className="flex justify-between items-center bg-slate-955 p-2 border border-slate-850 rounded-lg text-left">
                            <div className="text-[11px] font-semibold text-slate-200">{c.name}</div>
                            <span className="text-[8px] font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">{c.difficulty}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Certificate Management */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                        <Trophy className="h-4.5 w-4.5 text-yellow-500" />
                        Certificate Audit & Validation
                      </h3>
                      <div className="space-y-2.5 max-h-44 overflow-y-auto">
                        <div className="flex justify-between items-center bg-slate-955 p-3 border border-slate-850 rounded-xl text-left">
                          <div className="space-y-0.5">
                            <div className="text-xs font-bold text-slate-200">Rishi Ojha</div>
                            <div className="text-[8px] text-slate-505">Google Mock Interview Certification (95%)</div>
                          </div>
                          <span className="text-[8px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase">Verified</span>
                        </div>
                      </div>
                    </div>

                    {/* Blog / Placement Guides management */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                        <BookOpen className="h-4.5 w-4.5 text-violet-400" />
                        Blog & Resource Management
                      </h3>
                      
                      <form onSubmit={handleAddBlog} className="flex gap-2 bg-slate-955 p-2.5 rounded-xl border border-slate-850">
                        <input 
                          type="text" 
                          value={newBTitle} 
                          onChange={(e) => setNewBTitle(e.target.value)}
                          placeholder="New placement guide title..." 
                          className="flex-1 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-[10px] focus:outline-none" 
                        />
                        <button 
                          type="submit" 
                          className="px-3 py-1 bg-violet-600 hover:bg-violet-500 rounded-lg text-[10px] text-white font-bold uppercase transition-all cursor-pointer shrink-0"
                        >
                          Post Guide
                        </button>
                      </form>

                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {blogs.map((b) => (
                          <div key={b.id} className="bg-slate-955 p-2 border border-slate-850 rounded-lg text-[11px] text-slate-200 font-semibold truncate text-left">
                            • {b.title} <span className="text-[8.5px] text-slate-500 font-bold block">Author: {b.author}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
              <FolderOpen className="h-12 w-12 text-slate-600" />
              <div className="space-y-1.5 max-w-sm">
                <h4 className="font-bold text-slate-200 text-sm">Failed to Load Dashboard Stats</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  Make sure your Express server backend is fully operational.
                </p>
              </div>
            </div>
          )}

          {/* STUDENT DIAGNOSTIC MODAL OVERLAY */}
          {showStudentModal && selectedStudent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl relative">
                
                {/* Modal Header */}
                <div className="bg-slate-950 border-b border-slate-850 p-6 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-black flex items-center justify-center uppercase">
                      {selectedStudent.full_name.charAt(0)}
                    </div>
                    <div className="text-left">
                      <h3 className="text-sm font-bold text-slate-200">{selectedStudent.full_name} Progress Logs</h3>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Placement Diagnostics Console</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowStudentModal(false);
                      setSelectedStudent(null);
                      setStudentHistory(null);
                    }}
                    className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 cursor-pointer transition-all active:scale-95 font-black text-xs px-3"
                  >
                    Close console
                  </button>
                </div>

                {/* Loading state */}
                {loadingHistory && (
                  <div className="flex-1 p-12 text-center space-y-3 flex flex-col justify-center items-center min-h-[300px]">
                    <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
                    <p className="text-xs text-slate-505 font-semibold uppercase tracking-wider">Retrieving placement attempts database logs...</p>
                  </div>
                )}

                {/* Diagnostics details tab workspace */}
                {!loadingHistory && studentHistory && (
                  <div className="flex-1 flex flex-col overflow-hidden p-6 gap-5">
                    
                    {/* Diagnostic Metrics Quickboard */}
                    <div className="grid grid-cols-3 gap-4 text-center bg-slate-950 p-4 border border-slate-850 rounded-2xl">
                      <div>
                        <span className="text-[8px] text-slate-505 uppercase font-bold block mb-1">Diagnosed Level</span>
                        <span className="text-sm font-black text-slate-200">Level {studentHistory.user?.level}</span>
                      </div>
                      <div className="border-x border-slate-850">
                        <span className="text-[8px] text-slate-505 uppercase font-bold block mb-1">XP Points</span>
                        <span className="text-sm font-black text-indigo-400">{studentHistory.user?.xp_points} XP</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-slate-505 uppercase font-bold block mb-1">Prep Coins</span>
                        <span className="text-sm font-black text-yellow-500">{studentHistory.user?.coins} Coins</span>
                      </div>
                    </div>

                    {/* Modal navigation tabs */}
                    <div className="flex border-b border-slate-850 gap-4">
                      <button
                        onClick={() => setModalTab('resumes')}
                        className={`pb-2 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                          modalTab === 'resumes' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500'
                        }`}
                      >
                        Resumes ({studentHistory.resumes?.length || 0})
                      </button>
                      <button
                        onClick={() => setModalTab('interviews')}
                        className={`pb-2 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                          modalTab === 'interviews' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500'
                        }`}
                      >
                        Mock Interviews ({studentHistory.interviews?.length || 0})
                      </button>
                      <button
                        onClick={() => setModalTab('coding')}
                        className={`pb-2 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                          modalTab === 'coding' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500'
                        }`}
                      >
                        Coding Submissions ({studentHistory.coding?.length || 0})
                      </button>
                    </div>

                    {/* Tab contents scrollable pane */}
                    <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[300px]">
                      
                      {/* RESUMES TAB */}
                      {modalTab === 'resumes' && (
                        <div className="space-y-4">
                          {studentHistory.resumes?.length === 0 ? (
                            <div className="text-center py-8 text-xs text-slate-505">No resumes uploaded by this student yet.</div>
                          ) : (
                            studentHistory.resumes.map((res: any) => (
                              <div key={res.id} className="bg-slate-950 p-4 border border-slate-850 rounded-2xl space-y-3 text-left">
                                <div className="flex justify-between items-center border-b border-slate-905 pb-2">
                                  <div className="truncate max-w-[250px]">
                                    <h4 className="text-xs font-bold text-slate-200 truncate">{res.filename}</h4>
                                    <span className="text-[8px] text-slate-505">Uploaded on {new Date(res.created_at || Date.now()).toLocaleDateString()}</span>
                                  </div>
                                  <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                                    res.ats_score >= 70 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  }`}>
                                    {res.ats_score}% ATS score
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 leading-relaxed">
                                  <span className="font-bold text-indigo-400 block mb-0.5 uppercase text-[8px] tracking-wider">Key detected skills:</span>
                                  {res.skills_detected?.join(', ') || 'No detected skills listed.'}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* MOCK INTERVIEWS TAB */}
                      {modalTab === 'interviews' && (
                        <div className="space-y-4">
                          {studentHistory.interviews?.length === 0 ? (
                            <div className="text-center py-8 text-xs text-slate-550">No mock interview rounds completed by this student.</div>
                          ) : (
                            studentHistory.interviews.map((h: any) => (
                              <div key={h.id} className="bg-slate-955 p-4 border border-slate-850 rounded-2xl space-y-3 text-left">
                                <div className="flex justify-between items-center border-b border-slate-905 pb-2">
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-200">{h.role_target} Mock</h4>
                                    <span className="text-[8px] text-slate-505">{h.type} Interview • {new Date(h.created_at).toLocaleDateString()}</span>
                                  </div>
                                  <span className="text-[10px] font-black text-indigo-400">{h.overall_score}% Rating</span>
                                </div>
                                
                                <div className="grid grid-cols-4 gap-2 text-center text-[9px] bg-slate-900/60 p-2 rounded-xl border border-slate-850/40">
                                  <div>
                                    <span className="text-slate-505 font-bold block">Comm</span>
                                    <span className="font-black text-slate-200">{h.communication_score}%</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-505 font-bold block">Conf</span>
                                    <span className="font-black text-slate-200">{h.confidence_score}%</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-505 font-bold block">Gramm</span>
                                    <span className="font-black text-slate-200">{h.grammar_score}%</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-505 font-bold block">Speed</span>
                                    <span className="font-black text-slate-200">{h.speaking_speed_wpm} WPM</span>
                                  </div>
                                </div>

                                <div className="text-[10px] text-slate-400 leading-relaxed pt-1 bg-slate-900/40 p-2.5 rounded-lg border border-slate-850/30 border-dashed">
                                  <span className="font-bold text-slate-450 block uppercase text-[8px] tracking-wider mb-0.5">Evaluation summary:</span>
                                  {h.summary}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* CODING SUBMISSIONS TAB */}
                      {modalTab === 'coding' && (
                        <div className="space-y-3">
                          {studentHistory.coding?.length === 0 ? (
                            <div className="text-center py-8 text-xs text-slate-550">No coding submissions recorded.</div>
                          ) : (
                            studentHistory.coding.map((c: any) => (
                              <div key={c.id} className="flex justify-between items-center bg-slate-955 p-3.5 border border-slate-850 rounded-2xl text-left">
                                <div className="space-y-0.5">
                                  <h4 className="text-xs font-bold text-slate-200">Question {c.question_id.toUpperCase()}</h4>
                                  <span className="text-[8.5px] text-slate-505 uppercase font-bold">{c.language} • {new Date(c.created_at).toLocaleDateString()}</span>
                                </div>
                                <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase border shrink-0 ${
                                  c.status === 'Accepted'
                                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                                    : 'bg-red-500/10 border-red-500/25 text-red-400'
                                }`}>
                                  {c.status}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                    </div>

                  </div>
                )}

              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
