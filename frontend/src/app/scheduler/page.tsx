'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  User, 
  Star, 
  CheckCircle, 
  Briefcase, 
  MessageSquare,
  ShieldAlert,
  Search,
  BookOpen
} from 'lucide-react';
import PageTransition from '../../components/PageTransition';

interface Mentor {
  id: string;
  name: string;
  role: string;
  company: string;
  experience: string;
  rating: number;
  avatar: string;
  category: 'sde' | 'pm' | 'qa' | 'hr';
  slots: string[];
}

const MENTORS: Mentor[] = [
  {
    id: 'm1',
    name: 'Rishi Ojha',
    role: 'Senior Software Engineer',
    company: 'Google',
    experience: '6 Years exp',
    rating: 4.9,
    avatar: '👨‍💻',
    category: 'sde',
    slots: ['10:00 AM - 10:30 AM', '11:00 AM - 11:30 AM', '03:00 PM - 03:30 PM']
  },
  {
    id: 'm2',
    name: 'Priya Sharma',
    role: 'Principal Product Manager',
    company: 'Microsoft',
    experience: '8 Years exp',
    rating: 4.8,
    avatar: '👩‍💼',
    category: 'pm',
    slots: ['09:00 AM - 09:30 AM', '02:00 PM - 02:30 PM', '04:30 PM - 05:00 PM']
  },
  {
    id: 'm3',
    name: 'Arman Khan',
    role: 'Technical Lead',
    company: 'Amazon',
    experience: '5 Years exp',
    rating: 4.75,
    avatar: '👨‍💻',
    category: 'sde',
    slots: ['11:30 AM - 12:00 PM', '01:00 PM - 01:30 PM', '06:00 PM - 06:30 PM']
  },
  {
    id: 'm4',
    name: 'Sarah Jenkins',
    role: 'HR Talent Acquisition Lead',
    company: 'Meta',
    experience: '7 Years exp',
    rating: 4.9,
    avatar: '👩‍💻',
    category: 'hr',
    slots: ['10:30 AM - 11:00 AM', '03:30 PM - 04:00 PM', '05:30 PM - 06:00 PM']
  }
];

export default function SchedulerPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'sde' | 'pm' | 'hr'>('all');
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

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

  const filteredMentors = selectedCategory === 'all' 
    ? MENTORS 
    : MENTORS.filter(m => m.category === selectedCategory);

  const handleConfirmBooking = () => {
    if (!selectedMentor || !selectedSlot) return;
    setBookingConfirmed(true);
    setTimeout(() => {
      setBookingConfirmed(false);
      setSelectedMentor(null);
      setSelectedSlot(null);
    }, 3550);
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
        <PageTransition>
          <main className="flex-1 space-y-6 flex flex-col justify-between pb-12">
            
            {/* Sub Header Title Panel */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                  MENTOR SCHEDULER | Video 1-on-1
                </h1>
                <p className="text-[10px] sm:text-xs font-bold text-slate-505 flex items-center gap-1.5 uppercase">
                  <Clock className="h-3.5 w-3.5" />
                  {currentTime || 'LOADING DATE & TIME...'}
                </p>
              </div>
              <p className="text-slate-400 text-xs sm:text-sm max-w-xs">
                Schedule personal mock reviews, system architecture deepdives, and general placement strategy check-ins.
              </p>
            </div>

            {/* Category selection tabs */}
            <div className="grid grid-cols-4 gap-3">
              {(['all', 'sde', 'pm', 'hr'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer uppercase tracking-wider ${
                    selectedCategory === cat
                      ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat === 'all' ? 'All Roles' : cat === 'sde' ? 'Coding Tech' : cat === 'pm' ? 'Product Mgt' : 'HR/Behavioral'}
                </button>
              ))}
            </div>

            {/* Mentors Grid List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              {filteredMentors.map((m) => (
                <div key={m.id} className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between space-y-4 hover:border-indigo-500/30 transition-all shadow-lg group relative overflow-hidden">
                  <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none rounded-2xl" />
                  <div className="flex gap-4 items-start relative z-10">
                    <span className="text-4xl p-3 bg-slate-950 rounded-2xl border border-slate-850 shrink-0">
                      {m.avatar}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-extrabold text-slate-200">{m.name}</h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                        <Briefcase className="h-3.5 w-3.5 text-indigo-400" />
                        <span>{m.role} at <strong className="text-slate-300 font-bold">{m.company}</strong></span>
                      </div>
                      <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        <span>{m.experience}</span>
                        <span className="flex items-center gap-1 text-yellow-500">
                          <Star className="h-3 w-3 fill-yellow-500" /> {m.rating}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 relative z-10">
                    <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">Available Slots Today</span>
                    <div className="flex flex-wrap gap-1.5">
                      {m.slots.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => {
                            setSelectedMentor(m);
                            setSelectedSlot(slot);
                          }}
                          className="px-2.5 py-1.5 bg-slate-955 border border-slate-850 hover:border-indigo-500/50 hover:bg-slate-900 rounded-lg text-[9px] font-bold text-slate-400 transition-all cursor-pointer"
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Booking Modal Confirmation */}
            {selectedMentor && selectedSlot && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-slate-800 max-w-sm w-full rounded-3xl p-6 text-center space-y-5 shadow-2xl animate-fade-in relative overflow-hidden">
                  <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none rounded-3xl" />
                  
                  {bookingConfirmed ? (
                    <div className="space-y-4 py-6 relative z-10">
                      <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-lg animate-bounce">
                        ✓
                      </div>
                      <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider">Booking Complete!</h3>
                      <p className="text-[10px] text-slate-400 leading-relaxed px-4">
                        Video meeting link has been configured and dispatched to your registered placement coach email.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 relative z-10">
                      <div className="inline-flex p-3 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-2xl">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-widest">Confirm Slot Booking</h3>
                      
                      <div className="bg-slate-955 p-3.5 rounded-xl border border-slate-850 space-y-1.5 text-left text-xs">
                        <div><strong className="text-slate-400">Mentor:</strong> {selectedMentor.name} ({selectedMentor.company})</div>
                        <div><strong className="text-slate-400">Timing:</strong> {selectedSlot}</div>
                        <div><strong className="text-slate-400">Status:</strong> Free Placement session</div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => {
                            setSelectedMentor(null);
                            setSelectedSlot(null);
                          }}
                          className="flex-1 py-2 bg-slate-955 border border-slate-850 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-400 transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleConfirmBooking}
                          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-550 rounded-xl text-xs font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Empty footer banner */}
            <div className="bg-slate-955 p-4 border border-slate-850 rounded-xl space-y-1.5 text-[10px] text-slate-500 leading-relaxed mt-12">
              <div className="font-semibold text-slate-350 flex items-center gap-1.5 uppercase">
                <ShieldAlert className="h-3.5 w-3.5 text-indigo-400" />
                Scheduler policies:
              </div>
              <div>• Booking slots are subject to mentor approval guidelines.</div>
              <div>• Cancellation requests must be filed at least 2 hours before schedule.</div>
            </div>

          </main>
        </PageTransition>
      </div>
    </div>
  );
}
