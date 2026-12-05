'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { 
  Award, 
  Zap, 
  Award as CoinIcon, 
  ArrowLeft, 
  Sun, 
  Moon,
  Menu,
  X,
  LayoutDashboard,
  FileText,
  Bot,
  Code,
  Brain,
  Milestone,
  Building2,
  Trophy,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Layers,
  Search,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarProps {
  isLanding?: boolean;
}

export default function Navbar({ isLanding = false }: NavbarProps) {
  const { user, setIsProfileOpen } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = user?.role === 'admin' || user?.email?.toLowerCase() === 'rjha7221@gmail.com';

  const searchableRooms = [
    { name: 'Dashboard Lobby', href: '/dashboard', desc: 'Main diagnostic hub & daily quiz' },
    { name: 'Resume ATS Scanner', href: '/resume', desc: 'ATS scanner, AI tailoring & builder' },
    { name: 'AI Mock Interview', href: '/interview', desc: 'AI HR & Technical interviews with proctoring' },
    { name: 'DSA Coding Arena', href: '/coding', desc: 'Solve LeetCode-style challenges' },
    { name: 'Aptitude Hub', href: '/aptitude', desc: 'Timed 30m tests & practice' },
    { name: 'Study Roadmaps', href: '/roadmap', desc: 'AI-generated placement roadmaps' },
    { name: 'Company Hub', href: '/companies', desc: 'Specific target preparation lists' },
    { name: 'Readiness Certificates', href: '/certificates', desc: 'Claim your validated credentials' },
    { name: 'Portfolio Generator', href: '/portfolio', desc: 'Deploy personal student portfolio' },
    ...(isAdmin ? [{ name: 'Admin Panel', href: '/admin', desc: 'Real user sign-ins, analytics & controls' }] : [])
  ];

  const filteredRooms = searchQuery.trim() === ''
    ? []
    : searchableRooms.filter(r => 
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        r.desc.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const getAvatarSrc = () => {
    if (!user?.avatarUrl) return null;
    if (user.avatarUrl.startsWith('http')) return user.avatarUrl;
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');
    return `${apiBase}${user.avatarUrl}`;
  };

  // Initialize theme from localStorage or default to light
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.classList.remove('dark');
      document.body.classList.add('light');
      setTheme('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      document.body.classList.remove('light');
      document.body.classList.add('dark');
      setTheme('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'dark') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.classList.remove('dark');
      document.body.classList.add('light');
      localStorage.setItem('theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      document.body.classList.remove('light');
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setTheme('dark');
    }
  };

  const showBackButton = pathname !== '/' && pathname !== '/dashboard' && pathname !== '/login';

  const navLinks = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Resume', href: '/resume' },
    { name: 'Mock Coach', href: '/interview' },
    { name: 'Coding', href: '/coding' },
    { name: 'Aptitude', href: '/aptitude' },
    { name: 'Timeline', href: '/roadmap' },
  ];

  const menuItems = [
    { name: 'Overview Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', href: '/resume', icon: FileText },
    { name: 'AI Mock Interview', href: '/interview', icon: Bot },
    { name: 'Coding Arena', href: '/coding', icon: Code },
    { name: 'Aptitude Practice', href: '/aptitude', icon: Brain },
    { name: 'Study Roadmaps', href: '/roadmap', icon: Milestone },
    { name: 'Company Hub', href: '/companies', icon: Building2 },
    { name: 'Certificates', href: '/certificates', icon: Trophy },
    { name: 'Portfolio Generator', href: '/portfolio', icon: Sparkles },
    ...(isAdmin ? [{ name: 'Admin Panel', href: '/admin', icon: ShieldCheck }] : [])
  ];

  if (isLanding) {
    return (
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 print:hidden transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand */}
          <Link href="/home" className="flex items-center gap-2 group">
            <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-white opacity-40 group-hover:opacity-100 transition-all select-none">
              <Layers className="h-3.5 w-3.5 stroke-[2.5]" />
            </div>
            <span 
              className="font-extrabold text-lg tracking-tight select-none flex items-center gap-1" 
              style={{ color: '#0f172a' }}
            >
              <span>Prep<span className="text-blue-600 font-extrabold">Zenith</span></span>
              <span className="text-xs font-extrabold text-blue-600 italic tracking-wider font-serif ml-0.5 select-none">Sahi Hai</span>
            </span>
          </Link>

          {/* Desktop Right Links */}
          <div className="hidden md:flex items-center gap-7">
            <a 
              href="#features" 
              className="text-[13px] font-extrabold transition-colors cursor-pointer" 
              style={{ color: '#334155' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#2563eb'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#334155'}
            >
              Features
            </a>
            <a 
              href="#how-it-works" 
              className="text-[13px] font-extrabold transition-colors cursor-pointer" 
              style={{ color: '#334155' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#2563eb'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#334155'}
            >
              How it works
            </a>
            
            {user ? (
              <Link
                href="/dashboard"
                className="text-[13px] font-extrabold transition-colors cursor-pointer"
                style={{ color: '#334155' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#2563eb'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#334155'}
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="text-[13px] font-extrabold transition-colors cursor-pointer"
                style={{ color: '#334155' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#2563eb'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#334155'}
              >
                Sign in
              </Link>
            )}

            <Link
              href={user ? "/dashboard" : "/login?tab=signup"}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider py-2 px-4 rounded-xl shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              Get started free
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile dropdown drawer (light theme) */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 mt-3 pt-3 pb-2 space-y-2 bg-white flex flex-col items-stretch">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-2 text-sm font-extrabold hover:bg-slate-50 rounded-lg text-left"
              style={{ color: '#334155' }}
            >
              Features
            </a>
            <a 
              href="#how-it-works" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-2 text-sm font-extrabold hover:bg-slate-50 rounded-lg text-left"
              style={{ color: '#334155' }}
            >
              How it works
            </a>
            <Link 
              href={user ? "/dashboard" : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-2 text-sm font-extrabold hover:bg-slate-50 rounded-lg text-left"
              style={{ color: '#334155' }}
            >
              {user ? "Go to Dashboard" : "Sign in"}
            </Link>
            <Link 
              href={user ? "/dashboard" : "/login?tab=signup"}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center bg-blue-600 text-white font-extrabold text-xs uppercase tracking-wider py-2.5 rounded-xl block"
            >
              Get started free
            </Link>
          </div>
        )}
      </header>
    );
  }

  // ==========================================
  // DASHBOARD CAPULE NAVBAR (ORIGINAL DARK THEME)
  // ==========================================
  return (
    <header className="sticky top-3 z-50 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 print:hidden">
      <div className="flex h-14 items-center justify-between px-5 rounded-2xl border border-slate-800/80 bg-slate-950/70 backdrop-blur-md shadow-2xl shadow-slate-950/50">
        
        {/* Left Brand Logo & Back button & Hamburger */}
        <div className="flex items-center gap-2">
          {user && (
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth >= 1024) {
                  document.documentElement.classList.toggle('sidebar-collapsed');
                } else {
                  setMobileMenuOpen(true);
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all hover:bg-slate-850 cursor-pointer"
              title="Toggle Navigation Menu"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          {showBackButton && (
            <Link 
              href="/dashboard"
              className="hidden lg:flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all hover:bg-slate-850"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          )}
          
          <Link href={user ? "/dashboard" : "/home"} className="flex items-center gap-2.5 group">
            <ProjectLogo className="w-5 h-5 opacity-40 hover:opacity-100 transition-opacity" />
            <div className="flex flex-col text-left">
              <motion.span 
                animate={{ 
                  textShadow: [
                    "0 0 2px rgba(99, 102, 241, 0.2)",
                    "0 0 10px rgba(99, 102, 241, 0.6)",
                    "0 0 2px rgba(99, 102, 241, 0.2)"
                  ] 
                }}
                transition={{ repeat: Infinity, duration: 2.5 }}
                className="text-sm font-black tracking-tight leading-none text-slate-100 uppercase flex items-center gap-1"
              >
                <span>Prep<span className="text-indigo-400">Zenith</span></span>
                <span className="text-[10px] font-extrabold text-indigo-400 italic tracking-wider font-serif normal-case select-none ml-1">Sahi Hai</span>
              </motion.span>
              <span className="text-[7px] font-bold text-slate-550 uppercase tracking-widest leading-none mt-0.5">
                Student Placement Hub
              </span>
            </div>
          </Link>
        </div>

        {/* Center Search Input (Interactive Autocomplete dropdown) */}
        {user && (
          <div className="hidden md:flex relative max-w-xs w-full mx-6 z-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search placement prep..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 bg-slate-900/50 border border-slate-800/80 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-205 text-xs transition-all placeholder:text-slate-650"
            />
            {filteredRooms.length > 0 && (
              <div className="absolute top-[115%] left-0 w-80 bg-slate-900 border border-slate-800 rounded-2xl p-2.5 shadow-2xl space-y-1 animate-fade-in z-50">
                {filteredRooms.map((room) => (
                  <button
                    key={room.href}
                    onClick={() => {
                      router.push(room.href);
                      setSearchQuery('');
                    }}
                    className="w-full text-left p-2 hover:bg-slate-950 border border-transparent hover:border-slate-800 rounded-xl text-xs space-y-0.5 group cursor-pointer transition-all block"
                  >
                    <div className="font-extrabold text-slate-202 group-hover:text-indigo-400 transition-colors flex items-center justify-between">
                      <span>{room.name}</span>
                      <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-2px] group-hover:translate-x-0 text-indigo-400" />
                    </div>
                    <div className="text-[10px] text-slate-500 leading-normal">{room.desc}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Right Stats & Profile Badges */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-4">
              
              {/* Streak Badge */}
              <div className="flex items-center gap-1.5 text-orange-400 bg-orange-400/5 px-2.5 py-1 rounded-xl text-[10px] font-bold border border-orange-500/10">
                <Zap className="h-3 w-3 fill-orange-400" />
                <span>{user.streakCount}D</span>
              </div>

              {/* Coins Badge */}
              <div className="hidden sm:flex items-center gap-1.5 text-yellow-400 bg-yellow-400/5 px-2.5 py-1 rounded-xl text-[10px] font-bold border border-yellow-500/10">
                <CoinIcon className="h-3 w-3" />
                <span>{user.coins}</span>
              </div>

              {/* XP & Level Badge */}
              <div className="hidden md:flex items-center gap-1.5 text-indigo-400 bg-indigo-400/5 px-2.5 py-1 rounded-xl text-[10px] font-bold border border-indigo-500/10">
                <Award className="h-3 w-3" />
                <span>LVL {user.level}</span>
              </div>

              {/* Admin Quick Access Pill (Visible only to Admin) */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 rounded-xl text-[10px] font-extrabold border border-emerald-500/25 transition-all"
                  title="Open Admin Panel"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline uppercase tracking-wider">Admin</span>
                </Link>
              )}

              {/* Profile Menu & Theme Toggle */}
              <div className="flex items-center gap-1.5 border-l border-slate-900 pl-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700/80 transition-all flex items-center gap-1.5 px-2.5 py-1.5 cursor-pointer shadow-inner"
                  title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  <Moon className={`h-3.5 w-3.5 transition-colors ${theme === 'dark' ? 'text-indigo-400 fill-indigo-450/20' : 'text-slate-500'}`} />
                  <span className="h-3 w-[1px] bg-slate-800" />
                  <Sun className={`h-3.5 w-3.5 transition-colors ${theme === 'light' ? 'text-amber-500 fill-amber-500/20' : 'text-slate-555'}`} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsProfileOpen(true)}
                  className={`w-8 h-8 rounded-full text-white font-extrabold text-xs flex items-center justify-center transition-all active:scale-95 cursor-pointer select-none overflow-hidden border-2 ${
                    user.level >= 5 ? 'border-yellow-500' : user.level >= 3 ? 'border-cyan-500' : 'border-indigo-500/50'
                  }`}
                  title="View Profile Settings"
                >
                  {getAvatarSrc() ? (
                    <img src={getAvatarSrc()!} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700/80 transition-all flex items-center gap-1.5 px-2.5 py-1.5 cursor-pointer shadow-inner"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <Moon className={`h-3.5 w-3.5 transition-colors ${theme === 'dark' ? 'text-indigo-400 fill-indigo-455/20' : 'text-slate-555'}`} />
                <span className="h-3 w-[1px] bg-slate-800" />
                <Sun className={`h-3.5 w-3.5 transition-colors ${theme === 'light' ? 'text-amber-500 fill-amber-500/20' : 'text-slate-555'}`} />
              </button>

              <Link
                href="/login"
                className="text-xs font-bold text-slate-355 hover:text-slate-100 transition-colors uppercase tracking-wider"
              >
                Sign In
              </Link>
              <Link
                href="/login?tab=signup"
                className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/10 uppercase tracking-wider"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Slide-over Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && user && (
          <div className="fixed inset-0 z-50 flex justify-start lg:hidden print:hidden">
            {/* Backdrop layer */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            
            {/* Slide-over Card Box */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-72 max-w-xs bg-slate-950 border-r border-slate-850 p-6 flex flex-col justify-between h-full shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                      <Layers className="h-4 w-4 stroke-[2.5]" />
                    </div>
                    <span className="text-sm font-black tracking-tight text-slate-100 uppercase">
                      Prep<span className="text-indigo-400">Zenith</span>
                    </span>
                  </div>
                  
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="h-8 w-8 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Placement Rooms Checklist */}
                <div className="space-y-4">
                  <div className="text-[10px] font-extrabold text-slate-505 uppercase tracking-widest leading-none">
                    Placement Rooms
                  </div>
                  <nav className="space-y-1">
                    {menuItems.map((item) => {
                      const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                      const Icon = item.icon;
                      
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                            isActive
                              ? 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400'
                              : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </div>

              {/* Developer watermark footer */}
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-4 text-[10px] text-slate-500 space-y-1 text-center">
                <div className="font-bold text-slate-400">Developed By: Rishi Ojha</div>
                <p className="leading-relaxed">Full Stack AI Systems Architect</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function ProjectLogo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <div className={`relative rounded-xl overflow-hidden shrink-0 shadow-md shadow-blue-500/15 border border-slate-200/20 dark:border-slate-800/85 ${className}`}>
      {/* Dynamic scan line overlay effect */}
      <motion.div
        animate={{ y: ["-100%", "100%"] }}
        transition={{ repeat: Infinity, duration: 3.0, ease: "linear" }}
        className="absolute inset-x-0 h-0.5 bg-sky-300/60 blur-[0.5px] opacity-60 z-20 pointer-events-none"
      />
      
      {/* Logo Image */}
      <img 
        src="/logo.jpg" 
        alt="InterviewAi Logo" 
        className="w-full h-full object-cover scale-110 select-none z-10 relative" 
      />
    </div>
  );
}
