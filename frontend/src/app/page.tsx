'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { warmupBackend } from '@/services/api';

export default function SplashPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Pre-warm backend during splash screen so login is instant
    warmupBackend();

    // Preserve token when launched as an installed PWA; only clear on fresh browser root visit
    if (typeof window !== 'undefined') {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      if (!isStandalone) {
        localStorage.removeItem('token');
      }
    }

    // Fill progress bar over 2.5s
    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressTimer);
          return 100;
        }
        return prev + 2;
      });
    }, 45);

    // Redirect to home page after 2.6 seconds
    const redirectTimer = setTimeout(() => {
      setLoading(false);
      router.replace('/home');
    }, 2600);

    return () => {
      clearInterval(progressTimer);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden relative items-center justify-center">
      {/* Soft background aura */}
      <div className="absolute inset-0 bg-radial-gradient from-indigo-500/10 via-transparent to-transparent opacity-85 pointer-events-none blur-3xl" />
      
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="flex flex-col items-center justify-center z-50"
          >
            {/* Animated Logo Frame */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="relative w-36 h-36 rounded-3xl overflow-hidden shadow-2xl border-2 border-indigo-500/20 flex items-center justify-center mb-6 bg-slate-900 group"
            >
              {/* Scan Line effect */}
              <motion.div
                animate={{ y: ["-100%", "100%"] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                className="absolute inset-x-0 h-0.5 bg-sky-300/80 blur-[0.5px] opacity-80 z-20 pointer-events-none"
              />
              <img 
                src="/logo.jpg" 
                alt="PrepZenith Logo" 
                className="w-full h-full object-cover scale-110 select-none z-10" 
              />
            </motion.div>

            {/* Slogan & Title */}
            <div className="text-center space-y-2.5 px-4 z-10">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-100 uppercase flex items-center justify-center gap-1.5" style={{ fontFamily: "'Sora', sans-serif" }}>
                <span>Prep<span className="text-indigo-400">Zenith</span></span>
                <span className="text-[13px] font-extrabold text-indigo-400 italic tracking-wider font-serif normal-case select-none">Sahi Hai</span>
              </h1>
              <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-indigo-400" style={{ fontFamily: "'Inter', sans-serif" }}>
                Practice Smarter. Improve Faster. Get Hired.
              </p>
            </div>

            {/* Glowing progress loader */}
            <div className="mt-12 w-64 h-1 bg-slate-900 rounded-full overflow-hidden border border-slate-800/60 relative z-10">
              <motion.div 
                className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            
            {/* Status updates */}
            <div className="mt-3.5 text-[9px] font-extrabold text-slate-500 uppercase tracking-widest z-10">
              {progress < 40 ? "Loading placement modules..." : progress < 80 ? "Optimizing AI models..." : "Getting ready..."}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
