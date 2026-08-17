'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Flame, 
  FileText, 
  Bot, 
  Brain, 
  Calendar, 
  CheckSquare, 
  ArrowRight, 
  TrendingUp, 
  ChevronRight,
  Sparkles,
  AlertCircle,
  Clock,
  CheckCircle2,
  Lock,
  MessageSquare,
  Bell,
  Terminal,
  Cpu,
  User
} from 'lucide-react';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  // Dashboard stats states
  const [latestResume, setLatestResume] = useState<any>(null);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [codingHistory, setCodingHistory] = useState<any[]>([]);
  const [aptitudeHistory, setAptitudeHistory] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [lang, setLang] = useState<'EN' | 'HI' | 'ES'>('EN');
  const [exporting, setExporting] = useState(false);

  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Load real-time activity feed notifications
  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const response = await api.get('/auth/activity-feed');
        // Map the items to include the React icon node
        const mapped = response.data.map((item: any) => ({
          ...item,
          icon: <User className="h-3.5 w-3.5 text-indigo-400" />
        }));
        setNotifications(mapped);
      } catch (err) {
        console.error("Error loading activity feed notifications:", err);
      }
    };
    fetchFeed();
    // Poll every 15 seconds for new signups dynamically
    const timer = setInterval(fetchFeed, 15000);
    return () => clearInterval(timer);
  }, []);

  const [claimedToday, setClaimedToday] = useState(false);
  const [claimingRewards, setClaimingRewards] = useState(false);
  const { refreshProfile } = useAuth();

  // Daily Quiz States
  const [selectedQuizOption, setSelectedQuizOption] = useState<string | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizIsCorrect, setQuizIsCorrect] = useState(false);
  const [quizStreak, setQuizStreak] = useState(0);

  // Load today's quiz status & streak
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const todayStr = new Date().toISOString().split('T')[0];
      const savedQuiz = localStorage.getItem(`daily_quiz_answered_${todayStr}`);
      if (savedQuiz) {
        const parsed = JSON.parse(savedQuiz);
        setSelectedQuizOption(parsed.selectedOption);
        setQuizAnswered(true);
        setQuizIsCorrect(parsed.isCorrect);
      }

      const savedStreak = parseInt(localStorage.getItem('daily_quiz_streak') || '0', 10);
      setQuizStreak(savedStreak);
    }
  }, []);

  // Web Audio Synthesizer for correct/incorrect answers sound effects
  const playSoundEffect = (type: 'success' | 'failure') => {
    if (typeof window === 'undefined') return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (type === 'success') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(145, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn("AudioContext playback blocked:", e);
    }
  };

  const handleAnswerQuiz = async (optionKey: string, correctKey: string) => {
    if (quizAnswered) return;
    
    const isCorrect = optionKey === correctKey;
    setSelectedQuizOption(optionKey);
    setQuizAnswered(true);
    setQuizIsCorrect(isCorrect);
    
    const todayStr = new Date().toISOString().split('T')[0];
    localStorage.setItem(`daily_quiz_answered_${todayStr}`, JSON.stringify({
      selectedOption: optionKey,
      isCorrect
    }));
    
    if (isCorrect) {
      playSoundEffect('success');
      const newStreak = quizStreak + 1;
      setQuizStreak(newStreak);
      localStorage.setItem('daily_quiz_streak', newStreak.toString());
      
      try {
        const response = await api.post('/auth/add-rewards', { xp: 30, coins: 15 });
        alert(`🎉 Correct Answer!\nAwarded: +30 XP & +15 Coins!\nStreak: ${newStreak} Days 🔥`);
        await refreshProfile();
      } catch (err) {
        console.error("Error claiming quiz rewards:", err);
      }
    } else {
      playSoundEffect('failure');
      setQuizStreak(0);
      localStorage.setItem('daily_quiz_streak', '0');
    }
  };

  // Load language settings from localStorage & sync changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = (localStorage.getItem('dashboard_lang') as 'EN' | 'HI' | 'ES') || 'EN';
      setLang(savedLang);

      const handleLangChange = (e: any) => {
        setLang(e.detail);
      };
      window.addEventListener('language-changed', handleLangChange);
      return () => window.removeEventListener('language-changed', handleLangChange);
    }
  }, []);

  // Load claimed status from localStorage
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const claimed = localStorage.getItem(`daily_quest_claimed_${today}`) === 'true';
    setClaimedToday(claimed);
  }, []);

  const handleClaimRewards = async () => {
    setClaimingRewards(true);
    try {
      const response = await api.post('/auth/add-rewards', { xp: 150, coins: 50 });
      alert(`🎉 Congratulations! Daily Challenge Completed.\nAwarded: +150 XP & +50 Coins!\n(Your Level updated to: LVL ${response.data.level})`);
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`daily_quest_claimed_${today}`, 'true');
      setClaimedToday(true);
      await refreshProfile();
    } catch (e) {
      console.error(e);
      alert("Failed to claim rewards. Make sure you are logged in and backend is active.");
    } finally {
      setClaimingRewards(false);
    }
  };

  // Update clock dynamically
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format: "OCTOBER 28, 2023 | 09:45 AM"
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      setCurrentTime(`${dateStr} | ${timeStr}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Fetch student stats
  useEffect(() => {
    if (user) {
      async function fetchStats() {
        try {
          // Fetch resume
          try {
            const resData = await api.get('/resume/latest');
            setLatestResume(resData.data);
          } catch (e) {
            console.log("No resume analyzed yet.");
          }

          // Fetch interviews
          try {
            const intData = await api.get('/interview/history');
            setInterviews(intData.data);
          } catch (e) {
            console.log("No interviews completed yet.");
          }

          // Fetch coding history
          try {
            const codeData = await api.get('/coding/history');
            setCodingHistory(codeData.data);
          } catch (e) {
            console.log("No coding submissions yet.");
          }

          // Fetch aptitude history
          try {
            const aptData = await api.get('/aptitude/history');
            setAptitudeHistory(aptData.data);
          } catch (e) {
            console.log("No aptitude tests yet.");
          }
        } catch (err) {
          console.error("Error loading dashboard stats:", err);
        } finally {
          setLoadingStats(false);
        }
      }
      fetchStats();
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="text-sm text-slate-400">Loading student profile...</p>
        </div>
      </div>
    );
  }

  // Get active values (mapping from live backend statistics, falling back to mock screenshot specs)
  const resumeScore = latestResume ? latestResume.ats_score : 0;
  const skillsMatchScore = latestResume ? latestResume.grammar_score : 0;
  const projectImpactScore = latestResume ? latestResume.formatting_score : 0;

  // Multi language and exporting states

  // Translations dictionary
  const translations: any = {
    EN: {
      welcome: "Welcome back",
      ready: "Ready for placement?",
      heatmap: "Placement Skill Heatmap",
      recs: "AI Prep Recommendations",
      twin: "Your AI Career Twin",
      twinGoal: "Goal: Data Analyst",
      twinRecs: "AI Twin Recommendations",
      checklist: "Twin Goal Tracker Checklist",
      solved: "Completed",
      missing: "Missing",
      inProgress: "In Progress",
      challenges: "Coding Arena Challenges",
      activePlay: "Active practice questions",
      submit: "Submit Code"
    },
    HI: {
      welcome: "वापसी पर स्वागत है",
      ready: "प्लेसमेंट के लिए तैयार हैं?",
      heatmap: "प्लेसमेंट कौशल हीटमैप",
      recs: "एआई तैयारी सुझाव",
      twin: "आपका एआई करियर ट्विन",
      twinGoal: "लक्ष्य: डेटा विश्लेषक",
      twinRecs: "एआई ट्विन सिफारिशें",
      checklist: "ट्विन लक्ष्य ट्रैकर चेकलिस्ट",
      solved: "पूरा हो गया",
      missing: "लापता",
      inProgress: "प्रगति पर है",
      challenges: "कोडिंग एरिना चुनौतियां",
      activePlay: "सक्रिय अभ्यास प्रश्न",
      submit: "कोड सबमिट करें"
    },
    ES: {
      welcome: "Bienvenido de nuevo",
      ready: "¿Listo para la colocación?",
      heatmap: "Mapa de calor de habilidades",
      recs: "Recomendaciones de IA",
      twin: "Tu gemelo de carrera IA",
      twinGoal: "Objetivo: Analista de datos",
      twinRecs: "Recomendaciones del gemelo IA",
      checklist: "Lista de objetivos del gemelo",
      solved: "Completado",
      missing: "Faltante",
      inProgress: "En progreso",
      challenges: "Desafíos de codificación",
      activePlay: "Preguntas de práctica activas",
      submit: "Enviar código"
    }
  };

  const t = translations[lang] || translations.EN;

  const handleExportReport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      // Generate real printable report text content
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
  const experienceScore = latestResume ? Math.min(latestResume.ats_score + 2, 100) : 0;

  const hasResume = latestResume !== null;
  const bestInterviewScore = interviews.length > 0 ? Math.max(...interviews.map(h => h.overall_score)) : 0;
  const isPlacementReady = hasResume && bestInterviewScore >= 80;

  const latestAptitude = aptitudeHistory.length > 0 ? aptitudeHistory[0] : null;
  const quantScore = latestAptitude ? Math.min(Math.round((latestAptitude.correct_answers / latestAptitude.total_questions) * 100), 100) : 0;
  const reasoningScore = latestAptitude ? Math.min(quantScore + 6, 100) : 0;
  const verbalScore = latestAptitude ? Math.min(Math.round(quantScore * 0.9), 100) : 0;

  // Concentric circle dash arrays
  const circ1Offset = 100 - quantScore;
  const circ2Offset = 100 - reasoningScore;
  const circ3Offset = 100 - verbalScore;

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        {/* Left Sidebar */}
        <Sidebar className="hidden lg:flex shrink-0 rounded-3xl border border-slate-800 bg-slate-950/50" />

        {/* Right Dashboard Area */}
        <main className="flex-1 space-y-6 overflow-y-auto pb-12">
          
          {/* Sub Header Title Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight flex items-center flex-wrap gap-2">
                DASHBOARD | {t.welcome}, {user.fullName.split(' ')[0]}!
                {isPlacementReady ? (
                  <span className="inline-flex items-center gap-1 text-[9px] font-black bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-955 px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow shadow-amber-500/25 select-none animate-pulse">
                    ★ PLACEMENT READY VERIFIED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[8px] font-bold bg-slate-900 border border-slate-850 text-slate-500 px-2.5 py-0.5 rounded-full uppercase tracking-wider select-none">
                    Unverified ({bestInterviewScore >= 80 ? 'Resume analyzed needed' : 'Reach 80+ in mocks'})
                  </span>
                )}
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            
             {/* Quick action buttons */}
             <div className="flex items-center gap-2 relative">
               <button 
                 type="button" 
                 onClick={() => window.dispatchEvent(new CustomEvent('open-support-chat'))}
                className="p-2 text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-850 hover:bg-slate-800 rounded-xl transition-all cursor-pointer flex items-center justify-center"
                title="Support Chat"
              >
                <MessageSquare className="h-4.5 w-4.5" />
              </button>
              
              <div className="relative">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setHasUnreadNotifications(false);
                  }}
                  className="p-2 text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-850 hover:bg-slate-800 rounded-xl transition-all cursor-pointer flex items-center justify-center relative"
                  title="Notifications"
                >
                  {hasUnreadNotifications && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                  )}
                  <Bell className="h-4.5 w-4.5" />
                </button>
                
                {/* Notifications Dropdown Panel */}
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2.5 w-80 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl z-50 space-y-3.5 origin-top-right text-left"
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-slate-850">
                        <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                          <Bell className="h-4 w-4 text-indigo-450" />
                          Notifications
                        </span>
                        <button
                          onClick={() => {
                            setNotifications([]);
                            setShowNotifications(false);
                          }}
                          className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase transition-all"
                        >
                          Clear All
                        </button>
                      </div>

                      <div className="space-y-2.5 max-h-[240px] overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="text-center py-6 text-slate-500 text-xs">
                            No notifications to display.
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className="flex gap-3 bg-slate-950/40 border border-slate-850/50 p-2.5 rounded-xl">
                              <div className="text-indigo-400 mt-0.5 shrink-0">
                                {n.icon}
                              </div>
                              <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-slate-200 leading-normal">{n.message}</p>
                                <span className="text-[9px] font-bold text-slate-500 block">{n.time}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Daily Challenge Quest Card */}
          {(() => {
            const todayStr = new Date().toISOString().split('T')[0];
            const codingToday = codingHistory.filter(h => h.submitted_at?.startsWith(todayStr)).length;
            const codingDone = codingToday >= 1;

            const aptitudeToday = aptitudeHistory
              .filter(h => h.completed_at?.startsWith(todayStr))
              .reduce((sum, h) => sum + h.total_questions, 0);
            const aptitudeDone = aptitudeToday >= 5;

            const interviewsToday = interviews.filter(h => h.created_at?.startsWith(todayStr)).length;
            const interviewDone = interviewsToday >= 1;

            let questCompletedCount = 0;
            if (codingDone) questCompletedCount += 1;
            if (aptitudeDone) questCompletedCount += 1;
            if (interviewDone) questCompletedCount += 1;

            const dailyProgress = questCompletedCount / 3;

            return (
              <motion.div 
                whileHover={{ scale: 1.01, y: -1 }}
                className="bg-white dark:bg-[#090d16]/75 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 hover:border-indigo-500/30 dark:hover:border-indigo-500/30 transition-all relative overflow-hidden group shadow-xl"
              >
                <div className="absolute -inset-px bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-2xl opacity-100 pointer-events-none" />
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
                  
                  {/* Left Side: Challenge details & progress */}
                  <div className="space-y-3.5 flex-1">
                    <div className="space-y-1">
                      <span className="text-[9px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">DAILY PLACEMENT QUEST</span>
                      <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">Complete Today's Tasks to unlock the <span className="text-yellow-500 dark:text-yellow-400 font-black">Daily Champion Badge</span></h2>
                      <p className="text-[10px] text-slate-650 dark:text-slate-350 leading-normal">Solve 1 Coding Arena question, finish 5 Aptitude practice questions, and complete 1 AI mock recruiter session today!</p>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="space-y-1.5 max-w-md">
                      <div className="flex justify-between text-[9px] font-bold text-slate-505 dark:text-slate-300 uppercase tracking-wider">
                        <span>QUEST PROGRESS ({Math.round(dailyProgress * 100)}%)</span>
                        <span>{questCompletedCount} / 3 Tasks Done</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-200 dark:border-slate-850">
                        <div 
                          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${dailyProgress * 100}%` }} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Center Checklist Quests status */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:border-l border-slate-200 dark:border-slate-850 sm:pl-6 shrink-0 min-w-[280px]">
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-black shrink-0 ${
                        codingDone ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-600 dark:text-emerald-400' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-400 dark:text-slate-505'
                      }`}>
                        {codingDone ? '✓' : '1'}
                      </div>
                      <div className="text-[10px] leading-tight">
                        <div className="font-bold text-slate-800 dark:text-slate-200">Coding challenge</div>
                        <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium">{codingDone ? 'Completed!' : '0 / 1 solved'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-black shrink-0 ${
                        aptitudeDone ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-600 dark:text-emerald-400' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-400 dark:text-slate-505'
                      }`}>
                        {aptitudeDone ? '✓' : '5'}
                      </div>
                      <div className="text-[10px] leading-tight">
                        <div className="font-bold text-slate-800 dark:text-slate-200">Aptitude quests</div>
                        <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium">{aptitudeDone ? 'Completed!' : `${aptitudeToday} / 5 solved`}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-black shrink-0 ${
                        interviewDone ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-600 dark:text-emerald-400' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-400 dark:text-slate-505'
                      }`}>
                        {interviewDone ? '✓' : '1'}
                      </div>
                      <div className="text-[10px] leading-tight">
                        <div className="font-bold text-slate-800 dark:text-slate-200">AI Mock interview</div>
                        <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium">{interviewDone ? 'Completed!' : `${interviewsToday} / 1 session done`}</p>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Claim reward controls */}
                  <div className="flex flex-col items-center justify-center shrink-0 sm:border-l border-slate-200 dark:border-slate-850 sm:pl-6 min-w-[120px] space-y-1.5 text-center">
                    <div className="relative flex items-center justify-center">
                      <Trophy className={`h-8 w-8 transition-all duration-300 ${
                        claimedToday 
                          ? 'text-yellow-600 scale-95 opacity-50' 
                          : dailyProgress === 1 
                            ? 'text-yellow-400 animate-bounce' 
                            : 'text-slate-400 dark:text-slate-650'
                      }`} />
                      {dailyProgress === 1 && !claimedToday && (
                        <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                        </span>
                      )}
                    </div>
                    
                    <button
                      disabled={dailyProgress < 1 || claimedToday || claimingRewards}
                      onClick={handleClaimRewards}
                      className={`w-full py-2 px-3 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                        claimedToday
                          ? 'bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-slate-400 dark:text-slate-500 font-semibold'
                          : dailyProgress === 1
                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10 active:scale-95'
                            : 'bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-850 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
                      }`}
                    >
                      {claimedToday ? 'Claimed' : dailyProgress === 1 ? 'Claim +150 XP' : 'Locked'}
                    </button>
                  </div>

                </div>
              </motion.div>
            );
          })()}

          {/* Three Top Cards (Neon Glows) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: Resume Skills Match (Violet Glow) */}
            <motion.div 
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-violet-500/30 transition-all shadow-xl shadow-slate-950/20 relative group overflow-hidden"
            >
              <div className="absolute -inset-px bg-gradient-to-tr from-violet-600/10 to-purple-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">RESUME SCORING</span>
                  <div className="text-xs font-semibold text-violet-400">SKILLS MATCH</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-slate-100">{resumeScore}%</div>
                  <div className="text-[10px] font-bold text-violet-400">{skillsMatchScore}% Match</div>
                </div>
              </div>
              
              {/* Violet bar chart graphic */}
              <div className="h-16 flex items-end justify-between px-2 bg-slate-950/40 rounded-xl border border-slate-850/50 p-2.5">
                <svg className="h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                  <rect x="5" y="25" width="6" height="15" rx="1.5" fill="#7c3aed" filter="drop-shadow(0 0 2px rgba(124, 58, 237, 0.4))" />
                  <rect x="18" y="15" width="6" height="25" rx="1.5" fill="#a78bfa" />
                  <rect x="31" y="20" width="6" height="20" rx="1.5" fill="#7c3aed" filter="drop-shadow(0 0 2px rgba(124, 58, 237, 0.4))" />
                  <rect x="44" y="10" width="6" height="30" rx="1.5" fill="#c084fc" />
                  <rect x="57" y="22" width="6" height="18" rx="1.5" fill="#7c3aed" />
                  <rect x="70" y="5" width="6" height="35" rx="1.5" fill="#e879f9" filter="drop-shadow(0 0 3px rgba(232, 121, 249, 0.4))" />
                  <rect x="83" y="15" width="6" height="25" rx="1.5" fill="#7c3aed" />
                </svg>
              </div>

              <Link
                href="/resume"
                className="w-full py-2 bg-slate-950/80 hover:bg-violet-600 border border-slate-800 hover:border-violet-500 text-slate-300 hover:text-white text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center cursor-pointer text-center"
              >
                View Resume Report
              </Link>
            </motion.div>

            {/* Card 2: Resume Project Impact (Blue Glow) */}
            <motion.div 
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-blue-500/30 transition-all shadow-xl shadow-slate-950/20 relative group overflow-hidden"
            >
              <div className="absolute -inset-px bg-gradient-to-tr from-blue-600/10 to-indigo-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">RESUME SCORING</span>
                  <div className="text-xs font-semibold text-blue-400">PROJECT IMPACT</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-slate-100">{resumeScore}%</div>
                  <div className="text-[10px] font-bold text-blue-400">{projectImpactScore}% Score</div>
                </div>
              </div>

              {/* Blue Line Graph Graphic */}
              <div className="h-16 flex items-end justify-between bg-slate-950/40 rounded-xl border border-slate-850/50 overflow-hidden">
                <svg className="h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="blueGlowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d="M 0 35 Q 20 12, 40 28 T 80 8 T 100 22" fill="none" stroke="#3b82f6" strokeWidth="2" filter="drop-shadow(0 0 3px rgba(59, 130, 246, 0.6))" />
                  <path d="M 0 35 Q 20 12, 40 28 T 80 8 T 100 22 L 100 40 L 0 40 Z" fill="url(#blueGlowGrad)" />
                </svg>
              </div>

              <Link
                href="/resume"
                className="w-full py-2 bg-slate-950/80 hover:bg-blue-600 border border-slate-800 hover:border-blue-500 text-slate-300 hover:text-white text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center cursor-pointer text-center"
              >
                View Resume Report
              </Link>
            </motion.div>

            {/* Card 3: Experience Level Score (Cyan Glow) */}
            <motion.div 
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-cyan-500/30 transition-all shadow-xl shadow-slate-950/20 relative group overflow-hidden"
            >
              <div className="absolute -inset-px bg-gradient-to-tr from-cyan-600/10 to-teal-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">RESUME SCORING</span>
                  <div className="text-xs font-semibold text-cyan-400">EXPERIENCE</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-slate-100">{resumeScore}%</div>
                  <div className="text-[10px] font-bold text-cyan-400">{experienceScore}% Rating</div>
                </div>
              </div>

              {/* Cyan concentric progress ring */}
              <div className="h-16 flex items-center justify-center bg-slate-950/40 rounded-xl border border-slate-850/50 p-1">
                <svg className="h-14 w-14" viewBox="0 0 36 36">
                  {/* Outer circle */}
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#111827" strokeWidth="2.5" />
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="14" 
                    fill="none" 
                    stroke="#22d3ee" 
                    strokeWidth="2.5" 
                    strokeDasharray="80 100" 
                    strokeDashoffset="25" 
                    strokeLinecap="round" 
                    transform="rotate(-90 18 18)"
                    filter="drop-shadow(0 0 3px rgba(34, 211, 238, 0.5))"
                  />
                  {/* Inner circle */}
                  <circle cx="18" cy="18" r="10" fill="none" stroke="#111827" strokeWidth="2" />
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="10" 
                    fill="none" 
                    stroke="#0891b2" 
                    strokeWidth="2" 
                    strokeDasharray="65 100" 
                    strokeDashoffset="10" 
                    strokeLinecap="round"
                    transform="rotate(-90 18 18)"
                  />
                </svg>
              </div>

              <Link
                href="/resume"
                className="w-full py-2 bg-slate-950/80 hover:bg-cyan-600 border border-slate-800 hover:border-cyan-500 text-slate-300 hover:text-white text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center cursor-pointer text-center"
              >
                View Resume Report
              </Link>
            </motion.div>
          </div>

          {/* Daily MCQ Quiz Challenge (Naukri-Style Animations & Sounds) */}
          {(() => {
            const dailyQuizzes = [
              {
                day: 0,
                question: lang === 'HI' ? "कौन सा डेटा स्ट्रक्चर LIFO (लास्ट इन फर्स्ट आउट) पद्धति का उपयोग करता है?" : lang === 'ES' ? "¿Qué estructura de datos utiliza la metodología LIFO (Last In First Out)?" : "Which data structure uses LIFO (Last In First Out) methodology?",
                options: {
                  A: lang === 'HI' ? "कतार (Queue)" : lang === 'ES' ? "Cola" : "Queue",
                  B: lang === 'HI' ? "स्टैक (Stack)" : lang === 'ES' ? "Pila" : "Stack",
                  C: lang === 'HI' ? "लिंक्ड लिस्ट" : lang === 'ES' ? "Lista Enlazada" : "Linked List",
                  D: lang === 'HI' ? "बाइनरी ट्री" : lang === 'ES' ? "Árbol Binario" : "Binary Tree"
                },
                correct: "B",
                explanation: lang === 'HI' ? "स्टैक लास्ट इन फर्स्ट आउट (LIFO) क्रम का उपयोग करता है, जहां डाला गया अंतिम तत्व सबसे पहले हटाया जाता है।" : lang === 'ES' ? "Una pila utiliza el orden LIFO (Last In First Out), donde el último elemento insertado es el primero en ser de-colado." : "A Stack uses Last In First Out (LIFO) order, where the last element inserted is the first one removed."
              },
              {
                day: 1,
                question: lang === 'HI' ? "एक संतुलित बाइनरी सर्च ट्री (BST) में खोजने की समय जटिलता क्या है?" : lang === 'ES' ? "¿Cuál es la complejidad temporal de la búsqueda en un árbol de búsqueda binario (BST) equilibrado?" : "What is the time complexity of searching in a balanced Binary Search Tree (BST)?",
                options: {
                  A: "O(1)",
                  B: "O(N)",
                  C: "O(log N)",
                  D: "O(N log N)"
                },
                correct: "C",
                explanation: lang === 'HI' ? "संतुलित बाइनरी सर्च ट्री में खोजने में O(log N) समय लगता है क्योंकि प्रत्येक तुलना जाँच करने के लिए शेष आधे नोड्स को समाप्त कर देती है।" : lang === 'ES' ? "La búsqueda en un árbol de búsqueda binario equilibrado toma O(log N) de tiempo porque cada comparación elimina la mitad de los nodos restantes para verificar." : "Searching in a balanced Binary Search Tree takes O(log N) time because each comparison eliminates half of the remaining nodes to check."
              },
              {
                day: 2,
                question: lang === 'HI' ? "SQL में, GROUP BY क्लॉज द्वारा लौटाए गए समूहों को फ़िल्टर करने के लिए किस क्लॉज का उपयोग किया जाता है?" : lang === 'ES' ? "En SQL, ¿qué cláusula se utiliza para filtrar los grupos devueltos por la cláusula GROUP BY?" : "In SQL, which clause is used to filter groups returned by the GROUP BY clause?",
                options: {
                  A: "WHERE",
                  B: "HAVING",
                  C: "ORDER BY",
                  D: "SELECT"
                },
                correct: "B",
                explanation: lang === 'HI' ? "HAVING क्लॉज को SQL में जोड़ा गया था क्योंकि WHERE कीवर्ड का उपयोग एग्रीगेट फ़ंक्शंस के साथ नहीं किया जा सकता है।" : lang === 'ES' ? "La cláusula HAVING se agregó a SQL porque la palabra clave WHERE no se puede usar con funciones agregadas." : "The HAVING clause was added to SQL because the WHERE keyword cannot be used with aggregate functions."
              },
              {
                day: 3,
                question: lang === 'HI' ? "निम्नलिखित में से कौन सा ऑब्जेक्ट-ओरिएंटेड प्रोग्रामिंग (OOP) का मूल सिद्धांत नहीं है?" : lang === 'ES' ? "¿Cuál de los siguientes NO es un principio fundamental de la programación orientada a objetos (POO)?" : "Which of the following is NOT a fundamental principle of Object-Oriented Programming (OOP)?",
                options: {
                  A: lang === 'HI' ? "एन्कैप्सुलेशन" : lang === 'ES' ? "Encapsulamiento" : "Encapsulation",
                  B: lang === 'HI' ? "संकलन (Compilation)" : lang === 'ES' ? "Compilación" : "Compilation",
                  C: lang === 'HI' ? "इनहेरिटेंस" : lang === 'ES' ? "Herencia" : "Inheritance",
                  D: lang === 'HI' ? "पॉलीमॉर्फिज्म" : lang === 'ES' ? "Polimorfismo" : "Polymorphism"
                },
                correct: "B",
                explanation: lang === 'HI' ? "OOP के चार स्तंभ एब्स्ट्रैक्शन, एन्कैप्सुलेशन, इनहेरिटेंस और पॉलीमॉर्फिज्म हैं। कंपाइलेशन एक बिल्ड प्रोसेस है।" : lang === 'ES' ? "Los cuatro pilares de POO son Abstracción, Encapsulamiento, Herencia y Polimorfismo. La compilación es un proceso de construcción." : "The four pillars of OOP are Abstraction, Encapsulation, Inheritance, and Polymorphism. Compilation is a build process."
              },
              {
                day: 4,
                question: lang === 'HI' ? "मानक HTTP और HTTPS कनेक्शन के बीच प्राथमिक अंतर क्या है?" : lang === 'ES' ? "¿Cuál es la diferencia principal entre las conexiones HTTP y HTTPS estándar?" : "What is the primary difference between standard HTTP and HTTPS connections?",
                options: {
                  A: lang === 'HI' ? "HTTPS सुरक्षित डेटा ट्रांसफर के लिए SSL/TLS एन्क्रिप्शन का उपयोग करता है" : lang === 'ES' ? "HTTPS utiliza cifrado SSL/TLS para una transferencia segura de datos" : "HTTPS uses SSL/TLS encryption for secure data transfer",
                  B: lang === 'HI' ? "HTTPS HTTP से तेज़ है" : lang === 'ES' ? "HTTPS es más rápido que HTTP" : "HTTPS is faster than HTTP",
                  C: lang === 'HI' ? "HTTPS TCP/IP पोर्ट का उपयोग नहीं करता है" : lang === 'ES' ? "HTTPS no utiliza puertos TCP/IP" : "HTTPS does not use TCP/IP ports",
                  D: lang === 'HI' ? "HTTP अवांछित है और आधुनिक वेब ब्राउज़र पर लोड नहीं किया जा सकता है" : lang === 'ES' ? "HTTP está obsoleto y no se puede cargar en navegadores web modernos" : "HTTP is deprecated and cannot be loaded on modern web browsers"
                },
                correct: "A",
                explanation: lang === 'HI' ? "HTTPS SSL/TLS का उपयोग करके संचार चैनल को एन्क्रिप्ट करता है, जिससे डेटा की सुरक्षा सुनिश्चित होती है।" : lang === 'ES' ? "HTTPS cifra el canal de comunicación utilizando SSL/TLS, garantizando la seguridad de los datos." : "HTTPS encrypts the communication channel using SSL/TLS, ensuring security, integrity, and privacy of exchanged data."
              },
              {
                day: 5,
                question: lang === 'HI' ? "डेटाबेस के ACID ट्रांजैक्शन गुणों में 'A' का क्या अर्थ है?" : lang === 'ES' ? "En las propiedades de transacción ACID de las bases de datos, ¿qué significa la 'A'?" : "What does the 'A' in ACID transaction properties of databases stand for?",
                options: {
                  A: lang === 'HI' ? "उपलब्धता (Availability)" : lang === 'ES' ? "Disponibilidad" : "Availability",
                  B: lang === 'HI' ? "एटॉमीसिटी (Atomicity)" : lang === 'ES' ? "Atomicidad" : "Atomicity",
                  C: lang === 'HI' ? "एसोसिएशन (Association)" : lang === 'ES' ? "Asociación" : "Association",
                  D: lang === 'HI' ? "सहमति (Agreement)" : lang === 'ES' ? "Acuerdo" : "Agreement"
                },
                correct: "B",
                explanation: lang === 'HI' ? "ACID गुण हैं: एटॉमीसिटी (सब कुछ या कुछ नहीं), कंसिस्टेंसी, आइसोलेशन और ड्यूरेबिलिटी।" : lang === 'ES' ? "Las propiedades ACID son: Atomicidad (todo o nada), Consistencia, Aislamiento y Durabilidad." : "ACID properties are: Atomicity (all or nothing), Consistency, Isolation, and Durability."
              },
              {
                day: 6,
                question: lang === 'HI' ? "नकारात्मक भार के बिना भारित ग्राफ में सबसे छोटा रास्ता खोजने के लिए आमतौर पर किस एल्गोरिथम का उपयोग किया जाता है?" : lang === 'ES' ? "¿Qué algoritmo se utiliza comúnmente para encontrar el camino más corto en un grafo ponderado sin pesos negativos?" : "Which algorithm is commonly used to find the shortest path in a weighted graph without negative weights?",
                options: {
                  A: "Kruskal's Algorithm",
                  B: "Dijkstra's Algorithm",
                  C: "Prim's Algorithm",
                  D: "Floyd-Warshall Algorithm"
                },
                correct: "B",
                explanation: lang === 'HI' ? "डिजकस्ट्रा का एल्गोरिथम गैर-नकारात्मक किनारे पथ लागत वाले ग्राफ के लिए एकल-स्रोत सबसे छोटे पथ की समस्या को हल करता है।" : lang === 'ES' ? "El algoritmo de Dijkstra resuelve el problema del camino más corto de fuente única para un grafo con costos de borde no negativos." : "Dijkstra's algorithm solves the single-source shortest path problem for a graph with non-negative edge path costs."
              }
            ];

            const activeQuiz = dailyQuizzes[new Date().getDay()];

            return (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden group shadow-2xl"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
                <div className="absolute -inset-px bg-gradient-to-r from-indigo-500/10 via-pink-500/5 to-cyan-500/10 rounded-2xl opacity-100 pointer-events-none" />

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-850">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider select-none">
                        ⚡ {lang === 'HI' ? "दैनिक प्रश्नोत्तरी चुनौती" : lang === 'ES' ? "Desafío de Cuestionario Diario" : "Naukri-Style Daily Quiz"}
                      </span>
                      {quizStreak > 0 && (
                        <span className="text-[9px] font-extrabold text-orange-400 bg-orange-500/10 border border-orange-500/25 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 animate-pulse">
                          🔥 {quizStreak} {lang === 'HI' ? "लगातार दिन" : lang === 'ES' ? "Racha" : "Streak"}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-slate-100 uppercase tracking-tight">
                      {lang === 'HI' ? "दैनिक पुरस्कार प्राप्त करने के लिए सही उत्तर दें" : lang === 'ES' ? "Responde correctamente para reclamar tus recompensas" : "Solve today's question to earn daily points & coins"}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850 self-start md:self-auto select-none">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{lang === 'HI' ? "पुरस्कार:" : lang === 'ES' ? "Premios:" : "Rewards:"}</span>
                    <span className="text-[10px] font-black text-indigo-400 uppercase">+30 XP</span>
                    <span className="text-[10px] font-black text-yellow-400 uppercase">+15 Coins</span>
                  </div>
                </div>

                {/* Question Area */}
                <div className="py-6 space-y-5">
                  <p className="text-sm font-extrabold text-slate-200 leading-normal">
                    {activeQuiz.question}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(activeQuiz.options).map(([key, val]) => {
                      const isSelected = selectedQuizOption === key;
                      const isCorrect = activeQuiz.correct === key;
                      
                      let btnClass = "bg-slate-950/40 border border-slate-800 text-slate-300 hover:border-indigo-500/50 hover:bg-indigo-500/5";
                      
                      if (quizAnswered) {
                        if (isCorrect) {
                          btnClass = "bg-emerald-500/10 border-2 border-emerald-500 text-emerald-400 font-extrabold shadow-lg shadow-emerald-500/5 scale-101";
                        } else if (isSelected) {
                          btnClass = "bg-red-500/10 border-2 border-red-500 text-red-400 font-extrabold shadow-lg shadow-red-500/5 animate-shake";
                        } else {
                          btnClass = "bg-slate-950/20 border border-slate-850/50 text-slate-600 opacity-60";
                        }
                      }

                      return (
                        <button
                          key={key}
                          disabled={quizAnswered}
                          onClick={() => handleAnswerQuiz(key, activeQuiz.correct)}
                          className={`w-full p-4 rounded-2xl text-left text-xs font-bold transition-all relative flex items-center justify-between cursor-pointer active:scale-98 ${btnClass}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 ${
                              quizAnswered
                                ? isCorrect
                                  ? 'bg-emerald-500 text-white'
                                  : isSelected
                                    ? 'bg-red-500 text-white'
                                    : 'bg-slate-900 text-slate-650'
                                : 'bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white'
                            }`}>
                              {key}
                            </span>
                            <span>{val}</span>
                          </div>

                          {quizAnswered && isCorrect && (
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-md select-none">
                              ✓ {lang === 'HI' ? "सही" : lang === 'ES' ? "Correcto" : "Correct"}
                            </span>
                          )}
                          {quizAnswered && isSelected && !isCorrect && (
                            <span className="text-[10px] font-black text-red-400 uppercase tracking-widest bg-red-500/10 border border-red-500/25 px-2 py-0.5 rounded-md select-none">
                              ✗ {lang === 'HI' ? "गलत" : lang === 'ES' ? "Incorrecto" : "Incorrect"}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Explanation Area */}
                <AnimatePresence>
                  {quizAnswered && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="border-t border-slate-850 pt-4 space-y-2"
                    >
                      <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider">
                        💡 {lang === 'HI' ? "स्पष्टीकरण:" : lang === 'ES' ? "Explicación:" : "Explanation:"}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {activeQuiz.explanation}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })()}

          {/* Middle Row Layout (Aptitude stats & Interview feedback) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Aptitude stats panel (Left 7/12 cols) */}
            <div className="md:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-5 relative">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Brain className="h-4.5 w-4.5 text-indigo-400" />
                  Aptitude Test Stats
                </h3>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Performance evaluation</span>
              </div>

              {/* Three donut progress circles row */}
              <div className="grid grid-cols-3 gap-2 py-2">
                
                {/* Quant */}
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="relative flex items-center justify-center">
                    <svg className="h-16 w-16" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14.5" fill="none" stroke="#111827" strokeWidth="3" />
                      <circle 
                        cx="18" 
                        cy="18" 
                        r="14.5" 
                        fill="none" 
                        stroke="#a855f7" 
                        strokeWidth="3" 
                        strokeDasharray={`${quantScore} 100`} 
                        strokeDashoffset="25" 
                        strokeLinecap="round" 
                        transform="rotate(-90 18 18)"
                        filter="drop-shadow(0 0 2px rgba(168, 85, 247, 0.4))"
                      />
                      <text x="18" y="21" textAnchor="middle" fill="#f3f4f6" className="text-[8px] font-black">{quantScore}%</text>
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quantitative</span>
                </div>

                {/* Logical Reasoning */}
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="relative flex items-center justify-center">
                    <svg className="h-16 w-16" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14.5" fill="none" stroke="#111827" strokeWidth="3" />
                      <circle 
                        cx="18" 
                        cy="18" 
                        r="14.5" 
                        fill="none" 
                        stroke="#3b82f6" 
                        strokeWidth="3" 
                        strokeDasharray={`${reasoningScore} 100`} 
                        strokeDashoffset="25" 
                        strokeLinecap="round" 
                        transform="rotate(-90 18 18)"
                        filter="drop-shadow(0 0 2px rgba(59, 130, 246, 0.4))"
                      />
                      <text x="18" y="21" textAnchor="middle" fill="#f3f4f6" className="text-[8px] font-black">{reasoningScore}%</text>
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Logical Reasoning</span>
                </div>

                {/* Verbal */}
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="relative flex items-center justify-center">
                    <svg className="h-16 w-16" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14.5" fill="none" stroke="#111827" strokeWidth="3" />
                      <circle 
                        cx="18" 
                        cy="18" 
                        r="14.5" 
                        fill="none" 
                        stroke="#14b8a6" 
                        strokeWidth="3" 
                        strokeDasharray={`${verbalScore} 100`} 
                        strokeDashoffset="25" 
                        strokeLinecap="round" 
                        transform="rotate(-90 18 18)"
                        filter="drop-shadow(0 0 2px rgba(20, 184, 166, 0.4))"
                      />
                      <text x="18" y="21" textAnchor="middle" fill="#f3f4f6" className="text-[8px] font-black">{verbalScore}%</text>
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verbal</span>
                </div>
              </div>

              {/* Performance Trend line graph */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <span>Performance Trend</span>
                  <span>Last 5 Tests</span>
                </div>
                <div className="bg-slate-950/60 rounded-xl border border-slate-850 p-3 h-24 flex items-center justify-center overflow-hidden">
                  <svg className="h-full w-full" viewBox="0 0 200 60" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="aptTrendGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <line x1="5" y1="10" x2="195" y2="10" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3 3" />
                    <line x1="5" y1="30" x2="195" y2="30" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3 3" />
                    <line x1="5" y1="50" x2="195" y2="50" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3 3" />
                    
                    <path d="M 10 50 Q 50 25, 100 35 T 190 15" fill="none" stroke="#2563eb" strokeWidth="2" filter="drop-shadow(0 0 2px rgba(37, 99, 235, 0.4))" />
                    <path d="M 10 50 Q 50 25, 100 35 T 190 15 L 190 60 L 10 60 Z" fill="url(#aptTrendGlow)" />
                    
                    <circle cx="10" cy="50" r="2.5" fill="#2563eb" />
                    <circle cx="72" cy="30" r="2.5" fill="#3b82f6" />
                    <circle cx="132" cy="28" r="2.5" fill="#2563eb" />
                    <circle cx="190" cy="15" r="2.5" fill="#60a5fa" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Interactive Interview Reports (Right 5/12 cols) */}
            <div className="md:col-span-5 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Bot className="h-4.5 w-4.5 text-indigo-400" />
                Interactive Interview Reports
              </h3>
              
              <div className="space-y-3">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Recent Mock Interviews</div>
                
                <div className="space-y-3">
                  {interviews.length === 0 ? (
                    <div className="text-center py-8 bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-2">
                      <p className="text-xs text-slate-400">No mock interviews completed yet.</p>
                      <Link 
                        href="/interview" 
                        className="inline-block text-[10px] font-black uppercase text-indigo-400 hover:text-indigo-300 underline cursor-pointer animate-pulse"
                      >
                        Start Mock Round →
                      </Link>
                    </div>
                  ) : (
                    interviews.slice(0, 3).map((item, idx) => (
                      <div key={item.id || idx} className="flex items-center justify-between bg-slate-950/60 border border-slate-850 p-3 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-650/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-black text-sm select-none">
                            {item.role_target ? item.role_target.charAt(0).toUpperCase() : 'I'}
                          </div>
                          <div className="space-y-0.5 text-left">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-200">{item.role_target || 'General Mock'}</span>
                              <span className="text-[8px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                {item.overall_score}% Score
                              </span>
                            </div>
                            <p className="text-[9px] text-slate-400 truncate max-w-[180px] sm:max-w-[240px]" title={item.summary}>
                              {item.summary || 'AI conversational placement assessment mock.'}
                            </p>
                          </div>
                        </div>
                        <Link
                          href="/interview"
                          className="px-2.5 py-1.5 bg-slate-900 border border-slate-850 hover:border-violet-500/30 text-slate-300 hover:text-white text-[9px] font-bold uppercase rounded-lg transition-all text-center cursor-pointer"
                        >
                          Review
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Personalized Analytics (Heatmap & Recommendations) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            {/* Skill Heatmap (Left 7/12 cols) */}
            <div className="xl:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-indigo-400" />
                Placement Skill Heatmap
              </h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { skill: "Data Structures", level: "Advanced", value: 85, color: "bg-indigo-500" },
                  { skill: "System Design", level: "Beginner", value: 35, color: "bg-red-500" },
                  { skill: "Verbal English", level: "Intermediate", value: 68, color: "bg-amber-500" },
                  { skill: "Aptitude Math", level: "Expert", value: 92, color: "bg-emerald-500" },
                  { skill: "STAR behavioral", level: "Advanced", value: 80, color: "bg-violet-500" },
                  { skill: "Database Queries", level: "Expert", value: 90, color: "bg-teal-500" }
                ].map((s) => (
                  <div key={s.skill} className="bg-slate-950 p-3.5 border border-slate-850 rounded-xl space-y-2 text-left">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">{s.skill}</span>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-slate-350">{s.level}</span>
                      <span className="text-[10px] font-black text-indigo-400">{s.value}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                      <div className={`h-1 rounded-full ${s.color}`} style={{ width: `${s.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendations (Right 5/12 cols) */}
            <div className="xl:col-span-5 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
              <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                AI Prep Recommendations
              </h3>
              
              <div className="space-y-3 text-left">
                {[
                  { text: "Take 1 Technical mock focus on System Design to improve match rate.", status: "Critical" },
                  { text: "Solve 2+ DP challenges inside the Coding Arena.", status: "Warning" },
                  { text: "Finish the remaining 5 Aptitude files under Quantitative Maths.", status: "Normal" }
                ].map((rec, idx) => (
                  <div key={idx} className="flex gap-2.5 bg-slate-950/60 border border-slate-850 p-3 rounded-xl">
                    <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded shrink-0 h-fit ${
                      rec.status === 'Critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      rec.status === 'Warning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {rec.status}
                    </span>
                    <p className="text-[10.5px] text-slate-350 leading-relaxed">{rec.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Career Twin & Goal Tracking (Vercel Style Grid) */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-5 shadow-xl text-left relative overflow-hidden group">
            <div className="absolute -inset-px bg-gradient-to-r from-emerald-500/5 via-teal-500/5 to-cyan-500/5 rounded-2xl opacity-100 pointer-events-none" />
            
            <div className="flex justify-between items-start relative z-10">
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest block font-bold">PLACEMENT PROFILE TWIN</span>
                <h3 className="text-sm font-black text-slate-205 uppercase tracking-tight flex items-center gap-2">
                  <Cpu className="h-4.5 w-4.5 text-emerald-400" />
                  {t.twin}
                </h3>
              </div>
              <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full uppercase tracking-wider shrink-0">
                {t.twinGoal} (78% {t.inProgress})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
              {/* Twin avatar descriptive text */}
              <div className="space-y-3 bg-slate-950 p-4 border border-slate-850 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black flex items-center justify-center text-xs">
                    🤖
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{t.twinRecs}</h4>
                    <p className="text-[9px] text-slate-500 font-medium">Continuous readiness analysis</p>
                  </div>
                </div>
                <p className="text-xs text-slate-355 leading-relaxed font-sans">
                  {lang === 'EN' 
                    ? `"You're 78% ready for a Data Analyst role. To reach 90%, improve SQL joins, build one Power BI dashboard, and complete two mock HR interviews this week."`
                    : lang === 'HI'
                    ? `"आप डेटा विश्लेषक भूमिका के लिए 78% तैयार हैं। 90% तक पहुँचने के लिए, SQL जॉइन में सुधार करें, एक Power BI डैशबोर्ड बनाएँ, और इस सप्ताह दो मॉक HR इंटरव्यू पूरे करें।"`
                    : `"Estás 78% listo para el rol de Analista de Datos. Para llegar al 90%, mejora las uniones SQL, crea un panel de Power BI y completa dos entrevistas de práctica esta semana."`
                  }
                </p>
              </div>

              {/* Progress track checklist */}
              <div className="space-y-3 bg-slate-955 p-4 border border-slate-850 rounded-xl">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{t.checklist}</div>
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-900/60">
                    <span className="text-slate-300">1. SQL Joins Mastery</span>
                    <span className="text-emerald-400 font-bold uppercase text-[9px] bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">{t.solved}</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-900/60">
                    <span className="text-slate-300">2. Power BI Sales Dashboard</span>
                    <span className="text-red-400 font-bold uppercase text-[9px] bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded">{t.missing}</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-300">3. Solve 2 Mock HR Interviews</span>
                    <span className="text-yellow-400 font-bold uppercase text-[9px] bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded">{t.inProgress}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coding Arena Challenges table */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Terminal className="h-4.5 w-4.5 text-indigo-400" />
                {t.challenges}
              </h3>
              <span className="text-[9px] text-slate-505 font-bold uppercase tracking-widest">{t.activePlay}</span>
            </div>

            <div className="space-y-3">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Current Challenges</div>

              {/* Responsive table wrapper */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850/80 text-slate-505 text-[10px] font-bold uppercase tracking-wider pb-2">
                      <th className="py-2.5">Problem Name</th>
                      <th className="py-2.5">Difficulty</th>
                      <th className="py-2.5">Language</th>
                      <th className="py-2.5">Solved</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/50">
                    {/* Row 1 */}
                    <tr className="text-slate-300 hover:bg-slate-955/20 transition-all">
                      <td className="py-3 font-semibold text-slate-202">'Array Mastery'</td>
                      <td className="py-3 text-yellow-400 font-bold">Med</td>
                      <td className="py-3 text-slate-400">Py/C++</td>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850/60">
                            <div className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full w-[65%] rounded-full" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400">65%</span>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href="/coding?id=q1"
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-bold uppercase rounded-lg transition-all inline-block text-center cursor-pointer"
                        >
                          {t.submit}
                        </Link>
                      </td>
                    </tr>

                    {/* Row 2 */}
                    <tr className="text-slate-300 hover:bg-slate-950/20 transition-all">
                      <td className="py-3 font-semibold text-slate-200">'Dynamic Programming'</td>
                      <td className="py-3 text-red-500 font-bold">Hard</td>
                      <td className="py-3 text-slate-400">Java/C#</td>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850/60">
                            <div className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full w-[42%] rounded-full" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400">42%</span>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex p-1.5 rounded-lg bg-slate-950 border border-slate-850 text-slate-500 flex items-center justify-center">
                          <Lock className="h-3 w-3" />
                        </div>
                      </td>
                    </tr>

                    {/* Row 3 */}
                    <tr className="text-slate-300 hover:bg-slate-950/20 transition-all">
                      <td className="py-3 font-semibold text-slate-200">'SQL Query Pro'</td>
                      <td className="py-3 text-emerald-400 font-bold">Easy</td>
                      <td className="py-3 text-slate-400">SQL</td>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850/60">
                            <div className="bg-gradient-to-r from-cyan-500 to-teal-500 h-full w-[89%] rounded-full" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400">89%</span>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex p-1.5 rounded-lg bg-slate-950 border border-slate-850 text-slate-500 flex items-center justify-center">
                          <Lock className="h-3 w-3" />
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-slate-850 pt-6 mt-12 text-center text-[10px] sm:text-xs text-slate-500 space-y-1.5 print:hidden">
              <p>© 2026 PREPZENITH - Student Placement Hub. All rights reserved.</p>
              <p className="max-w-md mx-auto leading-relaxed text-[9px] sm:text-[11px] text-slate-500/80">
                Developed by <span className="font-bold text-slate-400">Rishi Ojha</span> • Full Stack AI Systems Architect.
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
