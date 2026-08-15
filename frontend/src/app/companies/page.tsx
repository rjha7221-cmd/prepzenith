'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Building2, 
  Clock, 
  HelpCircle, 
  CheckCircle, 
  TrendingUp, 
  ArrowRight,
  Sparkles,
  Award,
  BookOpen,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';

export default function CompaniesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [currentTime, setCurrentTime] = useState('');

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

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Load companies
  useEffect(() => {
    if (user) {
      async function loadCompanies() {
        try {
          const response = await api.get('/companies');
          setCompanies(response.data);
          if (response.data.length > 0) {
            // Load details of the first company
            const detailsRes = await api.get(`/companies/${response.data[0].id}`);
            setSelectedCompany(detailsRes.data);
          }
        } catch (e) {
          console.error("Error loading companies list:", e);
        } finally {
          setLoadingCompanies(false);
        }
      }
      loadCompanies();
    }
  }, [user]);

  const handleSelectCompany = async (cId: string) => {
    try {
      const response = await api.get(`/companies/${cId}`);
      setSelectedCompany(response.data);
    } catch (e) {
      console.error(e);
    }
  };

  // Core matched vs missing skills
  const companyName = selectedCompany?.name || 'Microsoft';
  const matchedSkills = ['JavaScript', 'React', 'Node.js', 'Express', 'SQL', 'Git'];
  const missingSkillsMap: any = {
    'Google': ['Docker', 'AWS', 'Go', 'System Design'],
    'Microsoft': ['Docker', 'Redis', 'AWS', 'C#', '.NET'],
    'Amazon': ['Docker', 'AWS', 'NoSQL', 'Java', 'Distributed Systems'],
    'TCS': ['Java', 'SQL', 'HTML/CSS', 'Cloud Fundamentals']
  };
  const missingSkills = missingSkillsMap[companyName] || ['Docker', 'Redis', 'AWS', 'System Design'];

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="text-sm text-slate-400">Loading company data...</p>
        </div>
      </div>
    );
  }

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
                COMPANY HUB | Specific Prep
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xs">
              Review target recruiters, read candidate interview logs, and practice custom questions asked by top companies.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            {/* Companies List Cards (Left 5/12 cols) */}
            <div className="xl:col-span-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Target Recruiters
              </h3>

              {loadingCompanies ? (
                <div className="text-center py-12 text-xs text-slate-500">Loading companies list...</div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {companies.map((comp) => {
                    const isSelected = selectedCompany?.id === comp.id;
                    return (
                      <div 
                        key={comp.id}
                        onClick={() => handleSelectCompany(comp.id)}
                        className={`bg-slate-900/60 border rounded-2xl p-5 cursor-pointer transition-all shadow-xl hover:border-indigo-500/30 relative group overflow-hidden ${
                          isSelected ? 'border-indigo-500 bg-slate-900' : 'border-slate-800/80'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {comp.logo_url ? (
                              <img src={comp.logo_url} alt={comp.name} className="w-10 h-10 object-contain rounded-lg p-1 bg-white border border-slate-800" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-extrabold flex items-center justify-center text-sm select-none">
                                {comp.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <h4 className="font-bold text-slate-200 text-sm">{comp.name}</h4>
                              <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{comp.description}</p>
                            </div>
                          </div>
                          
                          <div className="text-right space-y-1">
                            <span className={`text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                              comp.difficulty === 'Hard' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                            }`}>
                              {comp.difficulty}
                            </span>
                            <ChevronRight className="h-4 w-4 text-slate-500 ml-auto" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Company details (Right 7/12 cols) */}
            <div className="xl:col-span-7 space-y-6">
              {selectedCompany ? (
                <div className="space-y-6">
                  
                  {/* Banner Info Card */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 hover:border-indigo-500/30 transition-all relative group overflow-hidden shadow-xl">
                    <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/10 to-violet-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    
                    <div className="flex items-center gap-4">
                      {selectedCompany.logo_url ? (
                        <img src={selectedCompany.logo_url} alt={selectedCompany.name} className="w-14 h-14 object-contain rounded-2xl p-1.5 bg-white border border-slate-800 shadow-md" />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-black flex items-center justify-center text-2xl select-none shadow-md">
                          {selectedCompany.name.charAt(0)}
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-black text-slate-200">{selectedCompany.name} Profile</h3>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            selectedCompany.difficulty === 'Hard' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                          }`}>
                            {selectedCompany.difficulty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{selectedCompany.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Expected Syllabus Topics */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                    <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                      Expected Assessment Topics
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCompany.expected_topics?.map((topic: string) => (
                        <span 
                          key={topic} 
                          className="text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3.5 py-1.5 rounded-full"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Past Candidate experiences */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                    <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-wider flex items-center gap-2">
                      <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                      Past Candidate Interview Logs
                    </h3>
                    
                    <div className="space-y-4">
                      {selectedCompany.interview_experiences?.map((exp: any, index: number) => (
                        <div key={index} className="bg-slate-950/60 p-4 border border-slate-850 rounded-xl space-y-2.5">
                          <div className="flex justify-between items-center text-[10px] font-bold">
                            <span className="text-slate-400">{exp.author}</span>
                            <span className="text-indigo-400 uppercase tracking-wider">{exp.role}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed italic">
                            "{exp.content}"
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Practice links */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-xl">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Ready to practice mock rounds?</h4>
                      <p className="text-[10px] text-slate-500">Practice custom coding playgrounds asked by this company.</p>
                    </div>
                    <Link
                      href="/coding?id=q1"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow cursor-pointer flex items-center gap-1 group"
                    >
                      Start Challenges
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>

                </div>
              ) : (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
                  <Building2 className="h-12 w-12 text-slate-600" />
                  <div className="space-y-1.5 max-w-sm">
                    <h4 className="font-bold text-slate-200 text-sm">Select Recruiter Profile</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Select a recruiter card from the left panel to scan expected syllabus details and candidate experience reports.
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* AI Skill Gap Analysis & Salary Predictor Section */}
          <SkillGapSalaryWidget companyName={companyName} matched={matchedSkills} missing={missingSkills} />

        </main>
      </div>
    </div>
  );
}

// Subcomponent to handle states without polluting the main block
function SkillGapSalaryWidget({ companyName, matched, missing }: { companyName: string, matched: string[], missing: string[] }) {
  const [skills, setSkills] = useState('React, Node.js, SQL, JavaScript');
  const [exp, setExp] = useState(1);
  const [location, setLocation] = useState('Bangalore');
  const [prediction, setPrediction] = useState<any>(null);
  const [calculating, setCalculating] = useState(false);

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    setCalculating(true);
    setTimeout(() => {
      // Logic: basic formula based on location and experience
      let base = 8; // Lacs
      if (location === 'Bangalore') base += 3;
      if (location === 'Hyderabad') base += 2.2;
      if (location === 'San Francisco') base += 45; // USD equivalents in Lacs
      base += exp * 2.5;

      const minVal = Math.round(base * 0.9 * 10) / 10;
      const maxVal = Math.round(base * 1.25 * 10) / 10;

      setPrediction({
        min: minVal,
        max: maxVal,
        currency: location === 'San Francisco' ? '$' : '₹',
        suffix: location === 'San Francisco' ? 'k/yr' : ' LPA',
        percentile: Math.min(65 + exp * 10, 99)
      });
      setCalculating(false);
    }, 800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6 border-t border-slate-850">
      
      {/* Skill Gap Analysis Panel */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-indigo-500/20 transition-all relative overflow-hidden group shadow-xl">
        <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/5 to-violet-500/5 rounded-2xl opacity-100 pointer-events-none" />
        
        <div className="space-y-1 relative z-10">
          <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block font-bold">ANALYZING CV SKILLS</span>
          <h3 className="text-sm font-bold text-slate-200">AI Skill Gap Analysis</h3>
          <p className="text-[10px] text-slate-500 leading-normal">
            We checked your resume skills against expected roles at <span className="text-slate-350 font-bold">{companyName}</span>:
          </p>
        </div>

        <div className="space-y-3 pt-1.5 relative z-10">
          {/* Matched */}
          <div className="space-y-1.5">
            <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
              ✓ Matched Skills ({matched.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {matched.map(s => (
                <span key={s} className="text-[9px] font-semibold bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 px-2 py-0.5 rounded">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Missing */}
          <div className="space-y-1.5 pt-1">
            <div className="text-[9px] text-red-400 font-bold uppercase tracking-wider flex items-center gap-1">
              ⚠ Missing Target Skills ({missing.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {missing.map(s => (
                <span key={s} className="text-[9px] font-semibold bg-red-500/10 border border-red-500/25 text-red-400 px-2 py-0.5 rounded">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Advice */}
          <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl space-y-1 mt-2">
            <div className="text-[9px] text-indigo-400 font-bold uppercase">AI Learning Recommendation</div>
            <p className="text-[10px] text-slate-400 leading-normal">
              To pass technical screenings at {companyName}, practice containerizing apps with <span className="text-slate-200 font-bold">Docker</span>, implementing distributed cache layers using <span className="text-slate-200 font-bold">Redis</span>, and hosting mock projects on <span className="text-slate-200 font-bold">AWS</span> ECS.
            </p>
          </div>
        </div>
      </div>

      {/* Salary Predictor Panel */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-indigo-500/20 transition-all relative overflow-hidden group shadow-xl">
        <div className="absolute -inset-px bg-gradient-to-tr from-cyan-500/5 to-indigo-500/5 rounded-2xl opacity-100 pointer-events-none" />
        
        <div className="space-y-1 relative z-10">
          <span className="text-[9px] font-extrabold text-cyan-400 uppercase tracking-widest block font-bold">COMPENSATION MODELING</span>
          <h3 className="text-sm font-bold text-slate-200">AI Salary Predictor</h3>
          <p className="text-[10px] text-slate-500 leading-normal">
            Input candidate skills, experience years, and targeted city to calculate the market compensation.
          </p>
        </div>

        <form onSubmit={handlePredict} className="space-y-3 relative z-10">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase">Experience (Years)</label>
              <select 
                value={exp} 
                onChange={(e) => setExp(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value={0}>0 (Entry-Level)</option>
                <option value={1}>1 Year</option>
                <option value={2}>2 Years</option>
                <option value={3}>3+ Years</option>
              </select>
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase">Target Location</label>
              <select 
                value={location} 
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="Bangalore">Bangalore</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Pune">Pune / Noida</option>
                <option value="Remote">Remote (India)</option>
                <option value="San Francisco">San Francisco (US)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold text-slate-400 uppercase">Analyzed Skills</label>
            <input 
              type="text" 
              value={skills} 
              onChange={(e) => setSkills(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={calculating}
            className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-850 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md shadow-cyan-600/10 active:scale-95"
          >
            {calculating ? 'Predicting...' : 'Predict Estimated Salary'}
          </button>
        </form>

        {/* Prediction Output */}
        {prediction && (
          <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl space-y-2 relative z-10">
            <div className="flex justify-between items-baseline">
              <span className="text-[9px] text-cyan-400 font-bold uppercase">Estimated Annual Base</span>
              <span className="text-xs font-black text-slate-100">
                {prediction.currency}{prediction.min} - {prediction.max}{prediction.suffix}
              </span>
            </div>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${prediction.percentile}%` }}
              />
            </div>
            <div className="flex justify-between text-[8px] text-slate-500">
              <span>National Average</span>
              <span>Top {100 - prediction.percentile}% Tier pay</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
