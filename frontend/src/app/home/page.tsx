'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import { 
  Bot, 
  Sparkles, 
  FileText, 
  Terminal, 
  BrainCircuit, 
  CheckCircle, 
  Star,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Layers,
  Laptop,
  Users,
  PlayCircle
} from 'lucide-react';

export default function LandingPage() {
  // 1. Typing animation state
  const [typedText, setTypedText] = useState('');
  const words = ["Practice Smarter.", "Improve Faster.", "Get Hired."];
  const [wordIdx, setWordIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // 2. Interactive Charts simulator state
  const [selectedCompany, setSelectedCompany] = useState<'Google' | 'Amazon' | 'Microsoft'>('Google');
  const [simulatorAtsScore, setSimulatorAtsScore] = useState<number>(78);

  // 3. Canvas Confetti state
  const [showConfetti, setShowConfetti] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 4. Background Floating Particles
  const particlesCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // 5. Mouse position glow follow
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // FAQ state
  const [activeFaq, useStateDummy] = useState(null); // Keep FAQ variables matching
  const faqs = [
    { q: "How does the AI HR Mock Interview work?", a: "The AI conducts a real-time conversational interview. You can answer using text or voice. After completing 4-5 follow-up questions, the AI grades your response confidence, speaking speed, grammar, and alignment with HR goals." },
    { q: "Can it analyze my specific technical resume?", a: "Yes! Simply upload your PDF resume. Our parser will check your formatting, spelling, ATS score, detect your core technologies, and suggest exact missing keywords required for top company jobs." },
    { q: "Is the coding playground like LeetCode?", a: "Exactly! It includes Easy, Medium, and Hard placement challenges. You can write your solution in JavaScript, Python, C++, or Java, run custom inputs, and submit to grade against hidden test cases." },
    { q: "What packages are included in the Premium subscription?", a: "Premium users get unlimited AI interviews, full ATS resume builders, prioritized voice AI processing, access to Google/Amazon question libraries, and prioritization support." }
  ];

  // Mouse move track listener
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Background particles animation
  useEffect(() => {
    if (!particlesCanvasRef.current) return;
    const canvas = particlesCanvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    const handleResize = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let particlesArray: any[] = [];
    for (let i = 0; i < 40; i++) {
      particlesArray.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 1.8 + 0.8,
        speedY: -(Math.random() * 0.35 + 0.1),
        speedX: Math.random() * 0.15 - 0.075,
        alpha: Math.random() * 0.4 + 0.15
      });
    }

    let animationId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesArray.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y < 0) {
          p.y = canvas.height;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`;
        ctx.fill();
      });
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  // Typing animation effect
  useEffect(() => {
    let timer: any;
    const currentWord = words[wordIdx];
    const typingSpeed = isDeleting ? 40 : 85;

    if (!isDeleting && typedText === currentWord) {
      timer = setTimeout(() => setIsDeleting(true), 1600);
    } else if (isDeleting && typedText === '') {
      setIsDeleting(false);
      setWordIdx((prev) => (prev + 1) % words.length);
    } else {
      timer = setTimeout(() => {
        setTypedText(
          isDeleting
            ? currentWord.substring(0, typedText.length - 1)
            : currentWord.substring(0, typedText.length + 1)
        );
      }, typingSpeed);
    }

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, wordIdx]);

  // Confetti Canvas Particle Loop
  useEffect(() => {
    if (!showConfetti || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles: any[] = [];
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'];

    for (let i = 0; i < 150; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 4 + 3,
        d: Math.random() * canvas.height,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0
      });
    }

    let animationId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = false;

      particles.forEach((p, idx) => {
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
        p.x += Math.sin(p.tiltAngle);
        p.tilt = Math.sin(p.tiltAngle - idx / 3) * 15;

        if (p.y < canvas.height) active = true;

        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx.stroke();
      });

      if (active) {
        animationId = requestAnimationFrame(draw);
      } else {
        setShowConfetti(false);
      }
    };

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [showConfetti]);

  const triggerConfettiSuccess = () => {
    setShowConfetti(true);
  };

  // Mock weights for company tabs
  const getCompanyStats = () => {
    switch (selectedCompany) {
      case 'Google':
        return { dsa: 95, systemDesign: 80, speaking: 75, badge: 'FAANG Lead' };
      case 'Amazon':
        return { dsa: 85, systemDesign: 75, speaking: 85, badge: 'Leadership Focus' };
      case 'Microsoft':
        return { dsa: 90, systemDesign: 85, speaking: 70, badge: 'Systems Engineering' };
    }
  };

  const compStats = getCompanyStats();

  // SVG Circular Gauge Calculations
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (simulatorAtsScore / 100) * circumference;

  const getScoreColor = () => {
    if (simulatorAtsScore < 50) return '#ef4444'; // Red
    if (simulatorAtsScore < 75) return '#f59e0b'; // Amber
    return '#10b981'; // Emerald Green
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden relative">

      {/* Background Particles Canvas */}
      <canvas ref={particlesCanvasRef} className="absolute inset-0 pointer-events-none z-0" />

      {/* Mouse Follow Radial Glow */}
      <div 
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300 opacity-60"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(99, 102, 241, 0.08), transparent 80%)`
        }}
      />

      {/* Dynamic Confetti Layer */}
      {showConfetti && (
        <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50 w-full h-full" />
      )}

      <Navbar isLanding={true} />

      {/* Hero Section */}
      <section className="relative pt-20 pb-20 md:pt-28 md:pb-24 flex flex-col items-center justify-center px-4 max-w-7xl mx-auto w-full">
        {/* Glow Spheres */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none animate-pulse duration-[8000ms]" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full z-10">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 text-left space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-wide uppercase cursor-default"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Interactive AI placement preparation portal
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.1]"
            >
              Get Placement Ready at <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent inline-block min-w-[280px]">
                {typedText}
                <span className="animate-ping ml-1 text-indigo-400">|</span>
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-slate-400 text-base sm:text-lg max-w-xl leading-relaxed"
            >
              Resume evaluations, coding arena compiler playgrounds, and proctored web-speech mock rounds built to get you selected.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4 pt-2"
            >
              <Link
                href="/login?tab=signup"
                onClick={triggerConfettiSuccess}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 font-extrabold text-xs uppercase tracking-wider text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                Start Free Coaching
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#demo"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 border border-slate-800 font-extrabold text-xs uppercase tracking-wider text-slate-300 hover:bg-slate-850 hover:text-white transition-all flex items-center justify-center cursor-pointer"
              >
                Try simulator
              </a>
            </motion.div>

            {/* Micro proof badges */}
            <div className="pt-6 border-t border-slate-900/60 max-w-lg flex flex-wrap gap-6 text-[10px] text-slate-550 font-bold uppercase tracking-wider">
              <span>Google matched</span>
              <span>•</span>
              <span>Amazon libraries</span>
              <span>•</span>
              <span>Proctored Webcam AI mocks</span>
            </div>
          </div>

          {/* Right Robot Welcome Column */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            


            {/* Glowing robot card */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="relative bg-slate-900/40 border border-slate-800/80 rounded-3xl p-4 shadow-2xl backdrop-blur-xl max-w-sm w-full overflow-hidden group hover:border-indigo-500/30 transition-colors"
            >
              {/* Top ambient lights */}
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all" />
              
              <img 
                src="/landing_ai_robot.png" 
                alt="AI Robot Welcoming Host" 
                className="w-full h-auto object-cover rounded-2xl border border-slate-850 opacity-90 group-hover:opacity-100 transition-opacity pointer-events-none shadow-inner"
              />
            </motion.div>
          </div>

        </div>
      </section>

      {/* Section: Simulator & Interactive Charts */}
      <section id="demo" className="py-24 bg-slate-900/40 border-y border-slate-900/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <span className="text-blue-400 text-xs font-extrabold tracking-wider uppercase bg-blue-500/10 border border-blue-500/20 px-3.5 py-1 rounded-full">
              INTERACTIVE DEMO SIMULATOR
            </span>
            <h2 className="text-3xl font-black text-slate-100 sm:text-4xl">
              Test Drive the AI Onboarding Telemetry
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm font-semibold">
              Slide the dials and switch the recruiter cards to see how the PrepZenith engine calculates cutoffs in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">
            
            {/* Left simulator subcard (col-span-7) */}
            <div className="lg:col-span-7 bg-slate-950/60 border border-slate-850 p-6 rounded-3xl flex flex-col justify-between shadow-xl relative overflow-hidden group">
              <div className="absolute -inset-px bg-gradient-to-tr from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-3xl" />
              
              <div className="space-y-6 relative z-10 text-left">
                <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                  <div>
                    <span className="text-[9px] font-extrabold text-blue-400 uppercase tracking-wider block">RECRUITER SPECIFICATIONS</span>
                    <h3 className="text-sm font-bold text-slate-200">Hiring Weights & Thresholds</h3>
                  </div>
                  <span className="text-[9px] font-bold bg-blue-600/10 border border-blue-500/20 text-blue-400 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {compStats.badge}
                  </span>
                </div>

                {/* Company Tabs */}
                <div className="flex gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                  {['Google', 'Amazon', 'Microsoft'].map((comp) => (
                    <button
                      key={comp}
                      onClick={() => setSelectedCompany(comp as any)}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedCompany === comp
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {comp}
                    </button>
                  ))}
                </div>

                {/* Weights progress bars */}
                <div className="space-y-4 pt-2">
                  {/* DSA Weight */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-350">DSA Challenges weightage</span>
                      <span className="text-blue-400">{compStats.dsa}%</span>
                    </div>
                    <div className="h-2 bg-slate-900 border border-slate-850 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${compStats.dsa}%` }}
                        transition={{ type: 'spring' }}
                        className="h-full bg-blue-600 rounded-full"
                      />
                    </div>
                  </div>

                  {/* System Design Weight */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-350">System Design & OOPs cutoff</span>
                      <span className="text-indigo-400">{compStats.systemDesign}%</span>
                    </div>
                    <div className="h-2 bg-slate-900 border border-slate-850 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${compStats.systemDesign}%` }}
                        transition={{ type: 'spring' }}
                        className="h-full bg-indigo-600 rounded-full"
                      />
                    </div>
                  </div>

                  {/* Communication Weight */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-350">Speech fluency & Confidence Index</span>
                      <span className="text-violet-400">{compStats.speaking}%</span>
                    </div>
                    <div className="h-2 bg-slate-900 border border-slate-850 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${compStats.speaking}%` }}
                        transition={{ type: 'spring' }}
                        className="h-full bg-violet-600 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider pt-6 border-t border-slate-900 text-left">
                Stats auto-compiled against recent {selectedCompany} mock feedback reports.
              </div>
            </div>

            {/* Right simulator subcard (col-span-5 - ATS Score) */}
            <div className="lg:col-span-5 bg-slate-950/60 border border-slate-850 p-6 rounded-3xl flex flex-col justify-between shadow-xl text-center group">
              
              <div className="space-y-4 text-left">
                <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest block font-bold">INTERACTIVE DIAL</span>
                <h3 className="text-sm font-bold text-slate-200">ATS Resume Dial Analyzer</h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Adjust the rating slider to simulate CV keyword density and scoring colors.
                </p>
              </div>

              {/* Dial Center */}
              <div className="py-6 flex flex-col items-center justify-center relative">
                <svg className="w-28 h-28 transform -rotate-90">
                  {/* Outer rail */}
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="transparent"
                    stroke="#1e293b"
                    strokeWidth="8"
                  />
                  {/* Active Dial fill */}
                  <motion.circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="transparent"
                    stroke={getScoreColor()}
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset }}
                    transition={{ type: 'spring', stiffness: 50 }}
                    strokeLinecap="round"
                  />
                </svg>

                {/* Score text overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
                  <span className="text-2xl font-black text-slate-100">{simulatorAtsScore}%</span>
                  <span className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider mt-0.5">ATS MATCH</span>
                </div>
              </div>

              {/* Slider Input bar */}
              <div className="space-y-3">
                <input 
                  type="range" 
                  min="10" 
                  max="100" 
                  value={simulatorAtsScore} 
                  onChange={(e) => setSimulatorAtsScore(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-900 border border-slate-850 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <span>Weak Match</span>
                  <span className="text-emerald-400 font-black">Dream Ready</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Features Grid (Glassmorphism) */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="space-y-12">
          <div className="text-center space-y-3">
            <span className="text-indigo-400 text-xs font-bold tracking-wider uppercase bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              CORE FEATURES
            </span>
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl text-slate-100 uppercase">
              Unified Placement Rooms
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm font-semibold">
              Say goodbye to scattered trackers. Access all key credentials inside our responsive glass dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Feature 1 */}
            <motion.div 
              whileHover={{ y: -6, borderColor: 'rgba(59, 130, 246, 0.4)' }}
              className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 transition-all space-y-4 text-left shadow-lg relative group overflow-hidden"
            >
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-2xl inline-block">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-200 uppercase tracking-tight">Resume Analyzer</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Upload your CV. Check formatting issues, grammar discrepancies, and get real-time suggestions on missing keywords.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div 
              whileHover={{ y: -6, borderColor: 'rgba(99, 102, 241, 0.4)' }}
              className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 transition-all space-y-4 text-left shadow-lg relative group overflow-hidden"
            >
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl inline-block">
                <Bot className="h-6 w-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-200 uppercase tracking-tight">AI Mock Coach</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Experience technical mock rounds with live webcam tracking and speaking metrics (speed, volume, word accuracy).
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div 
              whileHover={{ y: -6, borderColor: 'rgba(6, 182, 212, 0.4)' }}
              className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 transition-all space-y-4 text-left shadow-lg relative group overflow-hidden"
            >
              <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-2xl inline-block">
                <Terminal className="h-6 w-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-200 uppercase tracking-tight">Coding Arena</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Solve medium & hard coding challenges in our sandbox compiler. Auto-evaluates solution efficiency and testcases.
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div 
              whileHover={{ y: -6, borderColor: 'rgba(16, 185, 129, 0.4)' }}
              className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 transition-all space-y-4 text-left shadow-lg relative group overflow-hidden"
            >
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl inline-block">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-200 uppercase tracking-tight">Aptitude & Quizzes</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Practice quantitative mathematics, logical puzzles, and English verbal rounds with active sectional timers.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section id="how-it-works" className="py-24 bg-slate-900/30 border-y border-slate-900/50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-indigo-400 text-xs font-bold tracking-wider uppercase bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              STUDENT TIMELINE
            </span>
            <h2 className="text-3xl font-black text-slate-100 sm:text-4xl uppercase">
              The Path to Hired
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm font-semibold">
              Our systematic preparation lifecycle guides you smoothly from profile creation to live portfolio generation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto pt-6">
            <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl relative space-y-3 text-left">
              <span className="text-3xl font-black text-blue-500/10 absolute top-4 right-4 select-none">01</span>
              <h3 className="font-extrabold text-slate-200 text-xs uppercase tracking-wider">Onboarding Profile</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Configure your target dream companies, branch details, and current skill weights.
              </p>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl relative space-y-3 text-left">
              <span className="text-3xl font-black text-indigo-500/10 absolute top-4 right-4 select-none">02</span>
              <h3 className="font-extrabold text-slate-200 text-xs uppercase tracking-wider">AI Roadmaps</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Get a customized 30-Day study checklist highlighting weakness areas and recommended playlists.
              </p>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl relative space-y-3 text-left">
              <span className="text-3xl font-black text-cyan-500/10 absolute top-4 right-4 select-none">03</span>
              <h3 className="font-extrabold text-slate-200 text-xs uppercase tracking-wider">Practice Arena</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Master DSA, aptitude, resume structures, and clear intermediate cert targets.
              </p>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl relative space-y-3 text-left">
              <span className="text-3xl font-black text-emerald-500/10 absolute top-4 right-4 select-none">04</span>
              <h3 className="font-extrabold text-slate-200 text-xs uppercase tracking-wider">Hired & Exported</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Deploy your personal styled web portfolio with a live shareable URL route.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="py-24 max-w-5xl mx-auto px-4 text-center space-y-8 relative">
        <div className="absolute inset-0 bg-blue-500/5 rounded-3xl blur-3xl pointer-events-none" />
        
        <div className="space-y-4 relative z-10">
          <h2 className="text-3xl sm:text-5xl font-black text-slate-100 uppercase tracking-tight">
            Ready to Ace Your Placements?
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto text-sm font-semibold">
            Join thousands of college candidates using PrepZenith to practice daily coding challenges and mock drives.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center relative z-10 pt-4">
          <Link
            href="/login?tab=signup"
            onClick={triggerConfettiSuccess}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 font-extrabold text-xs uppercase tracking-wider text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
          >
            Claim Free Access Now
          </Link>
        </div>
      </section>

      {/* Footer watermark */}
      <footer className="border-t border-slate-900 py-10 text-center text-xs text-slate-500 space-y-1 print:hidden">
        <div className="font-bold text-slate-400">Developed By: Rishi Ojha</div>
        <p className="leading-relaxed">Full Stack AI Systems Architect</p>
      </footer>
    </div>
  );
}
