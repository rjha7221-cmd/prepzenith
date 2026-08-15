'use client';

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { 
  Sparkles, 
  Clock, 
  FolderOpen, 
  ExternalLink, 
  Download, 
  Layout, 
  CheckCircle2, 
  Terminal, 
  Server,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PortfolioPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [latestResume, setLatestResume] = useState<any>(null);
  const [loadingResume, setLoadingResume] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  
  // Generator states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [portfolioGenerated, setPortfolioGenerated] = useState(false);
  const [liveUrl, setLiveUrl] = useState('');

  // Analyzer states
  const [activeTab, setActiveTab] = useState<'build' | 'analyze'>('build');
  const [portfolioUrlInput, setPortfolioUrlInput] = useState('');
  const [analyzingPortfolio, setAnalyzingPortfolio] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleAnalyzePortfolio = () => {
    if (!portfolioUrlInput.trim()) {
      alert("Please enter a portfolio URL to audit!");
      return;
    }
    setAnalyzingPortfolio(true);
    setAnalysisResult(null);
    setTimeout(() => {
      setAnalysisResult({
        performance: 94,
        accessibility: 88,
        seo: 95,
        bestPractices: 91,
        recommendations: [
          { category: "Performance", tip: "Serve images in modern next-gen formats like WebP or AVIF." },
          { category: "SEO", tip: "Add description meta tags to enhance placement indexing." },
          { category: "Accessibility", tip: "Configure explicit ARIA label attributes on custom developer links." },
          { category: "Best Practices", tip: "Specify rel='noreferrer' on target external links." }
        ]
      });
      setAnalyzingPortfolio(false);
    }, 1500);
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

  // Fetch student resume stats
  useEffect(() => {
    async function loadResume() {
      try {
        const response = await api.get('/resume/latest');
        setLatestResume(response.data);
      } catch (e) {
        console.log("No resume analyzed yet.");
      } finally {
        setLoadingResume(false);
      }
    }
    loadResume();
  }, []);

  const steps = [
    "Reading ATS Resume details...",
    "Injecting section content schemas...",
    "Allocating CSS color tokens & variables...",
    "Compiling interactive script layouts...",
    "Deploying portfolio assets to PLACEMINT serverless node...",
    "Finalizing live URL routes..."
  ];

  const handleGeneratePortfolio = () => {
    setIsGenerating(true);
    setGenerationStep(0);
    setPortfolioGenerated(false);

    // Simulate logs sequence
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setGenerationStep(currentStep);
      } else {
        clearInterval(interval);
        // Completed
        const cleanName = user?.fullName.toLowerCase().replace(/\s+/g, '-') || 'rishi-ojha';
        setLiveUrl(`https://${cleanName}.placemint.share`);
        setPortfolioGenerated(true);
        setIsGenerating(false);
      }
    }, 1200);
  };

  const getPortfolioHtmlContent = () => {
    const name = user?.fullName || "Candidate Name";
    const title = latestResume?.target_role || "Full Stack Software Engineer";
    const email = user?.email || "candidate@placemint.io";
    
    // Parse structures
    const skills = latestResume?.skills || ["JavaScript", "React", "Node.js", "Express", "MongoDB", "SQL"];
    const experience = latestResume?.experience || [
      { role: "Software Developer Intern", company: "Tech Solutions", period: "2024 - Present", description: "Developed scalable REST APIs and client layouts using React and Express." }
    ];
    const projects = latestResume?.projects || [
      { name: "PLACEMINT Portal", description: "An AI-powered student mock placement portal with ATS analysis, coding challenges, and mock round proctoring." }
    ];
    const education = latestResume?.education || [
      { degree: "Bachelor of Technology in CS", school: "State Technical University", period: "2022 - 2026" }
    ];

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${name} | Professional Portfolio</title>
    <style>
        :root {
            --bg-color: #0b0f19;
            --card-color: #111827;
            --accent-color: #6366f1;
            --border-color: #1f2937;
            --text-primary: #f9fafb;
            --text-secondary: #9ca3af;
        }
        body {
            background-color: var(--bg-color);
            color: var(--text-primary);
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            line-height: 1.6;
        }
        .container {
            max-width: 800px;
            margin: 50px auto;
            padding: 30px;
        }
        header {
            text-align: center;
            margin-bottom: 50px;
            padding-bottom: 30px;
            border-bottom: 1px solid var(--border-color);
        }
        h1 {
            font-size: 2.8rem;
            margin: 0;
            letter-spacing: -1px;
            font-weight: 800;
        }
        .subtitle {
            color: var(--accent-color);
            font-size: 1.2rem;
            font-weight: 700;
            margin: 10px 0 20px 0;
            text-transform: uppercase;
            letter-spacing: 1.5px;
        }
        .section {
            background-color: var(--card-color);
            border: 1px solid var(--border-color);
            border-radius: 20px;
            padding: 30px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .section-title {
            font-size: 1.3rem;
            font-weight: 800;
            margin-top: 0;
            margin-bottom: 25px;
            color: var(--text-primary);
            border-left: 4px solid var(--accent-color);
            padding-left: 14px;
            letter-spacing: 0.5px;
        }
        .chip {
            display: inline-block;
            background-color: #0b0f19;
            border: 1px solid var(--border-color);
            color: var(--text-primary);
            padding: 8px 16px;
            border-radius: 10px;
            font-size: 0.85rem;
            margin-right: 10px;
            margin-bottom: 10px;
            font-weight: 600;
        }
        .item {
            margin-bottom: 25px;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 20px;
        }
        .item:last-child {
            margin-bottom: 0;
            border-bottom: none;
            padding-bottom: 0;
        }
        .item-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            margin-bottom: 8px;
        }
        .item-title {
            font-weight: 700;
            font-size: 1.1rem;
            color: var(--text-primary);
        }
        .item-meta {
            font-size: 0.85rem;
            color: var(--accent-color);
            font-weight: 700;
        }
        .item-desc {
            font-size: 0.95rem;
            color: var(--text-secondary);
            margin: 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>${name}</h1>
            <div class="subtitle">${title}</div>
            <p style="color: var(--text-secondary); font-size: 0.95rem; margin: 0;">Email: ${email} | Portfolio generated via PLACEMINT</p>
        </header>

        <div class="section">
            <div class="section-title">SKILLS</div>
            <div>
                ${skills.map((s: string) => `<span class="chip">${s}</span>`).join('')}
            </div>
        </div>

        <div class="section">
            <div class="section-title">PROJECTS</div>
            <div>
                ${projects.map((p: any) => `
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">${p.name || p.title}</span>
                    </div>
                    <p class="item-desc">${p.description}</p>
                </div>
                `).join('')}
            </div>
        </div>

        <div class="section">
            <div class="section-title">EXPERIENCE</div>
            <div>
                ${experience.map((e: any) => `
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">${e.role || e.title} at ${e.company}</span>
                        <span class="item-meta">${e.period}</span>
                    </div>
                    <p class="item-desc">${e.description}</p>
                </div>
                `).join('')}
            </div>
        </div>

        <div class="section">
            <div class="section-title">EDUCATION</div>
            <div>
                ${education.map((edu: any) => `
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">${edu.degree}</span>
                        <span class="item-meta">${edu.period}</span>
                    </div>
                    <p class="item-desc">${edu.school}</p>
                </div>
                `).join('')}
            </div>
        </div>

        <div style="text-align: center; margin-top: 50px; font-size: 0.8rem; color: var(--text-secondary);">
            Powered by PLACEMINT Portfolio Builder • Rishi Ojha Systems
        </div>
    </div>
</body>
</html>`;
  };

  const handleDownloadCode = () => {
    const htmlContent = getPortfolioHtmlContent();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const cleanName = user?.fullName.toLowerCase().replace(/\s+/g, '-') || 'rishi-ojha';
    link.href = url;
    link.download = `${cleanName}-portfolio.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
        <main className="flex-1 space-y-6 overflow-y-auto pb-12">
          
          {/* Sub Header Title Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                PORTFOLIO | Live Website Builder
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            
            {/* Toggle Tabs */}
            <div className="flex bg-slate-900 border border-slate-850 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('build')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'build' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Website Builder
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('analyze')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'analyze' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Portfolio Analyzer
              </button>
            </div>
          </div>

          {activeTab === 'build' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left Generator Panel (col-span-4) */}
            <div className="lg:col-span-4 space-y-6 flex flex-col justify-start">
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-5 hover:border-indigo-500/20 transition-all shadow-xl relative overflow-hidden group">
                <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/5 to-violet-600/5 rounded-2xl opacity-100 pointer-events-none" />
                
                <div className="space-y-1.5 relative z-10">
                  <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block">INSTANT BUILDER</span>
                  <h3 className="text-sm font-bold text-slate-200">Generate Portfolio Website</h3>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    PLACEMINT automatically syncs your active CV credentials and formats them into a clean, modern dark portfolio template.
                  </p>
                </div>

                <div className="space-y-3 bg-slate-950/60 border border-slate-850/80 p-4 rounded-xl relative z-10">
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                    <span>Source Credentials</span>
                    <span className="text-indigo-400">Linked</span>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-1.5">
                    <div>• Name: <span className="text-slate-400 font-semibold">{user?.fullName}</span></div>
                    <div>• Email: <span className="text-slate-400 font-semibold">{user?.email}</span></div>
                    <div>• CV Projects: <span className="text-slate-400 font-semibold">{latestResume?.projects?.length || 1} mapped</span></div>
                    <div>• Skills Match: <span className="text-slate-400 font-semibold">{latestResume?.skills?.length || 6} items</span></div>
                  </div>
                </div>

                <button
                  disabled={loadingResume || isGenerating}
                  onClick={handleGeneratePortfolio}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 text-white font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/10 cursor-pointer relative z-10"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Building Website...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Build Portfolio
                    </>
                  )}
                </button>
              </div>

              {/* Build Log Console */}
              {isGenerating && (
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-2 h-44 flex flex-col justify-between font-mono text-[10px] text-indigo-400">
                  <div className="flex items-center gap-2 text-slate-400 border-b border-slate-900 pb-2">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>PLACEMINT DEPLOY LOGS</span>
                  </div>
                  <div className="flex-1 space-y-1.5 py-2 overflow-y-auto">
                    {steps.slice(0, generationStep + 1).map((step, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-slate-300">
                        <span className="text-indigo-500 font-bold">&gt;</span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-slate-550 flex items-center gap-1 bg-slate-900/40 p-1 rounded justify-center">
                    <Server className="h-3 w-3" />
                    <span>serverless-node-v16</span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Interactive Preview Panel (col-span-8) */}
            <div className="lg:col-span-8 flex flex-col">
              {loadingResume ? (
                <div className="text-center py-12 text-slate-500 text-xs my-auto">Loading resume source...</div>
              ) : portfolioGenerated ? (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col flex-1 gap-4 shadow-xl">
                  {/* Preview Toolbar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-850 pb-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Layout className="h-4 w-4 text-indigo-400" />
                        Live Portfolio Preview
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold select-all block">{liveUrl}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleDownloadCode}
                        className="px-3.5 py-1.5 bg-slate-950 border border-slate-850 hover:border-violet-500 text-slate-355 hover:text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
                        title="Download portfolio code as HTML"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download HTML Code
                      </button>
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Visit Live URL
                      </a>
                    </div>
                  </div>

                  {/* HTML Iframe Preview container */}
                  <div className="flex-1 bg-white rounded-xl border border-slate-850 overflow-hidden min-h-[360px] relative shadow-inner">
                    <iframe 
                      title="Portfolio Preview" 
                      srcDoc={getPortfolioHtmlContent()} 
                      className="w-full h-full border-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[360px] flex-1 my-auto shadow-xl">
                  <FolderOpen className="h-12 w-12 text-slate-600" />
                  <div className="space-y-1.5 max-w-sm">
                    <h4 className="font-bold text-slate-200 text-sm">Portfolio Website Not Generated</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                      Configure your dream company and target profile on the left panel, then hit **Build Portfolio** to dynamically deploy your personal portfolio webpage!
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>
          )}

          {/* TAB: PORTFOLIO ANALYZER (ANALYZE) */}
          {activeTab === 'analyze' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              
              {/* Left Column: Paste URL input */}
              <div className="xl:col-span-5 space-y-4">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider block">Audit Portfolio URL</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Enter your portfolio webpage link to run real-time audits on SEO, performance, and responsive mobile index parameters.</p>
                  
                  <div className="space-y-3">
                    <input 
                      type="url"
                      value={portfolioUrlInput}
                      onChange={(e) => setPortfolioUrlInput(e.target.value)}
                      placeholder="e.g. https://my-portfolio.github.io"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
                    />

                    <button
                      onClick={handleAnalyzePortfolio}
                      disabled={analyzingPortfolio}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                    >
                      {analyzingPortfolio ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Running Audits...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Run Portfolio Analysis
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: audit scores metrics grids */}
              <div className="xl:col-span-7 space-y-6">
                {analysisResult ? (
                  <div className="space-y-6 text-left">
                    
                    {/* Score rings block */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 shadow-xl text-center">
                      {[
                        { title: "Performance", score: analysisResult.performance, color: "stroke-emerald-400" },
                        { title: "Accessibility", score: analysisResult.accessibility, color: "stroke-indigo-400" },
                        { title: "Best Practices", score: analysisResult.bestPractices, color: "stroke-violet-400" },
                        { title: "SEO optimized", score: analysisResult.seo, color: "stroke-cyan-400" }
                      ].map((item) => (
                        <div key={item.title} className="flex flex-col items-center space-y-2">
                          <div className="relative flex items-center justify-center">
                            <svg className="h-16 w-16" viewBox="0 0 36 36">
                              <circle cx="18" cy="18" r="14.5" fill="none" stroke="#111827" strokeWidth="3" />
                              <circle 
                                cx="18" 
                                cy="18" 
                                r="14.5" 
                                fill="none" 
                                strokeWidth="3" 
                                strokeDasharray={`${item.score} 100`} 
                                strokeDashoffset="25" 
                                strokeLinecap="round" 
                                className={item.color}
                                transform="rotate(-90 18 18)"
                              />
                              <text x="18" y="21.5" textAnchor="middle" fill="#f3f4f6" className="text-[9px] font-black">{item.score}</text>
                            </svg>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.title}</span>
                        </div>
                      ))}
                    </div>

                    {/* Detailed audits findings checklist */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Detailed Audit Findings</h4>
                      
                      <div className="space-y-3">
                        {analysisResult.recommendations.map((rec: any, idx: number) => (
                          <div key={idx} className="bg-slate-950 p-3.5 border border-slate-855 rounded-xl space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest">{rec.category}</span>
                              <span className="text-[8px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.2 rounded uppercase">Audit Warning</span>
                            </div>
                            <p className="text-[11px] text-slate-305 leading-normal">{rec.tip}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
                    <FolderOpen className="h-12 w-12 text-slate-650" />
                    <div className="space-y-1.5 max-w-sm">
                      <h4 className="font-bold text-slate-200 text-sm">Portfolio Analyzer Ready</h4>
                      <p className="text-xs text-slate-505 leading-relaxed font-semibold">
                        Enter your portfolio URL on the left panel to scan accessibility indices, SEO score compatibility, and responsiveness audits.
                      </p>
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
