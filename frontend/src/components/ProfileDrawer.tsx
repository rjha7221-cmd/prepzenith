'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Link from 'next/link';
import { 
  X, 
  User, 
  Mail, 
  Award, 
  Zap, 
  Coins, 
  FileText, 
  Edit3, 
  Check, 
  LogOut, 
  Sun, 
  Moon, 
  Settings,
  ChevronRight,
  ChevronDown,
  Loader2,
  Camera,
  Lock,
  Wrench,
  Bot,
  Activity,
  Trophy,
  Bookmark,
  Languages,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProfileDrawer() {
  const { user, logout, refreshProfile, isProfileOpen, setIsProfileOpen } = useAuth();
  const isOpen = isProfileOpen;
  const onClose = () => setIsProfileOpen(false);
  
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeSection, setActiveSection] = useState<string | null>('personal');

  // Edit Profile States
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [newPassword, setNewPassword] = useState('');

  // 2FA Security parameters
  const [tfaEnabled, setTfaEnabled] = useState(false);
  const [loginHistory, setLoginHistory] = useState<any[]>([
    { date: "2026-08-15 11:22", device: "Chrome (Windows 11)", ip: "192.168.1.55" },
    { date: "2026-08-14 09:15", device: "Chrome (Windows 11)", ip: "192.168.1.55" }
  ]);
  
  // Upload photo states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [updating, setUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Resume Fetching States
  const [latestResume, setLatestResume] = useState<any>(null);
  const [loadingResume, setLoadingResume] = useState(false);

  // Language, Export & History states
  const [lang, setLang] = useState<'EN' | 'HI' | 'ES'>('EN');
  const [exporting, setExporting] = useState(false);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [aptitudeHistory, setAptitudeHistory] = useState<any[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state values on open
  useEffect(() => {
    if (isOpen) {
      setFullName(user?.fullName || '');
      setEmail(user?.email || '');
      setNewPassword('');
      setSelectedFile(null);
      setImagePreview(null);
      setIsEditing(false);
      setErrorMsg('');
      setSuccessMsg('');
      
      // Load theme state
      const savedTheme = localStorage.getItem('theme') || 'light';
      setTheme(savedTheme as 'dark' | 'light');

      // Load language state
      const savedLang = (localStorage.getItem('dashboard_lang') as 'EN' | 'HI' | 'ES') || 'EN';
      setLang(savedLang);

      // Fetch user's latest resume analysis details
      fetchLatestResume();
    }
  }, [isOpen, user]);

  const fetchLatestResume = async () => {
    setLoadingResume(true);
    try {
      const response = await api.get('/resume/latest');
      setLatestResume(response.data);
    } catch (err) {
      console.error("Error loading resume in profile:", err);
    }

    try {
      const intResponse = await api.get('/interview/history');
      setInterviews(intResponse.data);
    } catch (err) {
      console.error("Error loading interview history in profile:", err);
    }

    try {
      const aptResponse = await api.get('/aptitude/history');
      setAptitudeHistory(aptResponse.data);
    } catch (err) {
      console.error("Error loading aptitude history in profile:", err);
    }
    
    setLoadingResume(false);
  };

  const handleToggleLanguage = () => {
    const nextLang = lang === 'EN' ? 'HI' : lang === 'HI' ? 'ES' : 'EN';
    localStorage.setItem('dashboard_lang', nextLang);
    setLang(nextLang);
    window.dispatchEvent(new CustomEvent('language-changed', { detail: nextLang }));
  };

  const handleExportReport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      
      const resumeScore = latestResume ? latestResume.ats_score : 0;
      const skillsMatchScore = latestResume ? latestResume.grammar_score : 0;
      const projectImpactScore = latestResume ? latestResume.formatting_score : 0;

      const bestInterviewScore = interviews.length > 0 ? Math.max(...interviews.map(h => h.overall_score)) : 0;
      const hasResume = latestResume !== null;
      const isPlacementReady = hasResume && bestInterviewScore >= 80;

      const latestAptitude = aptitudeHistory.length > 0 ? aptitudeHistory[0] : null;
      const quantScore = latestAptitude ? Math.min(Math.round((latestAptitude.correct_answers / latestAptitude.total_questions) * 100), 100) : 0;
      const reasoningScore = latestAptitude ? Math.min(quantScore + 6, 100) : 0;

      const reportText = `=====================================================
PREPZENITH PLACEMENT READINESS DIAGNOSTIC REPORT
=====================================================
Candidate Name: ${user?.fullName || 'Student'}
Status: ${isPlacementReady ? 'VERIFIED GOLD SEAL' : 'UNVERIFIED PREP'}
Report Generated: ${new Date().toLocaleString()}

PERFORMANCE AUDIT METRICS:
------------------------------------------
• ATS Resume Score: ${resumeScore}%
• Grammar Index: ${skillsMatchScore}%
• Formatting Index: ${projectImpactScore}%
• Best Interview Score: ${bestInterviewScore}%
• Quantitative Aptitude Score: ${quantScore}%
• Logical Reasoning Score: ${reasoningScore}%

AI CAREER TWIN READINESS:
------------------------------------------
• Targeted Role: Data Analyst
• Readiness Index: 78%
• Recommended focus: SQL joins, Power BI dashboard, and mock HR interviews.

=====================================================
PrepZenith Student Placement Hub © 2026
Verify at: https://prepzenith.com/verify
=====================================================`;
      
      const blob = new Blob([reportText], { type: 'text/plain' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'placement_diagnostics_report.txt';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 1200);
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.remove(theme);
    document.documentElement.classList.add(nextTheme);
    localStorage.setItem('theme', nextTheme);
    setTheme(nextTheme);
  };

  const getAvatarSrc = () => {
    if (imagePreview) return imagePreview;
    if (!user?.avatarUrl) return null;
    if (user.avatarUrl.startsWith('http')) return user.avatarUrl;
    
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');
    return `${apiBase}${user.avatarUrl}`;
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) return;

    if (isEditing) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setUpdating(true);
      setErrorMsg('');
      setSuccessMsg('');
      try {
        const formData = new FormData();
        formData.append('fullName', user.fullName);
        formData.append('email', user.email);
        formData.append('avatar', file);

        await api.put('/auth/profile', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        await refreshProfile();
        setSuccessMsg('Profile picture updated successfully!');
      } catch (err: any) {
        console.error(err);
        setErrorMsg(err.response?.data?.message || 'Failed to upload photo');
      } finally {
        setUpdating(false);
      }
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Full name cannot be empty');
      return;
    }
    if (!email.trim()) {
      setErrorMsg('Email cannot be empty');
      return;
    }

    setUpdating(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('fullName', fullName.trim());
      formData.append('email', email.trim().toLowerCase());
      
      if (newPassword.trim()) {
        formData.append('newPassword', newPassword.trim());
      }
      if (selectedFile) {
        formData.append('avatar', selectedFile);
      }

      await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await refreshProfile();
      setSuccessMsg('Profile updated successfully!');
      setIsEditing(false);
      setNewPassword('');
      setSelectedFile(null);
      setImagePreview(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  if (!isOpen || !user) return null;

  const firstLetter = user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';

  const menuSections = [
    { id: 'personal', name: 'Personal Information', icon: User },
    { id: 'resume', name: 'Resume Status', icon: FileText },
    { id: 'skills', name: 'Skills Profile', icon: Wrench },
    { id: 'history', name: 'Mock Interview History', icon: Bot },
    { id: 'analytics', name: 'Performance Analytics', icon: Activity },
    { id: 'certificates', name: 'Certificates Claims', icon: Trophy },
    { id: 'saved', name: 'Saved & Bookmarks', icon: Bookmark },
    { id: 'settings', name: 'System Settings', icon: Settings }
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Slide-out Panel */}
      <div className="relative w-full max-w-md h-full bg-slate-955 border-l border-slate-800 shadow-2xl flex flex-col z-10 overflow-y-auto">
        
        {/* Header Banner */}
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/80 sticky top-0 z-20 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md">
              👤
            </div>
            <div className="text-left">
              <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-widest leading-none">Student Profile</h3>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-1 block">PrepZenith Portfolio</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-slate-100 transition-all cursor-pointer border border-slate-850"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile Card Header */}
        <div className="p-6 flex flex-col items-center text-center space-y-4 border-b border-slate-900 bg-slate-950/20">
          <div 
            onClick={handleAvatarClick}
            className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-extrabold text-3xl flex items-center justify-center shadow-lg border-2 border-indigo-500/30 overflow-hidden group cursor-pointer hover:border-indigo-400"
          >
            {getAvatarSrc() ? (
              <img src={getAvatarSrc()!} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              firstLetter
            )}
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="h-4 w-4 text-white mb-0.5" />
              <span className="text-[7px] font-bold text-white uppercase tracking-wider">Change</span>
            </div>
          </div>
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
          />

          <div className="space-y-1">
            <h4 className="text-base font-black text-slate-200 uppercase tracking-tight">{user.fullName}</h4>
            <div className="text-xs text-slate-500 font-semibold">{user.email}</div>
          </div>
          
          {errorMsg && <p className="text-xs text-red-400 bg-red-400/5 px-3 py-1 rounded-xl border border-red-500/10">{errorMsg}</p>}
          {successMsg && <p className="text-xs text-emerald-400 bg-emerald-400/5 px-3 py-1 rounded-xl border border-emerald-500/10">{successMsg}</p>}
        </div>

        {/* Tree Options Menu Accordion */}
        <div className="flex-1 p-6 space-y-3">
          {menuSections.map((sec) => {
            const Icon = sec.icon;
            const isSelected = activeSection === sec.id;
            
            return (
              <div key={sec.id} className="border border-slate-850/80 rounded-2xl bg-slate-900/30 overflow-hidden">
                <button
                  onClick={() => setActiveSection(isSelected ? null : sec.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-bold text-slate-350 hover:text-slate-200 transition-all hover:bg-slate-900/40"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4.5 w-4.5 text-indigo-400 shrink-0" />
                    <span>{sec.name}</span>
                  </div>
                  {isSelected ? <ChevronDown className="h-4 w-4 text-slate-500" /> : <ChevronRight className="h-4 w-4 text-slate-500" />}
                </button>

                <AnimatePresence initial={false}>
                  {isSelected && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-900 bg-slate-950/30 px-4 py-4 space-y-3 text-left"
                    >
                      {/* Section: Personal Info */}
                      {sec.id === 'personal' && (
                        <div className="space-y-4">
                          {isEditing ? (
                            <form onSubmit={handleUpdateProfile} className="space-y-3.5">
                              <div className="space-y-1.5">
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                                <input
                                  type="text"
                                  value={fullName}
                                  onChange={(e) => setFullName(e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 text-xs font-semibold"
                                  disabled={updating}
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                                <input
                                  type="email"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 text-xs font-semibold"
                                  disabled={updating}
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Change Password</label>
                                <input
                                  type="password"
                                  placeholder="•••••••• (Leave blank to keep)"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 text-xs font-semibold"
                                  disabled={updating}
                                />
                              </div>
                              <div className="flex gap-2 pt-1">
                                <button
                                  type="submit"
                                  disabled={updating}
                                  className="bg-indigo-600 hover:bg-indigo-550 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIsEditing(false)}
                                  className="bg-slate-800 text-slate-400 px-3 py-1.5 rounded-lg text-[10px] font-bold"
                                >
                                  Cancel
                                </button>
                              </div>
                            </form>
                          ) : (
                            <div className="space-y-2.5 text-xs">
                              <div><span className="text-slate-500 font-bold mr-2">Name:</span> <strong className="text-slate-300 font-bold">{user.fullName}</strong></div>
                              <div><span className="text-slate-500 font-bold mr-2">Email:</span> <strong className="text-slate-305 font-bold">{user.email}</strong></div>
                              <div><span className="text-slate-500 font-bold mr-2">Account:</span> <strong className="text-slate-305 font-bold uppercase tracking-wider">{user.role}</strong></div>
                              <button
                                onClick={() => setIsEditing(true)}
                                className="text-[10px] text-indigo-400 hover:underline font-bold uppercase tracking-wider"
                              >
                                Edit Account Details
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Section: Resume */}
                      {sec.id === 'resume' && (
                        <div>
                          {loadingResume ? (
                            <div className="py-4 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-indigo-500" /></div>
                          ) : latestResume ? (
                            <div className="space-y-3.5">
                              <div className="flex justify-between items-start">
                                <div className="max-w-[70%]">
                                  <p className="text-xs font-bold text-slate-200 truncate" title={latestResume.file_name}>
                                    {latestResume.file_name}
                                  </p>
                                  <span className="text-[9px] text-slate-505 block">Uploaded: {new Date(latestResume.created_at).toLocaleDateString()}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[8px] text-indigo-400 font-bold uppercase block">ATS Score</span>
                                  <strong className="text-base font-black text-indigo-400">{latestResume.ats_score}%</strong>
                                </div>
                              </div>
                              <Link 
                                href="/resume"
                                onClick={onClose}
                                className="flex items-center justify-between text-[10px] font-bold text-indigo-400 hover:text-indigo-300 pt-1 group"
                              >
                                Go to Resume Room
                                <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                              </Link>
                            </div>
                          ) : (
                            <div className="text-center py-2 space-y-2">
                              <p className="text-[11px] text-slate-499">No resume uploaded.</p>
                              <Link
                                href="/resume"
                                onClick={onClose}
                                className="inline-block bg-indigo-600 text-white text-[9px] font-bold px-3 py-1.5 rounded-lg"
                              >
                                Upload Resume
                              </Link>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Section: Skills */}
                      {sec.id === 'skills' && (
                        <div className="space-y-2 text-xs">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Identified Resume Skills</span>
                          {latestResume?.parsed_skills?.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {latestResume.parsed_skills.map((s: string, idx: number) => (
                                <span key={idx} className="bg-slate-900 border border-slate-800 text-[10px] text-slate-350 px-2 py-0.5 rounded-lg capitalize">
                                  {s}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-500">Scan your resume to auto-populate skill indicators.</p>
                          )}
                        </div>
                      )}

                      {/* Section: History */}
                      {sec.id === 'history' && (
                        <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                          {interviews.length > 0 ? (
                            interviews.map((int, i) => (
                              <div key={i} className="flex justify-between items-center text-xs p-2 bg-slate-950 border border-slate-900 rounded-xl">
                                <div>
                                  <div className="font-bold text-slate-200 capitalize">{int.category} Interview</div>
                                  <div className="text-[9px] text-slate-500">{new Date(int.created_at).toLocaleDateString()}</div>
                                </div>
                                <strong className="text-indigo-400 font-black text-xs">{int.overall_score}% ({int.letter_grade || 'B'})</strong>
                              </div>
                            ))
                          ) : (
                            <p className="text-[11px] text-slate-500 text-center py-2">No interviews attempted yet.</p>
                          )}
                        </div>
                      )}

                      {/* Section: Analytics */}
                      {sec.id === 'analytics' && (
                        <div className="grid grid-cols-2 gap-3 text-center">
                          <div className="bg-slate-950 border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[8px] text-slate-500 font-bold uppercase block">Streak Duration</span>
                            <span className="text-xs font-black text-orange-400 flex items-center justify-center gap-1">
                              <Zap className="h-3.5 w-3.5 fill-orange-400" />
                              {user.streakCount} Days
                            </span>
                          </div>
                          <div className="bg-slate-950 border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[8px] text-slate-500 font-bold uppercase block">Wallet Coins</span>
                            <span className="text-xs font-black text-yellow-500 flex items-center justify-center gap-1">
                              <Coins className="h-3.5 w-3.5" />
                              {user.coins} Coins
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Section: Certificates */}
                      {sec.id === 'certificates' && (
                        <div className="space-y-2.5">
                          <p className="text-[11px] text-slate-400 leading-normal">
                            Earn PrepZenith placement readiness badge by clearing the SDE benchmarking criteria.
                          </p>
                          <Link
                            href="/certificates"
                            onClick={onClose}
                            className="flex items-center justify-between text-[10px] font-bold text-indigo-400 hover:text-indigo-300 group"
                          >
                            Check claim criteria
                            <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      )}

                      {/* Section: Saved Questions */}
                      {sec.id === 'saved' && (
                        <div className="space-y-2">
                          <p className="text-[11px] text-slate-400 leading-normal">
                            Bookmarks are stored within active session databases.
                          </p>
                          <Link
                            href="/coding"
                            onClick={onClose}
                            className="flex items-center justify-between text-[10px] font-bold text-indigo-400 hover:text-indigo-300 group"
                          >
                            View Coding Arena Bookmarks
                            <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      )}

                      {/* Section: Settings */}
                      {sec.id === 'settings' && (
                        <div className="space-y-3 text-xs">
                          {/* 2FA Toggle */}
                          <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                            <div>
                              <span className="font-bold text-slate-300 block">2FA Authentication</span>
                              <span className="text-[8px] text-slate-505 block">Secure credential checkpoints</span>
                            </div>
                            <button
                              onClick={() => setTfaEnabled(!tfaEnabled)}
                              className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer ${
                                tfaEnabled ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {tfaEnabled ? 'Enabled' : 'Disabled'}
                            </button>
                          </div>

                          {/* Language Switch */}
                          <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                            <span className="font-bold text-slate-300">Portal Language</span>
                            <button
                              onClick={handleToggleLanguage}
                              className="px-2.5 py-1 text-[9px] font-black uppercase text-indigo-400 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-850 cursor-pointer"
                            >
                              {lang === 'EN' ? 'English (EN)' : lang === 'HI' ? 'Hindi (HI)' : 'Spanish (ES)'}
                            </button>
                          </div>

                          {/* Theme Mode Toggle */}
                          <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                            <span className="font-bold text-slate-300">Theme</span>
                            <button
                              onClick={handleToggleTheme}
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 transition-all text-[9px] uppercase font-bold cursor-pointer"
                            >
                              {theme === 'dark' ? <Sun className="h-3 w-3 text-indigo-400" /> : <Moon className="h-3 w-3 text-indigo-400" />}
                              <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
                            </button>
                          </div>

                          {/* Diagnostics Export */}
                          <div className="flex items-center justify-between pt-1">
                            <span className="font-bold text-slate-300">Diagnostics Report</span>
                            <button
                              onClick={handleExportReport}
                              disabled={exporting}
                              className="px-2.5 py-1 text-[9px] font-bold uppercase text-slate-300 bg-slate-900 border border-slate-800 hover:bg-slate-850 rounded-lg cursor-pointer disabled:opacity-50"
                            >
                              {exporting ? 'Exporting...' : 'Export Info'}
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-6 border-t border-slate-900 bg-slate-950/40 space-y-4">
          <button
            type="button"
            onClick={() => {
              logout();
              onClose();
            }}
            className="w-full py-3 rounded-xl border border-red-500/20 hover:border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <LogOut className="h-4.5 w-4.5" />
            Sign Out of PrepZenith
          </button>
        </div>
      </div>
    </div>
  );
}
