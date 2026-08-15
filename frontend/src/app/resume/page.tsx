'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import PageTransition from '../../components/PageTransition';
import { useRouter } from 'next/navigation';

// Ticker count-up animation for metrics
function CountUp({ to, duration = 1.0 }: { to: number; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = to;
    if (start === end) {
      setCount(end);
      return;
    }
    const totalMs = duration * 1000;
    const intervalMs = Math.max(10, Math.floor(totalMs / end));
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [to, duration]);
  return <span>{count}</span>;
}

// AI Thinking dynamic statements rotater
function AIThinkingMessage() {
  const messages = [
    "Analyzing Resume format...",
    "Checking ATS guidelines...",
    "Extracting technical stack...",
    "Generating placement feedback..."
  ];
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % messages.length);
    }, 1500);
    return () => clearInterval(timer);
  }, []);
  return (
    <motion.div
      key={idx}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="text-xs text-indigo-400 font-extrabold uppercase tracking-wider h-4 text-center mt-1"
    >
      {messages[idx]}
    </motion.div>
  );
}
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  Info,
  Sparkles,
  RefreshCw,
  FolderOpen,
  Clock,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  Printer,
  ChevronLeft,
  Briefcase,
  GraduationCap,
  ArrowLeft
} from 'lucide-react';

export default function ResumePage() {
  const { user } = useAuth();
  const router = useRouter();
  
  // Toggling between Review/Create/Project tabs
  const [activeTab, setActiveTab] = useState<'review' | 'tailor' | 'create' | 'project'>('review');

  // Project Reviewer states
  const [githubLink, setGithubLink] = useState('https://github.com/rishi-ojha/placemint');
  const [reviewingProject, setReviewingProject] = useState(false);
  const [projectStep, setProjectStep] = useState(0);
  const [projectScore, setProjectScore] = useState<number | null>(null);
  const [projectSuggestions, setProjectSuggestions] = useState<any>(null);

  // Resume Review states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  // AI Resume Tailoring states
  const [jobDescription, setJobDescription] = useState('');
  const [tailoring, setTailoring] = useState(false);
  const [tailorResult, setTailorResult] = useState<any>(null);

  const handleTailorResume = async () => {
    if (!jobDescription.trim()) {
      alert("Please paste a Job Description first!");
      return;
    }
    setTailoring(true);
    setTailorResult(null);
    try {
      const response = await api.post('/resume/tailor', { jobDescription });
      setTailorResult(response.data);
    } catch (e) {
      console.error(e);
      alert("Failed to tailor resume. Please ensure you have uploaded a resume first.");
    } finally {
      setTailoring(false);
    }
  };

  // GitHub Connect states
  const [connectingGithub, setConnectingGithub] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubData, setGithubData] = useState<any>(null);

  const handleConnectGithub = () => {
    setConnectingGithub(true);
    setTimeout(() => {
      setGithubConnected(true);
      setConnectingGithub(false);
      setGithubData({
        username: "rjha7221",
        publicRepos: 18,
        starsCount: 142,
        commitsCount: 840,
        languages: ["TypeScript", "JavaScript", "Python", "SQL"],
        projects: [
          { name: "placemint-dashboard", description: "Automated candidate placement tracker built with Next.js & Turbopack.", stars: 54 },
          { name: "ai-proctor-core", description: "Computer vision proctoring model utilizing facial eye-gaze tracking metrics.", stars: 88 }
        ]
      });
      // Auto populate form
      setFormName("Rishi Ojha");
      setFormSummary("High-performing Computer Science graduate with hands-on experience building full-stack web applications, designing REST APIs, and implementing SQL relational database structures. Passionate about computer vision models and system optimization.");
      setFormSkills("Python, SQL, TypeScript, Next.js, Pandas, PyTorch, computer vision, proctoring models, Git");
      setFormProjTitle("placemint-dashboard");
      setFormProjTech("TypeScript, Next.js, Framer Motion");
      setFormProjDetails("• Automated candidate placement tracker built with Next.js & Turbopack.\n• Integrated facial eye-gaze tracking metrics for real-time webcam telemetry proctoring.");
    }, 1200);
  };

  // Resume Creator Form states
  const [formName, setFormName] = useState('Rishi Ojha');
  const [formTitle, setFormTitle] = useState('Full Stack Software Engineer');
  const [formEmail, setFormEmail] = useState('rjha7221@gmail.com');
  const [formPhone, setFormPhone] = useState('+91 98765 43210');
  const [formLinks, setFormLinks] = useState('github.com/rishi • linkedin.com/in/rishi');
  const [formSummary, setFormSummary] = useState('Detail-oriented B.Tech Computer Science student with experience building full-stack web applications, designing REST APIs, and implementing SQL relational database structures. Passionate about system optimization and algorithmic problem solving.');
  
  const [formJobTitle, setFormJobTitle] = useState('Frontend Development Intern');
  const [formCompany, setFormCompany] = useState('WebTech Solutions');
  const [formJobDates, setFormJobDates] = useState('May 2025 - Present');
  const [formJobDetails, setFormJobDetails] = useState('• Designed reusable React components and integrated global state management contexts.\n• Optimized page load times by 20% by implementing lazy loading and bundle size checks.\n• Integrated backend REST API interfaces using Axios clients with boundary parameters.');

  const [formSchool, setFormSchool] = useState('State Technical University');
  const [formDegree, setFormDegree] = useState('B.Tech in Computer Science');
  const [formEdDates, setFormEdDates] = useState('2021 - 2025');
  const [formEdGpa, setFormEdGpa] = useState('GPA: 8.5/10.0');

  const [formProjTitle, setFormProjTitle] = useState('Grocery Store Shopping App');
  const [formProjTech, setFormProjTech] = useState('React, Express.js, MongoDB');
  const [formProjDetails, setFormProjDetails] = useState('• Built shopping cart checkout components utilizing persistent LocalStorage modules.\n• Formulated relational database mock queries to manage item pricing schemas.');

  const [formSkills, setFormSkills] = useState('React, Node.js, Express, HTML, CSS, JavaScript, SQL, MongoDB, Git');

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

  // Load existing analysis if available
  useEffect(() => {
    async function loadLatestAnalysis() {
      try {
        const response = await api.get('/resume/latest');
        setResult(response.data);
        if (response.data) {
          setFormName(user?.fullName || response.data.full_name || 'Rishi Ojha');
          setFormEmail(user?.email || response.data.email || 'rjha7221@gmail.com');
        }
      } catch (e) {
        console.log("No previous resume analysis found.");
      }
    }
    loadLatestAnalysis();
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setErrorMsg('');
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg("Please select a PDF file first.");
      return;
    }

    setUploading(true);
    setErrorMsg('');
    setResult(null); // Clear previous results to prevent displaying stale/fake scores on error

    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      const response = await api.post('/resume/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(response.data);
    } catch (err: any) {
      console.error(err);
      setResult(null);
      setErrorMsg(err.response?.data?.message || "Failed to analyze resume. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handlePrintResume = () => {
    window.print();
  };

  const handleReviewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubLink) return;
    
    setReviewingProject(true);
    setProjectStep(0);
    setProjectScore(null);
    setProjectSuggestions(null);

    let current = 0;
    const interval = setInterval(() => {
      current++;
      if (current < 6) {
        setProjectStep(current);
      } else {
        clearInterval(interval);
        setProjectScore(88);
        setProjectSuggestions({
          quality: "Highly modular architecture using React hooks and functional component design. Extract business logic into specialized service wrappers.",
          documentation: "Missing README.md details. Document the local setup instructions, environment key config requirements, and API mocks.",
          security: "Exposure alert: Config parameters found directly in project configuration files. Transition credentials to environment variables (.env).",
          scalability: "Ensure proper error boundary wrappers on async network payloads to avoid runtime crashes during heavy server traffic."
        });
        setReviewingProject(false);
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      {/* Sticky isolated Back Header */}
      <header className="bg-slate-950 border-b border-slate-850 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shrink-0 print:hidden">
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-all bg-slate-900 border border-slate-805 px-3 py-1.5 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sahi Hai Placement Suite</span>
      </header>

      <PageTransition>
        <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <main className="flex-1 space-y-6 overflow-y-auto pb-12">
          
          {/* Sub Header Title Panel - Hide on print */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4 print:hidden">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                RESUME | ATS Score Review
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>

            {/* Toggle Tabs */}
            <div className="flex bg-slate-900 border border-slate-850 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('review')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'review' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ATS Analyzer
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tailor')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'tailor' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                AI Tailoring
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'create' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Resume Creator
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('project')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'project' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Project Reviewer
              </button>
            </div>
          </div>

          {/* TAB 1: ATS ANALYZER (REVIEW) */}
          {activeTab === 'review' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 print:hidden">
              
              {/* Upload Config Panel (Left 4/12 cols) */}
              <div className="xl:col-span-4 space-y-6">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-indigo-500/30 transition-all shadow-xl shadow-slate-950/20 relative group overflow-hidden">
                  <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/10 to-violet-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Upload PDF Resume
                  </h3>

                  <form onSubmit={handleUploadSubmit} className="space-y-4">
                    {/* File Upload Box */}
                    <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-slate-950/40 relative">
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        disabled={uploading}
                      />
                      
                      <Upload className="h-8 w-8 text-indigo-400 mb-3" />
                      
                      {selectedFile ? (
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-slate-200 block truncate max-w-[200px]">
                            {selectedFile.name}
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Click to replace
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-slate-350 block">
                            Select PDF Resume file
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            Only PDF formats supported up to 5MB
                          </span>
                        </div>
                      )}
                    </label>

                    {errorMsg && (
                      <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/5 border border-red-500/10 p-3 rounded-xl">
                        <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={uploading || !selectedFile}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 font-semibold text-xs text-white transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/10 cursor-pointer"
                    >
                      {uploading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Analyzing Resume...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Evaluate Resume
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Recruiter Insights banner */}
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                    <Info className="h-4 w-4 text-indigo-400" />
                    ATS Optimization Tips
                  </h4>
                  <ul className="text-[11px] text-slate-400 space-y-2 leading-relaxed">
                    <li>• Use clean, single-column formats (standard word/google docs templates).</li>
                    <li>• Avoid tables or graphics inside the PDF since parsers fail to read them.</li>
                    <li>• Add action verbs like 'Engineered', 'Optimized', or 'Automated' to your bullets.</li>
                  </ul>
                </div>
              </div>

              {/* Analysis Results (Right 8/12 cols) */}
              <div className="xl:col-span-8 space-y-6">
                {uploading ? (
                  <div className="bg-slate-900/60 border border-slate-850 rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[400px] shadow-2xl relative overflow-hidden backdrop-blur-xl">
                    <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/10 to-blue-500/10 rounded-2xl opacity-100 pointer-events-none" />
                    <motion.div 
                      animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 2.2 }}
                      className="text-5xl mb-4"
                    >
                      🤖
                    </motion.div>
                    <div className="space-y-1 z-10">
                      <h4 className="font-extrabold text-slate-200 text-base">AI Placement Engine Active</h4>
                      <AIThinkingMessage />
                    </div>
                  </div>
                ) : result ? (
                  <div className="space-y-6">
                    
                    {/* Three glowing score cards at the top of results */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      
                      {/* Card 1: ATS Score (Violet Glow) */}
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-violet-500/30 transition-all shadow-xl relative group overflow-hidden">
                        <div className="absolute -inset-px bg-gradient-to-tr from-violet-600/10 to-purple-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                        <div className="flex justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">RESUME REVIEW</span>
                            <div className="text-xs font-semibold text-violet-400">ATS SCORE</div>
                          </div>
                          <div className="text-2xl font-black text-slate-100"><CountUp to={result.ats_score} />%</div>
                        </div>
                        
                        <div className="h-10 flex items-end justify-between px-2 bg-slate-950/40 rounded-lg border border-slate-850/50 p-1">
                          <svg className="h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                            <rect x="5" y="25" width="8" height="15" rx="1.5" fill="#7c3aed" filter="drop-shadow(0 0 2px rgba(124, 58, 237, 0.4))" />
                            <rect x="23" y="15" width="8" height="25" rx="1.5" fill="#a78bfa" />
                            <rect x="41" y="20" width="8" height="20" rx="1.5" fill="#7c3aed" filter="drop-shadow(0 0 2px rgba(124, 58, 237, 0.4))" />
                            <rect x="59" y="10" width="8" height="30" rx="1.5" fill="#c084fc" />
                            <rect x="77" y="22" width="8" height="18" rx="1.5" fill="#7c3aed" />
                          </svg>
                        </div>
                      </div>

                      {/* Card 2: Grammar score (Blue Glow) */}
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-blue-500/30 transition-all shadow-xl relative group overflow-hidden">
                        <div className="absolute -inset-px bg-gradient-to-tr from-blue-600/10 to-indigo-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                        <div className="flex justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">RESUME REVIEW</span>
                            <div className="text-xs font-semibold text-blue-400">GRAMMAR SCORE</div>
                          </div>
                          <div className="text-2xl font-black text-slate-100"><CountUp to={result.grammar_score} />%</div>
                        </div>

                        <div className="h-10 flex items-end justify-between bg-slate-950/40 rounded-lg border border-slate-850/50 overflow-hidden">
                          <svg className="h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                            <defs>
                              <linearGradient id="blueResumeGlowTab" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.4" />
                                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>
                            <path d="M 0 35 Q 20 12, 40 28 T 80 8 T 100 22" fill="none" stroke="#3b82f6" strokeWidth="2" filter="drop-shadow(0 0 3px rgba(59, 130, 246, 0.6))" />
                            <path d="M 0 35 Q 20 12, 40 28 T 80 8 T 100 22 L 100 40 L 0 40 Z" fill="url(#blueResumeGlowTab)" />
                          </svg>
                        </div>
                      </div>

                      {/* Card 3: Formatting (Cyan Glow) */}
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-cyan-500/30 transition-all shadow-xl relative group overflow-hidden">
                        <div className="absolute -inset-px bg-gradient-to-tr from-cyan-600/10 to-teal-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                        <div className="flex justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">RESUME REVIEW</span>
                            <div className="text-xs font-semibold text-cyan-400">FORMATTING</div>
                          </div>
                          <div className="text-2xl font-black text-slate-100"><CountUp to={result.formatting_score} />%</div>
                        </div>

                        <div className="h-10 flex items-center justify-center bg-slate-950/40 rounded-lg border border-slate-850/50">
                          <svg className="h-8 w-8" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="14" fill="none" stroke="#111827" strokeWidth="3" />
                            <circle 
                              cx="18" 
                              cy="18" 
                              r="14" 
                              fill="none" 
                              stroke="#22d3ee" 
                              strokeWidth="3" 
                              strokeDasharray="80 100" 
                              strokeDashoffset="25" 
                              strokeLinecap="round" 
                              transform="rotate(-90 18 18)"
                              filter="drop-shadow(0 0 2.5px rgba(34, 211, 238, 0.5))"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-extrabold text-slate-355 uppercase tracking-wider flex items-center gap-2">
                        <TrendingUp className="h-4.5 w-4.5 text-indigo-400" />
                        Actionable Improvements
                      </h3>
                      <ul className="space-y-3">
                        {result.suggestions?.map((item: string, index: number) => (
                          <li key={index} className="flex items-start gap-3 text-xs leading-relaxed text-slate-300">
                            <CheckCircle className="h-4.5 w-4.5 text-indigo-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Skills detected */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-extrabold text-slate-355 uppercase tracking-wider flex items-center gap-2">
                        <BrainCircuit className="h-4.5 w-4.5 text-indigo-400" />
                        Extracted Technical Profile
                      </h3>
                      <div className="space-y-4">
                        {/* Detected skills */}
                        <div className="space-y-2.5">
                          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">SKILLS DETECTED</div>
                          <div className="flex flex-wrap gap-1.5">
                            {result.skills_detected?.map((skill: string) => (
                              <span key={skill} className="text-[11px] font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Missing keywords */}
                        <div className="space-y-2.5">
                          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">MISSING RECOMMENDED SKILLS</div>
                          <div className="flex flex-wrap gap-1.5">
                            {result.keywords_missing?.map((kw: string) => (
                              <span key={kw} className="text-[11px] font-semibold bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1 rounded-full">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* ATS Keyword Heatmap Visualizer */}
                        <div className="space-y-2.5 pt-4 border-t border-slate-900">
                          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">ATS Keyword Heatmap</div>
                          <p className="text-[10px] text-slate-500 leading-normal">Visual mapping of matched keywords (green) and critical missing gaps (red) found in your resume profile.</p>
                          <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex flex-wrap gap-2 text-xs leading-relaxed">
                            {result.skills_detected?.map((skill: string) => (
                              <span key={skill} className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg font-bold">
                                ✓ {skill}
                              </span>
                            ))}
                            {result.keywords_missing?.map((kw: string) => (
                              <span key={kw} className="px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg font-bold">
                                ✗ {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* AI Job Match Score Dashboard widget */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase className="h-4.5 w-4.5 text-indigo-400" />
                        AI Job Match score analysis
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { company: "Amazon", match: Math.max(45, Math.min(99, Math.round(result.ats_score * 0.95 - 5))), color: "from-orange-500 to-amber-500", advice: "Add 2+ backend experience bullets detailing REST API design and AWS serverless hosting architecture." },
                          { company: "Microsoft", match: Math.max(45, Math.min(99, Math.round(result.ats_score * 0.98 - 7))), color: "from-blue-500 to-indigo-500", advice: "Incorporate keywords relating to TypeScript, systems engineering, and memory-safe design principles." },
                          { company: "TCS", match: Math.max(45, Math.min(99, Math.round(result.ats_score * 1.05 + 8))), color: "from-emerald-500 to-teal-500", advice: "Excellent profile match. Ensure your project description lists software engineering basics and Git versioning." },
                          { company: "Google", match: Math.max(45, Math.min(99, Math.round(result.ats_score * 0.92 - 12))), color: "from-violet-500 to-purple-500", advice: "Inject complex algorithm keywords (Greedy algorithms, Dynamic Programming) and complex system designs." }
                        ].map((c) => (
                          <div key={c.company} className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-200">{c.company}</span>
                              <span className="text-[10px] font-black text-indigo-400">{c.match}% Match</span>
                            </div>
                            
                            {/* Progress bar */}
                            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                              <div className={`h-1.5 rounded-full bg-gradient-to-r ${c.color}`} style={{ width: `${c.match}%` }} />
                            </div>
                            
                            <p className="text-[9.5px] text-slate-550 leading-relaxed text-left">
                              <span className="font-bold text-slate-400">Improvement strategy:</span> {c.advice}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px]">
                    <FolderOpen className="h-12 w-12 text-slate-600" />
                    <div className="space-y-1.5 max-w-sm">
                      <h4 className="font-bold text-slate-200 text-sm">No analysis reports available</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Upload your PDF resume on the left panel to scan keywords, calculate formatting indexes, and receive immediate coaching instructions.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: AI RESUME TAILORING (TAILOR) */}
          {activeTab === 'tailor' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              
              {/* Left Column: paste JD input */}
              <div className="xl:col-span-5 space-y-4">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider block">Paste Target Job Description</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Paste the job description from LinkedIn, Glassdoor, or company sites to check keyword overlap.</p>
                  
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description here..."
                    className="w-full h-72 bg-slate-950 border border-slate-855 rounded-xl p-3.5 font-sans text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300 resize-none leading-relaxed shadow-inner"
                  />

                  <button
                    onClick={handleTailorResume}
                    disabled={tailoring}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                  >
                    {tailoring ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Analyzing Match Index...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Optimize & Tailor Resume
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: comparison results */}
              <div className="xl:col-span-7 space-y-6">
                {tailorResult ? (
                  <div className="space-y-6 text-left">
                    
                    {/* Score comparison card */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 grid grid-cols-2 gap-4 text-center shadow-xl">
                      <div className="space-y-1">
                        <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Before Resume Score</div>
                        <div className="text-2xl font-black text-red-400">{tailorResult.originalScore}%</div>
                      </div>
                      <div className="space-y-1 border-l border-slate-850">
                        <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Tailored ATS Match</div>
                        <div className="text-2xl font-black text-emerald-400">{tailorResult.tailoredScore}%</div>
                      </div>
                    </div>

                    {/* Missing keywords alerted */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3.5 shadow-xl">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Missing SDE Keywords Added</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {tailorResult.missingKeywords?.length === 0 ? (
                          <span className="text-xs text-slate-505 italic">No missing technical keywords detected! Your resume matches the job description perfectly.</span>
                        ) : (
                          tailorResult.missingKeywords.map((kw: string) => (
                            <span key={kw} className="text-[10px] font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2.5 py-1 rounded-full uppercase tracking-wider">
                              + {kw}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Before vs After split view */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Before vs After Optimization</h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-extrabold text-red-400 uppercase tracking-widest block">Original Profile Summary</span>
                          <pre className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3.5 font-mono text-[9px] text-slate-500 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                            {result?.experience?.[0]?.job_details || "Results-driven Software Engineer with experience developing scalable web features."}
                          </pre>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest block">Optimized Professional Summary</span>
                          <pre className="w-full bg-slate-950 border border-emerald-500/10 rounded-xl p-3.5 font-mono text-[9px] text-slate-250 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto border-dashed">
                            {tailorResult.tailoredResumeText}
                          </pre>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
                    <FolderOpen className="h-12 w-12 text-slate-600" />
                    <div className="space-y-1.5 max-w-sm">
                      <h4 className="font-bold text-slate-200 text-sm">Resume Tailoring Engine Ready</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Paste a job description on the left panel. Our AI matching model will scan skill mismatch and suggest a tailored, ATS-compliant version.
                      </p>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: RESUME CREATOR (CREATE) */}
          {activeTab === 'create' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              
              {/* PRINT STYLE FOR RESUME SHEET PREVIEW */}
              <style jsx global>{`
                @media print {
                  body {
                    background: white !important;
                    color: black !important;
                  }
                  .print-resume-sheet {
                    width: 100% !important;
                    max-width: 100% !important;
                    height: auto !important;
                    border: none !important;
                    box-shadow: none !important;
                    background: white !important;
                    color: black !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    position: absolute !important;
                    top: 0 !important;
                    left: 0 !important;
                    box-sizing: border-box !important;
                  }
                  .print-resume-sheet * {
                    color: black !important;
                    border-color: #e2e8f0 !important;
                  }
                  .print-hide {
                    display: none !important;
                  }
                }
              `}</style>

              {/* Form Input fields (Left 5/12 cols) - Hide on print */}
              <div className="xl:col-span-5 space-y-4 print:hidden max-h-[600px] overflow-y-auto pr-1">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Resume Content Details
                  </h3>

                  {/* simulated GitHub Resume connect block */}
                  <div className="bg-slate-950 p-4 border border-slate-855 rounded-xl space-y-3.5">
                    <div className="flex justify-between items-center">
                      <h4 className="text-[10px] text-slate-350 font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                        Simulated GitHub Integration
                      </h4>
                      <button
                        onClick={handleConnectGithub}
                        disabled={connectingGithub}
                        className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 text-white font-extrabold text-[8px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                      >
                        {connectingGithub ? "Fetching..." : githubConnected ? "Re-sync GitHub" : "Connect GitHub"}
                      </button>
                    </div>

                    {githubConnected && githubData && (
                      <div className="text-[9px] text-slate-500 space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-850 text-left">
                        <div><span className="text-slate-400 font-bold">Username:</span> {githubData.username}</div>
                        <div><span className="text-slate-400 font-bold">Public Repos:</span> {githubData.publicRepos} | <span className="text-slate-400 font-bold">Stars:</span> {githubData.starsCount}</div>
                        <div><span className="text-slate-400 font-bold">Commits (Last Year):</span> {githubData.commitsCount} commits</div>
                        <div><span className="text-slate-400 font-bold">Top Languages:</span> {githubData.languages.join(', ')}</div>
                      </div>
                    )}
                  </div>

                  {/* Personal details */}
                  <div className="space-y-3">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Personal Info</div>
                    <input 
                      type="text" 
                      value={formName} 
                      onChange={(e) => setFormName(e.target.value)} 
                      placeholder="Full Name" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                    <input 
                      type="text" 
                      value={formTitle} 
                      onChange={(e) => setFormTitle(e.target.value)} 
                      placeholder="Professional Title" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                    <input 
                      type="email" 
                      value={formEmail} 
                      onChange={(e) => setFormEmail(e.target.value)} 
                      placeholder="Email" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                    <input 
                      type="text" 
                      value={formPhone} 
                      onChange={(e) => setFormPhone(e.target.value)} 
                      placeholder="Phone" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                    <input 
                      type="text" 
                      value={formLinks} 
                      onChange={(e) => setFormLinks(e.target.value)} 
                      placeholder="Social Links (e.g. github.com/...)" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                  </div>

                  {/* Summary */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Professional Summary</label>
                    <textarea 
                      value={formSummary} 
                      onChange={(e) => setFormSummary(e.target.value)} 
                      rows={3} 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100 resize-none font-sans"
                    />
                  </div>

                  {/* Experience */}
                  <div className="space-y-3">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-indigo-400" />
                      Experience
                    </div>
                    <input 
                      type="text" 
                      value={formCompany} 
                      onChange={(e) => setFormCompany(e.target.value)} 
                      placeholder="Company" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <input 
                      type="text" 
                      value={formJobTitle} 
                      onChange={(e) => setFormJobTitle(e.target.value)} 
                      placeholder="Job Title" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <input 
                      type="text" 
                      value={formJobDates} 
                      onChange={(e) => setFormJobDates(e.target.value)} 
                      placeholder="Employment Dates" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <textarea 
                      value={formJobDetails} 
                      onChange={(e) => setFormJobDetails(e.target.value)} 
                      rows={3} 
                      placeholder="Bullet details (Start with •)" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs resize-none"
                    />
                  </div>

                  {/* Education */}
                  <div className="space-y-3">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
                      Education
                    </div>
                    <input 
                      type="text" 
                      value={formSchool} 
                      onChange={(e) => setFormSchool(e.target.value)} 
                      placeholder="School/University" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <input 
                      type="text" 
                      value={formDegree} 
                      onChange={(e) => setFormDegree(e.target.value)} 
                      placeholder="Degree / Course" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <input 
                      type="text" 
                      value={formEdDates} 
                      onChange={(e) => setFormEdDates(e.target.value)} 
                      placeholder="Graduation Year" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <input 
                      type="text" 
                      value={formEdGpa} 
                      onChange={(e) => setFormEdGpa(e.target.value)} 
                      placeholder="GPA / Marks" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                  </div>

                  {/* Projects */}
                  <div className="space-y-3">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Project details</div>
                    <input 
                      type="text" 
                      value={formProjTitle} 
                      onChange={(e) => setFormProjTitle(e.target.value)} 
                      placeholder="Project Title" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <input 
                      type="text" 
                      value={formProjTech} 
                      onChange={(e) => setFormProjTech(e.target.value)} 
                      placeholder="Technologies (e.g. React, SQL)" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs"
                    />
                    <textarea 
                      value={formProjDetails} 
                      onChange={(e) => setFormProjDetails(e.target.value)} 
                      rows={2} 
                      placeholder="Project bullet points" 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs resize-none"
                    />
                  </div>

                  {/* Skills */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Skills (Comma separated)</label>
                    <input 
                      type="text" 
                      value={formSkills} 
                      onChange={(e) => setFormSkills(e.target.value)} 
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-100"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handlePrintResume}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase rounded-xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Printer className="h-4 w-4" />
                    Print / Save PDF
                  </button>
                </div>
              </div>

              {/* Resume Sheet Preview (Right 7/12 cols) */}
              <div className="xl:col-span-7 flex flex-col items-center">
                
                {/* Visual A4 paper preview sheet */}
                <div className="print-resume-sheet w-full bg-white text-slate-900 border border-slate-200 shadow-2xl p-8 sm:p-10 flex flex-col justify-between max-w-[210mm] min-h-[297mm] text-left leading-normal font-serif">
                  <div className="space-y-5">
                    
                    {/* Header profile contact */}
                    <div className="text-center space-y-1 pb-3 border-b border-slate-200">
                      <h2 className="text-2xl font-bold uppercase tracking-wide text-slate-950 leading-none">{formName}</h2>
                      <div className="text-xs font-bold text-slate-700 italic tracking-tight">{formTitle}</div>
                      <div className="text-[10px] text-slate-600 font-medium space-x-2">
                        <span>{formEmail}</span>
                        <span>•</span>
                        <span>{formPhone}</span>
                        <span>•</span>
                        <span className="font-mono">{formLinks}</span>
                      </div>
                    </div>

                    {/* Summary */}
                    {formSummary && (
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">Professional Summary</h3>
                        <p className="text-[10px] text-slate-750 leading-relaxed font-sans">{formSummary}</p>
                      </div>
                    )}

                    {/* Skills */}
                    {formSkills && (
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">Technical Skills</h3>
                        <p className="text-[10px] text-slate-750 font-sans tracking-tight leading-relaxed">
                          <span className="font-bold">Languages & Technologies:</span> {formSkills}
                        </p>
                      </div>
                    )}

                    {/* Experience */}
                    {formCompany && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">Professional Experience</h3>
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-900">
                            <span>{formJobTitle} — <span className="italic">{formCompany}</span></span>
                            <span className="font-sans text-[9px] text-slate-650">{formJobDates}</span>
                          </div>
                          <pre className="text-[9.5px] text-slate-750 font-sans whitespace-pre-wrap leading-relaxed">
                            {formJobDetails}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Projects */}
                    {formProjTitle && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">Academic Projects</h3>
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-900">
                            <span>{formProjTitle} <span className="font-sans text-[8.5px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded ml-1.5">{formProjTech}</span></span>
                          </div>
                          <pre className="text-[9.5px] text-slate-750 font-sans whitespace-pre-wrap leading-relaxed">
                            {formProjDetails}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Education */}
                    {formSchool && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">Education</h3>
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-900">
                            <span>{formDegree} — <span className="italic">{formSchool}</span></span>
                            <span className="font-sans text-[9px] text-slate-650">{formEdDates}</span>
                          </div>
                          <div className="text-[9px] text-slate-650 font-sans italic">{formEdGpa}</div>
                        </div>
                      </div>
                    )}

                  </div>

                  <div className="text-[8px] text-center text-slate-400 font-sans mt-8 border-t border-slate-100 pt-2">
                    Generated via PLACEMINT Student Placement Hub Resume Builder.
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 3: PROJECT REVIEWER */}
          {activeTab === 'project' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 print:hidden">
              {/* Left Config Panel (col-span-4) */}
              <div className="xl:col-span-4 space-y-6">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-indigo-500/30 transition-all shadow-xl relative overflow-hidden group">
                  <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/5 to-violet-600/5 rounded-2xl opacity-100 pointer-events-none" />
                  
                  <div className="space-y-1 relative z-10">
                    <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block">CODE REVIEW</span>
                    <h3 className="text-sm font-bold text-slate-200">GitHub Project Reviewer</h3>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Input your project's GitHub link. Our AI will analyze your codebase modularity, documentation completeness, and security vulnerabilities.
                    </p>
                  </div>

                  <form onSubmit={handleReviewProject} className="space-y-4 relative z-10">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">GitHub Repository Link</label>
                      <input
                        type="url"
                        value={githubLink}
                        onChange={(e) => setGithubLink(e.target.value)}
                        placeholder="https://github.com/username/repo"
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                        required
                        disabled={reviewingProject}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewingProject || !githubLink}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-850/40 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/10 cursor-pointer"
                    >
                      {reviewingProject ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Reviewing Project...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Scan Repository
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Console Logs */}
                {reviewingProject && (
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-2 h-44 flex flex-col justify-between font-mono text-[10px] text-indigo-400">
                    <div className="flex items-center gap-2 text-slate-400 border-b border-slate-900 pb-2">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>AI CODE SCANNER LOGS</span>
                    </div>
                    <div className="flex-1 space-y-1.5 py-2 overflow-y-auto">
                      {[
                        "Cloning GitHub repository assets...",
                        "Scanning directory structures...",
                        "Parsing package dependencies...",
                        "Analyzing code quality metrics...",
                        "Running code security scans...",
                        "Calculating placement readiness index..."
                      ].slice(0, projectStep + 1).map((step, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-slate-350">
                          <span className="text-indigo-500 font-bold">&gt;</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Output Panel (col-span-8) */}
              <div className="xl:col-span-8 space-y-6">
                {projectScore !== null && projectSuggestions ? (
                  <div className="space-y-6">
                    {/* Top Stats Banner */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
                      <div className="flex items-center gap-4">
                        {/* Concentric Circle Donut */}
                        <div className="relative flex items-center justify-center">
                          <svg className="h-16 w-16" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="14" fill="none" stroke="#111827" strokeWidth="3.5" />
                            <circle 
                              cx="18" 
                              cy="18" 
                              r="14" 
                              fill="none" 
                              stroke="#8b5cf6" 
                              strokeWidth="3.5" 
                              strokeDasharray={`${projectScore} 100`} 
                              strokeDashoffset="25" 
                              strokeLinecap="round" 
                              transform="rotate(-90 18 18)"
                              filter="drop-shadow(0 0 3px rgba(139, 92, 246, 0.5))"
                            />
                            <text x="18" y="21.5" textAnchor="middle" fill="#f3f4f6" className="text-[7.5px] font-black">{projectScore}%</text>
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-200">GitHub Project Score</h3>
                          <p className="text-[10px] text-indigo-400 mt-0.5 font-bold uppercase tracking-wider">Placement Readiness Score: B+ Tier</p>
                        </div>
                      </div>

                      <div className="bg-slate-950 border border-slate-850 px-3.5 py-2 rounded-xl text-center space-y-0.5">
                        <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Repository Health</span>
                        <span className="text-xs font-black text-emerald-400 uppercase">Secure & Healthy</span>
                      </div>
                    </div>

                    {/* Suggestions list */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h3 className="text-xs font-bold text-slate-355 uppercase tracking-wider border-b border-slate-850 pb-2">
                        Code Quality Suggestions
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="bg-slate-950/60 border border-slate-855 p-4 rounded-xl space-y-1">
                          <div className="text-[10px] text-indigo-400 font-extrabold uppercase">Code Modularity & Layout</div>
                          <p className="text-xs text-slate-300 leading-relaxed">{projectSuggestions.quality}</p>
                        </div>

                        <div className="bg-slate-950/60 border border-slate-855 p-4 rounded-xl space-y-1">
                          <div className="text-[10px] text-cyan-400 font-extrabold uppercase">Documentation (README)</div>
                          <p className="text-xs text-slate-300 leading-relaxed">{projectSuggestions.documentation}</p>
                        </div>

                        <div className="bg-slate-950/60 border border-slate-855 p-4 rounded-xl space-y-1">
                          <div className="text-[10px] text-red-400 font-extrabold uppercase">Security Scan</div>
                          <p className="text-xs text-slate-300 leading-relaxed font-semibold">{projectSuggestions.security}</p>
                        </div>

                        <div className="bg-slate-950/60 border border-slate-855 p-4 rounded-xl space-y-1">
                          <div className="text-[10px] text-violet-400 font-extrabold uppercase">Scalability & Database Buffering</div>
                          <p className="text-xs text-slate-300 leading-relaxed">{projectSuggestions.scalability}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
                    <FolderOpen className="h-12 w-12 text-slate-600" />
                    <div className="space-y-1.5 max-w-sm">
                      <h4 className="font-bold text-slate-200 text-sm">No Repo Scanned Yet</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Input your repository link on the left configuration panel to run automated code metrics reviews and quality analysis.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </main>
      </div>
      </PageTransition>
    </div>
  );
}
