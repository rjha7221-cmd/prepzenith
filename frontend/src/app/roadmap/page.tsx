'use client';

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useRouter } from 'next/navigation';
import { 
  Milestone, 
  Sparkles, 
  CheckCircle, 
  Map, 
  Briefcase, 
  Building2,
  ListTodo,
  RefreshCw,
  FolderOpen,
  Clock,
  Calendar,
  Video,
  BookOpen,
  Bell,
  PlayCircle,
  FileText,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RoadmapPage() {
  const router = useRouter();
  const [targetCompany, setTargetCompany] = useState('Microsoft');
  const [role, setRole] = useState('Software Engineer');
  const [roadmap, setRoadmap] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);
  const [checkingRoadmap, setCheckingRoadmap] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  
  // Navigation tabs: 'timeline' | 'calendar' | 'resources'
  const [activeTab, setActiveTab] = useState<'timeline' | 'calendar' | 'resources'>('timeline');

  // Study Planner States
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [remindersActive, setRemindersActive] = useState(false);

  // Dynamic weak topics (falls back to default DP/Graphs/Aptitude if no profile history)
  const [weakTopics, setWeakTopics] = useState<string[]>(['Dynamic Programming', 'Graphs', 'Quantitative Aptitude']);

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

  // Load latest generated roadmap and check user weakness
  useEffect(() => {
    async function loadLatestRoadmap() {
      try {
        const response = await api.get('/roadmaps');
        setRoadmap(response.data);
      } catch (e) {
        console.log("No generated roadmap found.");
      } finally {
        setCheckingRoadmap(false);
      }
    }

    async function loadWeaknesses() {
      try {
        const response = await api.get('/interview/history');
        if (response.data && response.data.length > 0) {
          const lastEval = response.data[0];
          if (lastEval.weak_topics && lastEval.weak_topics.length > 0) {
            setWeakTopics(lastEval.weak_topics);
          }
        }
      } catch (e) {
        console.log("No interview history found for weaknesses.");
      }
    }

    loadLatestRoadmap();
    loadWeaknesses();
  }, []);

  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/roadmaps/generate', {
        targetCompany,
        role
      });
      setRoadmap(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 30-Day Plan Generation based on targetCompany
  const getDayPlanTask = (day: number) => {
    const company = targetCompany || 'Microsoft';
    if (day <= 5) {
      return {
        title: `Core Algorithms for ${company}`,
        task: `Study major core concepts: focus on Array manipulation, sliding window, and two-pointer coding techniques targetted at ${company} interview screenings.`,
        duration: '1.5 hrs study • 1 Coding Submission',
        checklist: ['Revise two-pointer template', 'Solve Rotated Sorted Array challenge', 'Review resume skills match']
      };
    } else if (day <= 12) {
      return {
        title: `Weakness Focus: ${weakTopics[0] || 'Dynamic Programming'}`,
        task: `Dedicate today's prep to your analyzed weakness: ${weakTopics[0] || 'Dynamic Programming'}. Complete recursive paradigms and memoization templates.`,
        duration: '2 hrs study • 1 Coding Quest',
        checklist: ['Solve Knapsack or GFG equivalent', 'Read Abdul Bari DP notes', 'Draft project impact bullets']
      };
    } else if (day <= 20) {
      return {
        title: `Advanced DS: ${weakTopics[1] || 'Graphs'} & Trees`,
        task: `Review graph traversal methodologies (BFS/DFS) required by ${company}. Target adjacency list implementations and recursion boundary checks.`,
        duration: '2.5 hrs study • 2 coding arena submits',
        checklist: ['Code standard BFS traversal', 'Solve Number of Islands coding task', 'Practice timed aptitude logic']
      };
    } else if (day <= 26) {
      return {
        title: `${company} Mock Drills`,
        task: `Initiate a full Technical Mock Interview in the simulator specifically targeting ${role} roles at ${company}.`,
        duration: '1 hr mock interview • AI grading review',
        checklist: ['Start AI Mock interview', 'Review eye-contact and posture scorecard', 'Analyze speaking speed metrics']
      };
    } else {
      return {
        title: 'Final Placement Warmup',
        task: `Refine your interview speech, practice verbal English communication quizzes, and clear your pending verification certificate checklist.`,
        duration: '1 hr practice • 10 Quiz Questions',
        checklist: ['Practice 5 Verbal questions', 'Review handwritten notes library', 'Claim verification certificate']
      };
    }
  };

  const selectedDayTask = getDayPlanTask(selectedDay);

  // Mock Resource Catalog mapped to weaknesses
  const getSuggestedResources = () => {
    return {
      videos: [
        { title: `Abdul Bari curates ${weakTopics[0] || 'Dynamic Programming'} Core Playlist`, provider: 'YouTube', link: '#', duration: '12 Videos • Free' },
        { title: `Sanket Singh explains ${weakTopics[1] || 'Graphs'} Graph Traversals`, provider: 'YouTube', link: '#', duration: '8 Videos • Free' },
        { title: 'System Design Primer (freeCodeCamp Series)', provider: 'freeCodeCamp', link: '#', duration: '4.5 hrs course' }
      ],
      articles: [
        { title: `Dynamic Programming vs Memoization Guide`, provider: 'GeeksforGeeks', link: '#' },
        { title: `Top 20 Graph Questions for ${targetCompany}`, provider: 'GeeksforGeeks', link: '#' },
        { title: 'Designing High-Availability Microservices', provider: 'Medium / tech-blog', link: '#' }
      ],
      courses: [
        { title: 'Algorithmic Toolbox (UC San Diego)', provider: 'Coursera', link: '#', price: 'Free Audit' },
        { title: 'System Design Foundation Course', provider: 'Udemy Pro', link: '#', price: 'Certificate track' }
      ],
      notes: [
        { title: `Curated Quick Sheet on ${weakTopics[0] || 'Dynamic Programming'} Recurrences`, author: 'Rishi Ojha', size: '2.4 MB PDF' },
        { title: `Standard BFS/DFS adjacency templates`, author: 'Rishi Ojha', size: '1.2 MB PDF' }
      ]
    };
  };

  const resources = getSuggestedResources();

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
                STUDY PLANS | Preparation Timelines
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xs">
              Generate structured preparation roadmaps, calendars, and resources dynamically customized to your target goals and weaknesses.
            </p>
          </div>

          {/* Visual Hero Banner */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative rounded-3xl overflow-hidden h-36 border border-slate-800/80 shadow-xl group"
          >
            <img
              src="/notes_journal_banner.png"
              alt="AI Study Roadmap Planner"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent flex items-end p-5">
              <div>
                <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest block">GROQ AI ROADMAP ARCHITECT</span>
                <h2 className="text-base font-black text-white uppercase tracking-tight">Personalized 4-Month Placement Strategy</h2>
              </div>
            </div>
          </motion.div>

          {/* Navigation sub-tabs */}
          <div className="flex border-b border-slate-850 gap-4">
            <button
              onClick={() => setActiveTab('timeline')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                activeTab === 'timeline'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-355'
              }`}
            >
              4-Month Roadmap
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                activeTab === 'calendar'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-355'
              }`}
            >
              30-Day Study Calendar
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                activeTab === 'resources'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-355'
              }`}
            >
              AI Suggested Resources
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            {/* Input Config Panel (Left 4/12 cols) - Hidden if resources page */}
            {activeTab !== 'resources' && (
              <div className="xl:col-span-4">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-indigo-500/30 transition-all shadow-xl relative group overflow-hidden">
                  <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/10 to-violet-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Goal Configuration
                  </h3>

                  <form onSubmit={handleGenerateRoadmap} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Dream Company</label>
                      <input
                        type="text"
                        value={targetCompany}
                        onChange={(e) => setTargetCompany(e.target.value)}
                        placeholder="e.g. Microsoft, Google, Amazon"
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target Job Role</label>
                      <input
                        type="text"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="e.g. Software Engineer, React Developer"
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                        disabled={loading}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !targetCompany || !role}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-850/40 font-semibold text-xs text-white transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/10 cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Generating Study Plan...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Update study plans
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Main Content Area (Timeline / Calendar / Resources) */}
            <div className={`${activeTab === 'resources' ? 'xl:col-span-12' : 'xl:col-span-8'} space-y-6`}>
              
              {/* TAB 1: 4-MONTH TIMELINE */}
              {activeTab === 'timeline' && (
                <>
                  {checkingRoadmap ? (
                    <div className="text-center py-12 text-slate-500 text-xs font-medium">Checking generated timelines...</div>
                  ) : roadmap ? (
                    <div className="space-y-6">
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-4 shadow-xl">
                        <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
                          <Milestone className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-200">
                            {roadmap.role} Study Roadmap
                          </h3>
                          <p className="text-xs text-indigo-400 flex items-center gap-1 mt-0.5 font-semibold">
                            <Building2 className="h-3.5 w-3.5" />
                            Targeted at {roadmap.target_company} (4-Month Plan)
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6 relative pl-6 border-l border-slate-800/80 ml-2">
                        {roadmap.steps?.map((step: any, idx: number) => (
                          <div key={idx} className="relative space-y-3">
                            <div className="absolute -left-[31px] top-4 w-2.5 h-2.5 rounded-full bg-indigo-500 border border-slate-955 outline outline-4 outline-indigo-500/10" />

                            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-lg hover:border-indigo-500/25 transition-all">
                              <h4 className="text-sm font-extrabold text-slate-200">{step.title}</h4>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2.5">
                                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">TOPICS TO MASTER</div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {step.topics?.map((topic: string) => (
                                      <span key={topic} className="text-[10px] font-semibold bg-slate-950 border border-slate-850 text-slate-350 px-2 py-0.5 rounded">
                                        {topic}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div className="space-y-2.5">
                                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                                    <ListTodo className="h-3.5 w-3.5 text-indigo-400" />
                                    MONTHLY CHECKLIST GOALS
                                  </div>
                                  <ul className="space-y-1.5">
                                    {step.goals?.map((goal: string, gIdx: number) => (
                                      <li key={gIdx} className="flex items-center gap-2 text-xs text-slate-300">
                                        <input type="checkbox" className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5" />
                                        <span>{goal}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
                      <FolderOpen className="h-12 w-12 text-slate-600" />
                      <div className="space-y-1.5 max-w-sm">
                        <h4 className="font-bold text-slate-200 text-sm">No Roadmap Generated Yet</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Configure your dream company and targeted role on the left panel to dynamically assemble a fully customized 4-month study plan.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* TAB 2: 30-DAY STUDY CALENDAR */}
              {activeTab === 'calendar' && (
                <div className="space-y-6">
                  {/* Calendar Top Banner */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-200">{targetCompany || 'Microsoft'} 30-Day Study Plan</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Focusing on weaknesses: {weakTopics.join(', ')}</p>
                      </div>
                    </div>
                    
                    {/* Reminder toggle */}
                    <button
                      onClick={() => setRemindersActive(!remindersActive)}
                      className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                        remindersActive
                          ? 'bg-emerald-600/10 border border-emerald-500/30 text-emerald-400'
                          : 'bg-slate-950 border border-slate-855 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Bell className={`h-3.5 w-3.5 ${remindersActive ? 'fill-emerald-400' : ''}`} />
                      {remindersActive ? 'Reminders Active' : 'Set Daily Reminder'}
                    </button>
                  </div>

                  {/* 30-Day Grid */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-6 shadow-xl">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Select study day to view task details:</div>
                    
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
                      {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                        const isSelected = selectedDay === day;
                        return (
                          <button
                            key={day}
                            onClick={() => setSelectedDay(day)}
                            className={`py-3 rounded-xl border font-black text-xs transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20 scale-105'
                                : 'bg-slate-950 border-slate-855 text-slate-400 hover:text-slate-200 hover:border-slate-800'
                            }`}
                          >
                            D{day}
                          </button>
                        );
                      })}
                    </div>

                    {/* Day Task Details Card */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedDay}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-slate-955 border border-slate-850 p-5 rounded-2xl space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-3">
                          <div>
                            <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-wider block">DAY {selectedDay} STUDY GOALS</span>
                            <h4 className="text-sm font-bold text-slate-200">{selectedDayTask.title}</h4>
                          </div>
                          <span className="text-[9px] font-bold bg-slate-900 border border-slate-850 text-slate-400 px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 w-fit">
                            {selectedDayTask.duration}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400 leading-relaxed">
                          {selectedDayTask.task}
                        </p>

                        <div className="space-y-2">
                          <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider">CHECKLIST FOR TODAY:</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {selectedDayTask.checklist.map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2.5 bg-slate-900/60 border border-slate-855 p-3 rounded-xl">
                                <input type="checkbox" className="rounded bg-slate-955 border-slate-800 text-indigo-600 focus:ring-0 focus:ring-offset-0 h-4 w-4 shrink-0" />
                                <span className="text-xs text-slate-300 leading-tight">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* TAB 3: AI SUGGESTED RESOURCES */}
              {activeTab === 'resources' && (
                <div className="space-y-6">
                  {/* Resources Header */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex items-start gap-4 shadow-xl">
                    <div className="p-3 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-xl mt-0.5">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-200">Weakness Mapped Learning Library</h3>
                      <p className="text-xs text-slate-400 leading-normal">
                        Based on your profile, we identified weaknesses in: <span className="text-violet-400 font-bold">{weakTopics.join(', ')}</span>.
                        Here are targeted notes, articles, playlists, and courses.
                      </p>
                    </div>
                  </div>

                  {/* Resource categories grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Videos */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-indigo-500/20 transition-all shadow-md">
                      <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                        <Video className="h-4.5 w-4.5" />
                        Recommended Video Playlists
                      </h4>
                      <div className="space-y-2.5">
                        {resources.videos.map((vid, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-950/60 border border-slate-850 p-3 rounded-xl group/item">
                            <div className="space-y-0.5">
                              <div className="text-xs font-semibold text-slate-200 leading-snug">{vid.title}</div>
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{vid.provider} • {vid.duration}</span>
                            </div>
                            <button className="text-[9px] font-black uppercase text-indigo-400 group-hover/item:text-indigo-300 shrink-0 ml-3 flex items-center gap-1 cursor-pointer">
                              <PlayCircle className="h-4.5 w-4.5" />
                              Watch
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Articles */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-cyan-500/20 transition-all shadow-md">
                      <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                        <FileText className="h-4.5 w-4.5" />
                        Handpicked Articles
                      </h4>
                      <div className="space-y-2.5">
                        {resources.articles.map((art, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-950/60 border border-slate-850 p-3 rounded-xl group/item">
                            <div className="space-y-0.5">
                              <div className="text-xs font-semibold text-slate-200 leading-snug">{art.title}</div>
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{art.provider}</span>
                            </div>
                            <button className="text-[9px] font-black uppercase text-cyan-400 group-hover/item:text-cyan-300 shrink-0 ml-3 flex items-center gap-1 cursor-pointer">
                              <Bookmark className="h-3.5 w-3.5" />
                              Read
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Courses */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-emerald-500/20 transition-all shadow-md">
                      <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                        <Building2 className="h-4.5 w-4.5" />
                        Interactive Courses
                      </h4>
                      <div className="space-y-2.5">
                        {resources.courses.map((crs, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-950/60 border border-slate-850 p-3 rounded-xl group/item">
                            <div className="space-y-0.5">
                              <div className="text-xs font-semibold text-slate-200 leading-snug">{crs.title}</div>
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{crs.provider} • {crs.price}</span>
                            </div>
                            <button className="text-[9px] font-black uppercase text-emerald-400 group-hover/item:text-emerald-300 shrink-0 ml-3 flex items-center gap-1 cursor-pointer">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Enroll
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Handwritten Notes */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-violet-500/20 transition-all shadow-md">
                      <h4 className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-2">
                        <FileText className="h-4.5 w-4.5" />
                        Handwritten Notes & Cheat Sheets
                      </h4>
                      <div className="space-y-2.5">
                        {resources.notes.map((not, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-950/60 border border-slate-850 p-3 rounded-xl group/item">
                            <div className="space-y-0.5">
                              <div className="text-xs font-semibold text-slate-200 leading-snug">{not.title}</div>
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Created by {not.author} • {not.size}</span>
                            </div>
                            <button className="text-[9px] font-black uppercase text-violet-400 group-hover/item:text-violet-300 shrink-0 ml-3 flex items-center gap-1 cursor-pointer">
                              <RefreshCw className="h-3.5 w-3.5" />
                              Download
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
