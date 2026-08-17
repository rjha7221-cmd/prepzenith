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
  const [lang, setLang] = React.useState<'EN' | 'HI' | 'ES'>('EN');

  React.useEffect(() => {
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

  const translations: any = {
    EN: {
      overview: 'Overview Dashboard',
      resume: 'Resume Analyzer',
      interview: 'AI Mock Interview',
      coding: 'Coding Arena',
      aptitude: 'Aptitude Practice',
      dsLab: 'Data Science Lab',
      roadmaps: 'Study Roadmaps',
      tracker: 'Job Tracker',
      scheduler: 'Mentor Scheduler',
      companies: 'Company Hub',
      forum: 'Community Forum',
      certificates: 'Certificates',
      portfolio: 'Portfolio Generator',
      notes: 'Interview Notes',
      admin: 'Admin Panel',
      dailyTip: 'Daily Pro-Tip:',
      tipDesc: 'Upload your resume before starting a Technical Interview to get personalized questions on your exact skills!'
    },
    HI: {
      overview: 'डैशबोर्ड अवलोकन',
      resume: 'रेज़्यूमे विश्लेषक',
      interview: 'एआई मॉक इंटरव्यू',
      coding: 'कोडिंग अखाड़ा',
      aptitude: 'योग्यता अभ्यास',
      dsLab: 'डेटा साइंस लैब',
      roadmaps: 'अध्ययन रोडमैप',
      tracker: 'जॉब ट्रैकर',
      scheduler: 'मेंटर शेड्यूलर',
      companies: 'कंपनी हब',
      forum: 'सामुदायिक फोरम',
      certificates: 'प्रमाण पत्र',
      portfolio: 'पोर्टफोलियो जनरेटर',
      notes: 'इंटरव्यू नोट्स',
      admin: 'एडमिन पैनल',
      dailyTip: 'दैनिक सुझाव:',
      tipDesc: 'अपने सटीक कौशल पर व्यक्तिगत प्रश्न प्राप्त करने के लिए तकनीकी साक्षात्कार शुरू करने से पहले अपना रेज़्यूमे अपलोड करें!'
    },
    ES: {
      overview: 'Panel de Control',
      resume: 'Analizador de Currículum',
      interview: 'Entrevista de Práctica IA',
      coding: 'Arena de Codificación',
      aptitude: 'Práctica de Aptitud',
      dsLab: 'Laboratorio de Ciencia de Datos',
      roadmaps: 'Rutas de Estudio',
      tracker: 'Rastreador de Empleo',
      scheduler: 'Programador de Mentores',
      companies: 'Centro de Empresas',
      forum: 'Foro Comunitario',
      certificates: 'Certificados',
      portfolio: 'Generador de Portafolio',
      notes: 'Notas de Entrevista',
      admin: 'Panel de Control de Admin',
      dailyTip: 'Consejo Diario:',
      tipDesc: '¡Sube tu currículum antes de comenzar una entrevista técnica para obtener preguntas personalizadas sobre tus habilidades exactas!'
    }
  };

  const t = translations[lang] || translations.EN;

  const menuItems = [
    { name: t.overview, href: '/dashboard', icon: LayoutDashboard },
    { name: t.resume, href: '/resume', icon: FileText },
    { name: t.interview, href: '/interview', icon: Bot },
    { name: t.coding, href: '/coding', icon: Code },
    { name: t.aptitude, href: '/aptitude', icon: Brain },
    { name: t.dsLab, href: '/data-science', icon: Terminal },
    { name: t.roadmaps, href: '/roadmap', icon: Milestone },
    { name: t.tracker, href: '/tracker', icon: Briefcase },
    { name: t.scheduler, href: '/scheduler', icon: Calendar },
    { name: t.companies, href: '/companies', icon: Building2 },
    { name: t.forum, href: '/forum', icon: MessageSquare },
    { name: t.certificates, href: '/certificates', icon: Trophy },
    { name: t.portfolio, href: '/portfolio', icon: Sparkles },
    { name: t.notes, href: '/notes', icon: BookOpen },
    ...(user?.role === 'admin' ? [{ name: t.admin, href: '/admin', icon: ShieldCheck }] : [])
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
        <div className="font-semibold text-slate-200">{t.dailyTip}</div>
        <p className="leading-relaxed">
          {t.tipDesc}
        </p>
      </div>
    </aside>
  );
}
