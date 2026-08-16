'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, Bot, Code, Brain, Milestone, Trophy, Building2, Sparkles, BookOpen, ShieldCheck, Briefcase, Calendar, Terminal, MessageSquare } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  className?: string;
}

export default function Sidebar({ className = "" }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const menuItems = [
    { name: 'Overview Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', href: '/resume', icon: FileText },
    { name: 'AI Mock Interview', href: '/interview', icon: Bot },
    { name: 'Coding Arena', href: '/coding', icon: Code },
    { name: 'Aptitude Practice', href: '/aptitude', icon: Brain },
    { name: 'Data Science Lab', href: '/data-science', icon: Terminal },
    { name: 'Study Roadmaps', href: '/roadmap', icon: Milestone },
    { name: 'Job Tracker', href: '/tracker', icon: Briefcase },
    { name: 'Mentor Scheduler', href: '/scheduler', icon: Calendar },
    { name: 'Company Hub', href: '/companies', icon: Building2 },
    { name: 'Community Forum', href: '/forum', icon: MessageSquare },
    { name: 'Certificates', href: '/certificates', icon: Trophy },
    { name: 'Portfolio Generator', href: '/portfolio', icon: Sparkles },
    { name: 'Interview Notes', href: '/notes', icon: BookOpen },
    ...(user?.role === 'admin' ? [{ name: 'Admin Panel', href: '/admin', icon: ShieldCheck }] : [])
  ];

  return (
    <aside className={`w-64 border-r border-slate-800 bg-slate-950 px-4 py-6 flex flex-col justify-between ${className}`}>
      <div className="space-y-6">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Placement Rooms
        </div>
        
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 border-l-2 border-indigo-500 shadow-sm shadow-indigo-600/5'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Tip box */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 text-xs text-slate-400 space-y-2">
        <div className="font-semibold text-slate-200">Daily Pro-Tip:</div>
        <p className="leading-relaxed">
          Upload your resume before starting a Technical Interview to get personalized questions on your exact skills!
        </p>
      </div>
    </aside>
  );
}
