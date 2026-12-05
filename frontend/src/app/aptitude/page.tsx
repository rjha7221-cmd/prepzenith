'use client';

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Brain, 
  Clock, 
  HelpCircle, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  ChevronLeft,
  ArrowLeft,
  Award,
  BookOpen
} from 'lucide-react';

export default function AptitudePage() {
  const { refreshProfile } = useAuth();
  const router = useRouter();
  
  // Selection/Practice status
  const [inProgress, setInProgress] = useState(false);
  const [selectedSection, setSelectedSection] = useState<'Quantitative' | 'Reasoning' | 'English'>('Quantitative');
  const [questions, setQuestions] = useState<any[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Active quiz states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timerSeconds, setTimerSeconds] = useState(300); // 5 mins
  const [timerInterval, setTimerInterval] = useState<any>(null);

  // IndiaBIX-style practice states
  const [practiceMode, setPracticeMode] = useState(false);
  const [subtopicIndex, setSubtopicIndex] = useState(0);
  const [practiceAnswered, setPracticeAnswered] = useState<Record<string, string>>({});

  // Result scorecard states
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  const subtopics = {
    Quantitative: [
      { name: "Time and Work", icon: "⌛" },
      { name: "Time and Distance", icon: "🏃" },
      { name: "Problems on Trains", icon: "🚂" },
      { name: "Simple Interest", icon: "💰" },
      { name: "Compound Interest", icon: "📈" },
      { name: "Profit and Loss", icon: "🏷️" },
      { name: "Average", icon: "📊" },
      { name: "Percentage", icon: "💯" },
      { name: "Ratio and Proportion", icon: "⚖️" },
      { name: "Partnership", icon: "🤝" },
      { name: "Permutations", icon: "🔢" },
      { name: "Probability", icon: "🎲" }
    ],
    Reasoning: [
      { name: "Number Series", icon: "🔢" },
      { name: "Letter Series", icon: "🔤" },
      { name: "Verbal Classification", icon: "📁" },
      { name: "Analogies", icon: "🧠" },
      { name: "Logical Games", icon: "🎮" },
      { name: "Logical Deduction", icon: "✍️" }
    ],
    English: [
      { name: "Synonyms", icon: "📖" },
      { name: "Antonyms", icon: "🔄" },
      { name: "Spotting Errors", icon: "🔍" },
      { name: "Sentence Correction", icon: "✏️" },
      { name: "Ordering of Words", icon: "🗂️" },
      { name: "Completing Statements", icon: "📝" }
    ]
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

  const startQuizTimer = () => {
    setTimerSeconds(1800);
    const interval = setInterval(() => {
      setTimerSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setTimerInterval(interval);
  };

  const handleStartAptitude = async (mode: 'practice' | 'assessment', subIdx: number) => {
    setLoadingQuestions(true);
    setResult(null);
    setAnswers({});
    setPracticeAnswered({});
    setCurrentIdx(0);
    setPracticeMode(mode === 'practice');
    setSubtopicIndex(subIdx);
    
    try {
      const response = await api.get(`/aptitude/questions?section=${selectedSection}`);
      const allQ = response.data;
      
      const topicName = subtopics[selectedSection][subIdx].name;
      let filtered = allQ.filter((q: any) => q.topic === topicName);
      if (filtered.length === 0) {
        filtered = allQ;
      }
      
      let finalQuestions = filtered;
      if (mode === 'assessment') {
        const shuffled = [...filtered].sort(() => 0.5 - Math.random());
        finalQuestions = shuffled.slice(0, Math.min(20, shuffled.length));
      }
      
      setQuestions(finalQuestions);
      setInProgress(true);
      if (mode === 'assessment') {
        startQuizTimer();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSelectOption = (qId: string, option: string) => {
    if (practiceMode) {
      if (practiceAnswered[qId]) return; // lock answer once clicked
      setPracticeAnswered(prev => ({
        ...prev,
        [qId]: option
      }));
      setAnswers(prev => ({
        ...prev,
        [qId]: option
      }));
    } else {
      setAnswers(prev => ({
        ...prev,
        [qId]: option
      }));
    }
  };

  const handleSubmitQuiz = async () => {
    if (timerInterval) clearInterval(timerInterval);
    setSubmitting(true);

    try {
      const response = await api.post('/aptitude/submit', {
        answers,
        section: selectedSection,
        questionIds: questions.map(q => q.id)
      });
      setResult(response.data);
      setInProgress(false);
      refreshProfile(); // Award points
    } catch (e) {
      console.error(e);
      setInProgress(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAutoSubmit = async () => {
    setInProgress(false);
    setSubmitting(true);
    try {
      const response = await api.post('/aptitude/submit', {
        answers,
        section: selectedSection,
        questionIds: questions.map(q => q.id)
      });
      setResult(response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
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
        <main className="flex-1 space-y-6 flex flex-col justify-between pb-12">
          
          {/* Sub Header Title Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                APTITUDE | IndiaBIX Prep Arena
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-505 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xs">
              Practice timed reasoning, quantitative mathematical challenges, and grammar mock rounds with step-by-step explanations.
            </p>
          </div>

          {!inProgress && !result && !submitting && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="relative rounded-3xl overflow-hidden h-36 border border-slate-800/80 shadow-xl group"
              >
                <img
                  src="/landing_ai_robot.png"
                  alt="Aptitude Practice Hub"
                  className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent flex items-end p-5">
                  <div>
                    <span className="text-[9px] font-extrabold text-violet-400 uppercase tracking-widest block">24 PLACEMENT TOPICS • QUANT, REASONING & VERBAL</span>
                    <h2 className="text-base font-black text-white uppercase tracking-tight">Practice Mode & 30-Minute Timed Assessments</h2>
                  </div>
                </div>
              </motion.div>
            /* Choose section and topic */
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 max-w-2xl mx-auto w-full my-auto space-y-6 shadow-2xl relative group overflow-hidden">
              <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/10 to-violet-600/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="text-center space-y-2">
                <div className="inline-flex p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
                  <Brain className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-slate-200">Start Topic-Wise Prep</h2>
                <p className="text-xs text-slate-500">Pick a syllabus section and choose your practice files or timed assessments.</p>
              </div>

              <div className="space-y-6">
                {/* Section selection tabs */}
                <div className="grid grid-cols-3 gap-3">
                  {(['Quantitative', 'Reasoning', 'English'] as const).map((sect) => (
                    <button
                      key={sect}
                      onClick={() => setSelectedSection(sect)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        selectedSection === sect
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400'
                          : 'bg-slate-950 border-slate-855 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sect === 'Quantitative' ? 'Quant Maths' : sect === 'Reasoning' ? 'Logical' : 'Verbal English'}
                    </button>
                  ))}
                </div>

                {/* Subtopic Grid Selection list */}
                <div className="space-y-2.5">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Practice Files (IndiaBIX-Style)</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {subtopics[selectedSection].map((sub, idx) => (
                      <div key={sub.name} className="bg-slate-950 p-4 border border-slate-855 hover:border-indigo-500/30 rounded-2xl space-y-3.5 transition-all flex flex-col justify-between">
                        <div className="space-y-1">
                          <span className="text-xl block">{sub.icon}</span>
                          <h4 className="text-xs font-extrabold text-slate-200">{sub.name}</h4>
                        </div>
                        <div className="flex gap-2 pt-1.5">
                          <button
                            onClick={() => handleStartAptitude('practice', idx)}
                            className="flex-1 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold text-[9px] uppercase tracking-wider rounded-lg cursor-pointer transition-all active:scale-95"
                          >
                            📖 Practice
                          </button>
                          <button
                            onClick={() => handleStartAptitude('assessment', idx)}
                            className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[9px] uppercase tracking-wider rounded-lg cursor-pointer transition-all active:scale-95"
                          >
                            ⏱️ Test
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Scoring rule info */}
                <div className="bg-slate-950 p-4 border border-slate-855 rounded-xl space-y-2 text-[10px] text-slate-500 leading-relaxed">
                  <div className="font-semibold text-slate-350 flex items-center gap-1.5 uppercase">
                    <HelpCircle className="h-3.5 w-3.5 text-indigo-400" />
                    Placement Rule marking scheme:
                  </div>
                  <div>• Correct answer awarded: <span className="text-emerald-400 font-bold">+4 Points</span></div>
                  <div>• Incorrect choice deducted: <span className="text-red-400 font-bold">-1 Point</span></div>
                  <div>• Timed assessments set: <span className="text-indigo-400 font-bold">30 Minutes (1800 Seconds)</span></div>
                </div>
              </div>
            </div>
            </>
          )}

          {inProgress && questions.length > 0 && (
            /* Active assessment/practice interface */
            <div className="max-w-2xl mx-auto w-full space-y-6">
              
              {/* Header Panel */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl px-6 py-4 flex items-center justify-between shadow-xl">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  {practiceMode ? 'Practice Catalog (IndiaBIX Mode)' : 'Official Timed Test'} • {subtopics[selectedSection][subtopicIndex].name}
                </span>
                {!practiceMode ? (
                  <div className="flex items-center gap-1.5 bg-slate-955 px-3 py-1 rounded-full border border-slate-850 text-xs font-bold text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-indigo-400" />
                    <span>{formatTimer(timerSeconds)}</span>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setInProgress(false);
                      setQuestions([]);
                    }}
                    className="px-3.5 py-1.5 bg-slate-955 border border-slate-850 hover:bg-slate-900 text-slate-400 hover:text-slate-200 text-[10px] font-bold uppercase tracking-wider rounded-xl cursor-pointer transition-all active:scale-95"
                  >
                    ← Back to Topics
                  </button>
                )}
              </div>

              {/* UNIFIED SINGLE QUESTION VIEWER */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden flex flex-col shadow-2xl relative min-h-[380px]">
                <div className="flex-1 p-6 space-y-5">
                  <div className="flex justify-between items-center text-[10px] text-slate-505 font-bold uppercase">
                    <span>{practiceMode ? 'Practice Card' : 'Question'} {currentIdx + 1} of {questions.length}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-200 leading-relaxed text-left">
                    {questions[currentIdx].question}
                  </h3>

                  {/* Option buttons */}
                  <div className="space-y-2.5">
                    {[
                      { key: 'A', text: questions[currentIdx].option_a },
                      { key: 'B', text: questions[currentIdx].option_b },
                      { key: 'C', text: questions[currentIdx].option_c },
                      { key: 'D', text: questions[currentIdx].option_d }
                    ].map((opt) => {
                      const qId = questions[currentIdx].id;
                      const isSelected = answers[qId] === opt.key;
                      const hasAnswered = practiceAnswered[qId];
                      const isCorrectOption = opt.key === questions[currentIdx].correct_option;
                      
                      let btnStyle = "bg-slate-955 border-slate-855 text-slate-400 hover:bg-slate-900/60";
                      let dotStyle = "bg-slate-900 border border-slate-800 text-slate-505";
                      
                      if (practiceMode && hasAnswered) {
                        if (isCorrectOption) {
                          btnStyle = "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-bold";
                          dotStyle = "bg-emerald-500 text-white";
                        } else if (isSelected) {
                          btnStyle = "bg-red-500/10 border-red-500/40 text-red-400 font-bold";
                          dotStyle = "bg-red-500 text-white";
                        } else {
                          btnStyle = "bg-slate-950/40 border-slate-900 text-slate-600 opacity-60";
                        }
                      } else if (isSelected) {
                        btnStyle = "bg-indigo-600/10 border-indigo-500 text-indigo-400 font-bold";
                        dotStyle = "bg-indigo-500 text-white";
                      }

                      return (
                        <button
                          key={opt.key}
                          onClick={() => handleSelectOption(qId, opt.key)}
                          disabled={practiceMode && hasAnswered !== undefined}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs leading-relaxed transition-all flex items-center gap-3.5 cursor-pointer ${btnStyle}`}
                        >
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${dotStyle}`}>
                            {opt.key}
                          </span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* View Explanation accordion (only for practiceMode) */}
                  {practiceMode && (
                    <div className="pt-2">
                      <button
                        onClick={() => {
                          const qId = questions[currentIdx].id;
                          if (practiceAnswered[qId] === 'revealed') {
                            setPracticeAnswered(prev => {
                              const copy = { ...prev };
                              delete copy[qId];
                              return copy;
                            });
                          } else {
                            setPracticeAnswered(prev => ({ ...prev, [qId]: 'revealed' }));
                          }
                        }}
                        className="text-[9px] font-extrabold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest cursor-pointer"
                      >
                        {practiceAnswered[questions[currentIdx].id] === 'revealed' || practiceAnswered[questions[currentIdx].id] !== undefined ? "Hide explanation" : "View Explanation"}
                      </button>

                      {(practiceAnswered[questions[currentIdx].id] === 'revealed' || practiceAnswered[questions[currentIdx].id] !== undefined) && (
                        <div className="mt-3 bg-slate-955 border border-slate-855 rounded-xl p-3.5 space-y-2 text-xs text-slate-350 leading-relaxed text-left animate-fade-in border-dashed">
                          <div><span className="text-emerald-400 font-bold">Correct Option:</span> {questions[currentIdx].correct_option}</div>
                          <div className="border-t border-slate-900 pt-2"><span className="text-slate-505 font-bold uppercase tracking-wider text-[8px] block mb-1">Explanation:</span> {questions[currentIdx].explanation}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Navigation controls */}
                <div className="bg-slate-950/80 border-t border-slate-850 p-4 flex items-center justify-between">
                  <button
                    onClick={() => setCurrentIdx(prev => Math.max(prev - 1, 0))}
                    disabled={currentIdx === 0}
                    className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-800 hover:bg-slate-900 disabled:opacity-40 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>

                  <div>
                    {currentIdx < questions.length - 1 ? (
                      <button
                        onClick={() => setCurrentIdx(prev => Math.min(prev + 1, questions.length - 1))}
                        className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-800 hover:bg-slate-900 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        onClick={practiceMode ? () => { setInProgress(false); setQuestions([]); } : handleSubmitQuiz}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-6 py-2 rounded-xl transition-all shadow cursor-pointer active:scale-95"
                      >
                        {practiceMode ? 'Finish Practice' : 'Submit Test'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {submitting && (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 text-center space-y-4 my-auto max-w-md mx-auto w-full shadow-2xl">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-200 text-sm">Grading Aptitude Answers...</h4>
                <p className="text-xs text-slate-505 leading-relaxed">
                  Verifying math steps, logical conditions, and English grammar patterns.
                </p>
              </div>
            </div>
          )}

          {result && !inProgress && !submitting && (
            /* Scorecard reports and solutions */
            <div className="space-y-6 max-w-2xl mx-auto w-full">
              {/* Core Score Banner */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 grid grid-cols-3 gap-4 text-center shadow-xl">
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-505 font-bold uppercase tracking-wider">TOTAL SCORE</div>
                  <div className="text-2xl font-black text-indigo-400">{result.score} Pts</div>
                </div>
                <div className="space-y-1 border-x border-slate-800">
                  <div className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">ACCURACY</div>
                  <div className="text-2xl font-black text-emerald-400">
                    {Math.round((result.correctAnswers / result.totalQuestions) * 100)}%
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">ANSWERS</div>
                  <div className="text-xs font-bold text-slate-350 pt-2">
                    {result.correctAnswers} Correct • {result.incorrectAnswers} Wrong
                  </div>
                </div>
              </div>

              {/* Step-by-step explanations list */}
              <div className="space-y-4">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-indigo-400" />
                  Solutions & Concept Explanations
                </div>

                {result.details?.map((detail: any, idx: number) => (
                  <div key={idx} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-lg">
                    <h4 className="text-xs font-bold text-slate-200 leading-relaxed">
                      {idx + 1}. {detail.question}
                    </h4>

                    <div className="flex flex-col sm:flex-row gap-3 text-[10px] font-semibold">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <span>Your answer:</span>
                        <span className={`px-2 py-0.5 rounded ${
                          detail.isCorrect ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {detail.userAnswer || 'Unanswered'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-400 sm:border-l sm:border-slate-800 sm:pl-3">
                        <span>Correct option:</span>
                        <span className="bg-emerald-500/10 px-2 py-0.5 rounded">{detail.correctAnswer}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/60 p-3.5 rounded-xl border border-slate-900 border-dashed">
                      <span className="font-bold text-indigo-400 block mb-1 text-[10px]">Explanation:</span>
                      {detail.explanation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setResult(null)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow cursor-pointer"
                >
                  Back to Topics Hub
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
