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
  BookOpen,
  Building2,
  Sparkles,
  RefreshCw,
  FolderOpen,
  UserCheck,
  UserPlus,
  Search,
  FileText,
  Code,
  Brain,
  Bot,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState('');

  // Tab: 'overview' | 'students' | 'databases'
  const [adminTab, setAdminTab] = useState<'overview' | 'students' | 'databases'>('overview');

  // Search & filter for real users list
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'signed_in_today' | 'signed_up_today'>('all');

  // Real stats loaded from API
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [questions, setQuestions] = useState<any[]>([]);
  const [newQTitle, setNewQTitle] = useState('');
  const [newQCategory, setNewQCategory] = useState('Arrays');
  const [newQDifficulty, setNewQDifficulty] = useState('Easy');

  const [companies, setCompanies] = useState<any[]>([]);
  const [newCName, setNewCName] = useState('');
  const [newCDifficulty, setNewCDifficulty] = useState('Medium');

  // Diagnostics history modal states
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [studentHistory, setStudentHistory] = useState<any>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [modalTab, setModalTab] = useState<'resumes' | 'interviews' | 'coding'>('resumes');

  const isAdminUser = user && (user.role === 'admin' || user.email?.toLowerCase() === 'rjha7221@gmail.com');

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

  const fetchStats = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data);
      setQuestions(response.data.questions || []);
      setCompanies(response.data.companies || []);
    } catch (e) {
      console.error("Error loading admin stats:", e);
    } finally {
      setLoadingStats(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAdminUser) {
      fetchStats();
    }
  }, [user]);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (!isAdminUser) {
        router.push('/dashboard');
      }
    }
  }, [user, loading, isAdminUser, router]);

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
      alert("Company profile added successfully to database!");
    } catch (err) {
      console.error(err);
      alert("Failed to register company.");
    }
  };

  const formatDate = (val: string | null) => {
    if (!val) return 'Never';
    try {
      return new Date(val).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  const todayKey = new Date().toISOString().split('T')[0];
  const isSameDay = (val: string | null) => {
    if (!val) return false;
    try {
      return new Date(val).toISOString().split('T')[0] === todayKey;
    } catch {
      return false;
    }
  };

  const filteredUsers = (stats?.users || []).filter((usr: any) => {
    const matchesSearch =
      !userSearch.trim() ||
      (usr.full_name || '').toLowerCase().includes(userSearch.toLowerCase()) ||
      (usr.email || '').toLowerCase().includes(userSearch.toLowerCase());
    if (!matchesSearch) return false;
    if (userFilter === 'signed_in_today') return isSameDay(usr.last_active_date);
    if (userFilter === 'signed_up_today') return isSameDay(usr.created_at);
    return true;
  });

  if (loading || !user || !isAdminUser) {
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

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight flex items-center gap-2">
                <ShieldAlert className="h-6 w-6 text-indigo-500" />
                ADMIN PANEL | Live User Analytics
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchStats(true)}
                disabled={refreshing}
                className="flex items-center gap-1.5 text-[10px] font-extrabold bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-full uppercase tracking-wider cursor-pointer transition-all"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh Live Data'}</span>
              </button>
              <span className="text-[9px] font-extrabold bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 px-3 py-1.5 rounded-full uppercase tracking-wider shrink-0">
                Admin Verified
              </span>
            </div>
          </div>

          {/* Telemetry Banner */}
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
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex items-end justify-between p-6">
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block">REAL-TIME DATABASE TELEMETRY</span>
                <h2 className="text-lg font-black text-slate-200 uppercase tracking-tight">PrepZenith Users & Placement Activity</h2>
              </div>
              {stats && (
                <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-extrabold uppercase tracking-wider ${
                  stats.aiConfigured
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/15 border-red-500/30 text-red-400'
                }`}>
                  {stats.aiConfigured ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  <span>Groq AI: {stats.aiConfigured ? 'Connected' : 'Not Configured'}</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Admin Navigation Tabs */}
          <div className="flex border-b border-slate-850 gap-6 overflow-x-auto">
            <button
              onClick={() => setAdminTab('overview')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap ${
                adminTab === 'overview'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              Overview & Sign-Ins
            </button>
            <button
              onClick={() => setAdminTab('students')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap ${
                adminTab === 'students'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              All Users ({stats?.activeUsers ?? 0})
            </button>
            <button
              onClick={() => setAdminTab('databases')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap ${
                adminTab === 'databases'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              Manage Questions & Companies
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
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* TAB 1: REAL OVERVIEW & SIGN-IN ACTIVITY */}
                {adminTab === 'overview' && (
                  <div className="space-y-6">
                    {/* 4 Real KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      <motion.div whileHover={{ scale: 1.02, y: -2 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2.5 shadow-xl">
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Total Users (All-Time)</span>
                          <Users className="h-4.5 w-4.5 text-indigo-400" />
                        </div>
                        <div className="text-3xl font-black text-slate-100">{stats.activeUsers}</div>
                        <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                          {stats.studentCount} Students • {stats.adminCount} Admin
                        </div>
                      </motion.div>

                      <motion.div whileHover={{ scale: 1.02, y: -2 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2.5 shadow-xl">
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Signed In Today</span>
                          <UserCheck className="h-4.5 w-4.5 text-emerald-400" />
                        </div>
                        <div className="text-3xl font-black text-slate-100">{stats.signedInToday}</div>
                        <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                          Active Today ({todayKey})
                        </div>
                      </motion.div>

                      <motion.div whileHover={{ scale: 1.02, y: -2 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2.5 shadow-xl">
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">New Sign-Ups Today</span>
                          <UserPlus className="h-4.5 w-4.5 text-cyan-400" />
                        </div>
                        <div className="text-3xl font-black text-slate-100">{stats.signedUpToday}</div>
                        <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
                          Accounts Created Today
                        </div>
                      </motion.div>

                      <motion.div whileHover={{ scale: 1.02, y: -2 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2.5 shadow-xl">
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Mock Interviews Done</span>
                          <Activity className="h-4.5 w-4.5 text-violet-400" />
                        </div>
                        <div className="text-3xl font-black text-slate-100">{stats.dailyInterviews}</div>
                        <div className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">
                          All-Time Completed Rounds
                        </div>
                      </motion.div>
                    </div>

                    {/* Real Module Usage Counts */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Real Platform Activity Breakdown</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                          <Bot className="h-5 w-5 text-indigo-400 mx-auto" />
                          <div className="text-xl font-black text-slate-100">{stats.dailyInterviews}</div>
                          <div className="text-[10px] text-slate-500 uppercase font-bold">Mock Interviews</div>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                          <FileText className="h-5 w-5 text-cyan-400 mx-auto" />
                          <div className="text-xl font-black text-slate-100">{stats.totalResumes ?? 0}</div>
                          <div className="text-[10px] text-slate-500 uppercase font-bold">Resumes Analyzed</div>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                          <Code className="h-5 w-5 text-violet-400 mx-auto" />
                          <div className="text-xl font-black text-slate-100">{stats.totalCodingSubmissions ?? 0}</div>
                          <div className="text-[10px] text-slate-500 uppercase font-bold">Coding Submissions</div>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                          <Brain className="h-5 w-5 text-emerald-400 mx-auto" />
                          <div className="text-xl font-black text-slate-100">{stats.totalAptitudeTests ?? 0}</div>
                          <div className="text-[10px] text-slate-500 uppercase font-bold">Aptitude Tests</div>
                        </div>
                      </div>
                    </div>

                    {/* Recent Users & Sign-Ins Table */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Recent User Sign-Ins & Registered Accounts</h3>
                          <p className="text-[10px] text-slate-500">Live records sorted by most recent sign-in. Click any user for full progress.</p>
                        </div>
                        <button
                          onClick={() => setAdminTab('students')}
                          className="text-[10px] font-extrabold text-indigo-400 hover:text-indigo-300 uppercase tracking-wider cursor-pointer"
                        >
                          View & Search All ({stats.users?.length || 0}) →
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-slate-850 text-[10px] text-slate-500 uppercase tracking-wider">
                              <th className="py-2.5 px-3">User</th>
                              <th className="py-2.5 px-3">Email</th>
                              <th className="py-2.5 px-3">Last Sign-In</th>
                              <th className="py-2.5 px-3">Joined</th>
                              <th className="py-2.5 px-3">Activity</th>
                              <th className="py-2.5 px-3">Level / XP</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-850/60">
                            {(stats.users || []).slice(0, 15).map((usr: any) => (
                              <tr
                                key={usr.id}
                                onClick={() => handleViewStudentHistory(usr.id, usr.full_name)}
                                className="hover:bg-slate-950/70 cursor-pointer transition-colors"
                              >
                                <td className="py-3 px-3 font-bold text-slate-200 flex items-center gap-2">
                                  <span className="w-7 h-7 rounded-full bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center text-[11px] font-black uppercase shrink-0">
                                    {(usr.full_name || 'U').charAt(0)}
                                  </span>
                                  <span className="truncate max-w-[140px]">{usr.full_name}</span>
                                  {usr.role === 'admin' && (
                                    <span className="text-[8px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded uppercase">Admin</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-slate-400">{usr.email}</td>
                                <td className="py-3 px-3">
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    isSameDay(usr.last_active_date)
                                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                                      : 'text-slate-400'
                                  }`}>
                                    {isSameDay(usr.last_active_date) ? 'Today' : formatDate(usr.last_active_date)}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-slate-400 text-[11px]">{formatDate(usr.created_at)}</td>
                                <td className="py-3 px-3 text-[10px] text-slate-400">
                                  {usr.interviewCount} Int • {usr.resumeCount} Res • {usr.codingCount} Code
                                </td>
                                <td className="py-3 px-3 font-bold text-indigo-400">
                                  LVL {usr.level} ({usr.xp_points} XP)
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: ALL REGISTERED USERS & SIGN-INS */}
                {adminTab === 'students' && (
                  <div className="space-y-6">
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-850 pb-4">
                        <div className="text-left">
                          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">All Signed-Up & Signed-In Users</h3>
                          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Click any user card to inspect their Resumes, Mock Interviews, and Coding Submissions.</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="relative">
                            <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={userSearch}
                              onChange={(e) => setUserSearch(e.target.value)}
                              placeholder="Search name or email..."
                              className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <select
                            value={userFilter}
                            onChange={(e) => setUserFilter(e.target.value as any)}
                            className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
                          >
                            <option value="all">All Time ({stats.users?.length || 0})</option>
                            <option value="signed_in_today">Signed In Today ({stats.signedInToday})</option>
                            <option value="signed_up_today">Signed Up Today ({stats.signedUpToday})</option>
                          </select>
                        </div>
                      </div>

                      {filteredUsers.length === 0 ? (
                        <div className="text-center py-10 text-xs text-slate-500">No users match your search/filter.</div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                          {filteredUsers.map((usr: any) => (
                            <motion.div
                              key={usr.id}
                              whileHover={{ y: -2 }}
                              onClick={() => handleViewStudentHistory(usr.id, usr.full_name)}
                              className="bg-slate-950 p-4 border border-slate-850 hover:border-indigo-500/40 rounded-2xl cursor-pointer hover:bg-slate-900/40 transition-all flex flex-col justify-between space-y-3 shadow-md group relative overflow-hidden"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-black flex items-center justify-center text-sm uppercase shrink-0">
                                    {(usr.full_name || 'U').charAt(0)}
                                  </div>
                                  <div className="space-y-0.5 truncate text-left">
                                    <h4 className="font-bold text-slate-200 text-xs truncate group-hover:text-indigo-400 transition-colors">{usr.full_name}</h4>
                                    <p className="text-[10px] text-slate-500 truncate">{usr.email}</p>
                                  </div>
                                </div>
                                {isSameDay(usr.last_active_date) && (
                                  <span className="text-[8px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded-full uppercase shrink-0">
                                    Active Today
                                  </span>
                                )}
                              </div>

                              <div className="flex justify-between text-[10px] text-slate-400 px-1">
                                <span>Joined: {formatDate(usr.created_at)}</span>
                                <span>Last Sign-In: {formatDate(usr.last_active_date)}</span>
                              </div>

                              <div className="grid grid-cols-4 gap-1.5 text-center bg-slate-900/60 p-2 rounded-xl border border-slate-850/40">
                                <div>
                                  <span className="text-[8px] text-slate-500 uppercase font-bold block">Level</span>
                                  <span className="text-xs font-black text-slate-200">{usr.level}</span>
                                </div>
                                <div>
                                  <span className="text-[8px] text-slate-500 uppercase font-bold block">XP</span>
                                  <span className="text-xs font-black text-indigo-400">{usr.xp_points}</span>
                                </div>
                                <div>
                                  <span className="text-[8px] text-slate-500 uppercase font-bold block">Int/Res</span>
                                  <span className="text-xs font-black text-cyan-400">{usr.interviewCount}/{usr.resumeCount}</span>
                                </div>
                                <div>
                                  <span className="text-[8px] text-slate-500 uppercase font-bold block">Coins</span>
                                  <span className="text-xs font-black text-yellow-500">{usr.coins}</span>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: MANAGE QUESTIONS & COMPANIES */}
                {adminTab === 'databases' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Question Bank management */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                        <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                        Manage Question Bank ({questions.length})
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
                            <option value="Graphs">Graphs</option>
                          </select>
                        </div>
                        <button
                          type="submit"
                          className="py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-[10px] text-white font-bold uppercase transition-all cursor-pointer shadow-md shadow-indigo-600/10 active:scale-95"
                        >
                          Add Question
                        </button>
                      </form>

                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {questions.map((q) => (
                          <div key={q.id} className="flex justify-between items-center bg-slate-950 p-2.5 border border-slate-850 rounded-lg text-left">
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
                        Manage Companies ({companies.length})
                      </h3>

                      <form onSubmit={handleAddCompany} className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-850 items-end">
                        <div className="space-y-1">
                          <label className="text-[8px] font-bold text-slate-400 uppercase">Company Name</label>
                          <input
                            type="text"
                            value={newCName}
                            onChange={(e) => setNewCName(e.target.value)}
                            placeholder="e.g. Microsoft"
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

                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {companies.map((c) => (
                          <div key={c.id} className="flex justify-between items-center bg-slate-950 p-2.5 border border-slate-850 rounded-lg text-left">
                            <div className="text-[11px] font-semibold text-slate-200">{c.name}</div>
                            <span className="text-[8px] font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">{c.difficulty}</span>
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
                  Make sure your Express server backend is reachable and click Refresh Live Data.
                </p>
              </div>
            </div>
          )}

          {/* STUDENT DIAGNOSTIC MODAL */}
          {showStudentModal && selectedStudent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl relative">
                <div className="bg-slate-950 border-b border-slate-850 p-6 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-black flex items-center justify-center uppercase">
                      {(selectedStudent.full_name || 'U').charAt(0)}
                    </div>
                    <div className="text-left">
                      <h3 className="text-sm font-bold text-slate-200">{selectedStudent.full_name} Progress Logs</h3>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Real Database Activity</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowStudentModal(false);
                      setSelectedStudent(null);
                      setStudentHistory(null);
                    }}
                    className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 cursor-pointer transition-all font-black text-xs px-3"
                  >
                    Close
                  </button>
                </div>

                {loadingHistory && (
                  <div className="flex-1 p-12 text-center space-y-3 flex flex-col justify-center items-center min-h-[300px]">
                    <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Retrieving user history...</p>
                  </div>
                )}

                {!loadingHistory && studentHistory && (
                  <div className="flex-1 flex flex-col overflow-hidden p-6 gap-5">
                    <div className="grid grid-cols-3 gap-4 text-center bg-slate-950 p-4 border border-slate-850 rounded-2xl">
                      <div>
                        <span className="text-[8px] text-slate-500 uppercase font-bold block mb-1">Level</span>
                        <span className="text-sm font-black text-slate-200">Level {studentHistory.user?.level}</span>
                      </div>
                      <div className="border-x border-slate-850">
                        <span className="text-[8px] text-slate-500 uppercase font-bold block mb-1">XP Points</span>
                        <span className="text-sm font-black text-indigo-400">{studentHistory.user?.xp_points} XP</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-slate-500 uppercase font-bold block mb-1">Coins</span>
                        <span className="text-sm font-black text-yellow-500">{studentHistory.user?.coins} Coins</span>
                      </div>
                    </div>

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

                    <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[300px]">
                      {modalTab === 'resumes' && (
                        <div className="space-y-4">
                          {studentHistory.resumes?.length === 0 ? (
                            <div className="text-center py-8 text-xs text-slate-500">No resumes uploaded by this user yet.</div>
                          ) : (
                            studentHistory.resumes.map((res: any) => (
                              <div key={res.id} className="bg-slate-950 p-4 border border-slate-850 rounded-2xl space-y-3 text-left">
                                <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                                  <div className="truncate max-w-[250px]">
                                    <h4 className="text-xs font-bold text-slate-200 truncate">{res.file_name || res.filename || 'Resume.pdf'}</h4>
                                    <span className="text-[8px] text-slate-500">Uploaded on {formatDate(res.created_at)}</span>
                                  </div>
                                  <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                                    res.ats_score >= 70 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  }`}>
                                    {res.ats_score}% ATS score
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 leading-relaxed">
                                  <span className="font-bold text-indigo-400 block mb-0.5 uppercase text-[8px] tracking-wider">Detected Skills:</span>
                                  {res.skills_detected?.join(', ') || 'No detected skills listed.'}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {modalTab === 'interviews' && (
                        <div className="space-y-4">
                          {studentHistory.interviews?.length === 0 ? (
                            <div className="text-center py-8 text-xs text-slate-500">No mock interview rounds completed yet.</div>
                          ) : (
                            studentHistory.interviews.map((h: any) => (
                              <div key={h.id} className="bg-slate-950 p-4 border border-slate-850 rounded-2xl space-y-3 text-left">
                                <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-200">{h.role_target} Mock</h4>
                                    <span className="text-[8px] text-slate-500">{h.type} Interview • {formatDate(h.created_at)}</span>
                                  </div>
                                  <span className="text-[10px] font-black text-indigo-400">{h.overall_score}% Rating</span>
                                </div>
                                <div className="grid grid-cols-4 gap-2 text-center text-[9px] bg-slate-900/60 p-2 rounded-xl border border-slate-850/40">
                                  <div>
                                    <span className="text-slate-500 font-bold block">Comm</span>
                                    <span className="font-black text-slate-200">{h.communication_score}%</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold block">Conf</span>
                                    <span className="font-black text-slate-200">{h.confidence_score}%</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold block">Gram</span>
                                    <span className="font-black text-slate-200">{h.grammar_score}%</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold block">Speed</span>
                                    <span className="font-black text-slate-200">{h.speaking_speed_wpm} WPM</span>
                                  </div>
                                </div>
                                <div className="text-[10px] text-slate-400 leading-relaxed bg-slate-900/40 p-2.5 rounded-lg">
                                  {h.summary}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {modalTab === 'coding' && (
                        <div className="space-y-3">
                          {studentHistory.coding?.length === 0 ? (
                            <div className="text-center py-8 text-xs text-slate-500">No coding submissions recorded.</div>
                          ) : (
                            studentHistory.coding.map((c: any) => (
                              <div key={c.id} className="flex justify-between items-center bg-slate-950 p-3.5 border border-slate-850 rounded-2xl text-left">
                                <div className="space-y-0.5">
                                  <h4 className="text-xs font-bold text-slate-200">{c.question_title || `Question ${c.question_id?.toUpperCase()}`}</h4>
                                  <span className="text-[8.5px] text-slate-500 uppercase font-bold">{c.language} • {formatDate(c.created_at)}</span>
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
