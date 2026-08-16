'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { 
  Mail, 
  Lock, 
  User, 
  Bot, 
  AlertCircle, 
  ArrowLeft, 
  CheckCircle2, 
  ShieldCheck, 
  Layers,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/services/api';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [isForgotMode, setIsForgotMode] = useState(false);

  // Forms states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState('');

  // OTP process states
  const [otpSentMessage, setOtpSentMessage] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [signupOtp, setSignupOtp] = useState('');
  const [signupOtpSent, setSignupOtpSent] = useState(false);
  const [sendingSignupOtp, setSendingSignupOtp] = useState(false);

  // Forgot password form inputs
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotPassword, setForgotPassword] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState('');

  const { login, signup, sendOtp, loginWithOtp, loginWithSocial, user } = useAuth();
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  // Social OAuth states
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [socialProvider, setSocialProvider] = useState<'Google' | 'GitHub' | 'LinkedIn' | null>(null);
  const [socialEmail, setSocialEmail] = useState('');
  const [socialName, setSocialName] = useState('');
  const [socialSubmitting, setSocialSubmitting] = useState(false);

  const handleSocialTrigger = (provider: 'Google' | 'GitHub' | 'LinkedIn') => {
    setSocialProvider(provider);
    setErrorMsg('');
    if (provider === 'Google') {
      setSocialName('Google Student');
      setSocialEmail('google_user@gmail.com');
    } else if (provider === 'GitHub') {
      setSocialName('GitHub Coder');
      setSocialEmail('github_coder@github.com');
    } else {
      setSocialName('LinkedIn Executive');
      setSocialEmail('linkedin_profile@linkedin.com');
    }
    setSocialModalOpen(true);
  };

  const handleSocialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialEmail || !socialName || !socialProvider) return;
    
    setSocialSubmitting(true);
    setErrorMsg('');
    try {
      await loginWithSocial(socialEmail, socialName, socialProvider);
      setSocialModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Social authentication failed');
    } finally {
      setSocialSubmitting(false);
    }
  };

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const onboarded = localStorage.getItem('interviewai_onboarded');
      if (onboarded === 'true') {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    }
  }, [user, router]);

  const handleTabChange = (tab: 'login' | 'signup') => {
    setActiveTab(tab);
    setErrorMsg('');
    setOtpSentMessage('');
    setForgotSuccess('');
    setEmail('');
    setPassword('');
    setFullName('');
    setOtp('');
    setSignupOtp('');
    setSignupOtpSent(false);
  };

  const handleSendOtp = async () => {
    if (!email) {
      setErrorMsg('Please enter your email address to receive OTP.');
      return;
    }
    setErrorMsg('');
    setSendingOtp(true);
    setOtpSentMessage('');
    
    try {
      const msg = await sendOtp(email);
      setOtpSentMessage(msg);
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to send OTP. Make sure your account exists.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSendSignupOtp = async () => {
    if (!email) {
      setErrorMsg('Please enter your email address to receive verification code.');
      return;
    }
    setErrorMsg('');
    setSendingSignupOtp(true);
    setOtpSentMessage('');
    
    try {
      const msg = await sendOtp(email, 'signup');
      setOtpSentMessage(msg);
      setSignupOtpSent(true);
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to send verification OTP.');
    } finally {
      setSendingSignupOtp(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    
    try {
      if (activeTab === 'login') {
        if (loginMethod === 'password') {
          if (!email || !password) {
            throw new Error('Email and password are required');
          }
          await login(email, password);
        } else {
          if (!email || !otp) {
            throw new Error('Email and OTP are required');
          }
          await loginWithOtp(email, otp);
        }
      } else {
        if (!email || !password || !fullName || !signupOtp) {
          throw new Error('All fields including email verification OTP are required');
        }
        await signup(email, password, fullName, signupOtp);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred during submission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setErrorMsg('Email address is required');
      return;
    }
    if (!forgotPassword.trim() || forgotPassword.trim().length < 6) {
      setErrorMsg('New password must be at least 6 characters');
      return;
    }

    setForgotSubmitting(true);
    setErrorMsg('');
    setForgotSuccess('');

    try {
      const response = await api.post('/auth/forgot-password', {
        email: forgotEmail.trim(),
        newPassword: forgotPassword.trim()
      });
      setForgotSuccess(response.data.message);
      setForgotEmail('');
      setForgotPassword('');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 font-sans">
      
      {/* Left side: Premium blue brand panel */}
      <div className="hidden md:flex md:w-[45%] bg-gradient-to-br from-blue-700 to-indigo-900 p-12 flex-col justify-between text-white relative overflow-hidden select-none">
        {/* Glow shapes */}
        <div className="absolute top-[-20%] left-[-20%] w-[350px] h-[350px] bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Logo branding */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 shadow-lg">
            <Layers className="h-5 w-5 text-white stroke-[2.5]" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-white">PrepZenith</span>
        </div>

        {/* Middle content panel */}
        <div className="space-y-10 my-auto relative z-10 max-w-sm">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
              Get placement-ready in weeks, not months.
            </h2>
            <p className="text-blue-100 text-sm leading-relaxed font-semibold">
              Join thousands of students who cracked their dream companies using PrepZenith's AI-driven system.
            </p>
          </div>

          {/* Steps lists */}
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-white/15 border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5">
                1
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-xs font-extrabold text-white uppercase tracking-wider block">Complete your profile</span>
                <span className="text-[11px] text-blue-200 leading-normal font-semibold">Tell us your skills, goals and background</span>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-white/15 border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5">
                2
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-xs font-extrabold text-white uppercase tracking-wider block">Get your AI roadmap</span>
                <span className="text-[11px] text-blue-200 leading-normal font-semibold">A personalized week-by-week plan just for you</span>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-white/15 border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5">
                3
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-xs font-extrabold text-white uppercase tracking-wider block">Track and improve</span>
                <span className="text-[11px] text-blue-200 leading-normal font-semibold">Resume, interviews, DSA — all in one place</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info label */}
        <div className="text-[10px] text-blue-200/60 uppercase tracking-widest font-extrabold relative z-10 text-left">
          Powered by Rishi Ojha Systems
        </div>
      </div>

      {/* Right side: Login forms */}
      <main className="w-full md:w-[55%] flex items-center justify-center px-6 py-12 relative overflow-hidden bg-slate-950">
        {/* Glow backdrops */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-slate-900/40 border border-slate-850 backdrop-blur-xl rounded-3xl p-8 shadow-2xl"
          >
            {isForgotMode ? (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 mb-2">
                    <Lock className="h-7 w-7" />
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-100">Reset Password</h2>
                  <p className="text-slate-400 text-sm">Enter your email to configure a new password.</p>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {forgotSuccess && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>{forgotSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                      <input
                        type="email"
                        placeholder="name@college.edu"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                        required
                        disabled={forgotSubmitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={forgotPassword}
                        onChange={(e) => setForgotPassword(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-slate-955 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                        required
                        minLength={6}
                        disabled={forgotSubmitting}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={forgotSubmitting}
                    className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm disabled:opacity-50 transition-all flex items-center justify-center cursor-pointer uppercase tracking-wider text-xs font-bold shadow-md shadow-blue-500/10"
                  >
                    {forgotSubmitting ? 'Resetting Password...' : 'Save New Password'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotMode(false);
                      setErrorMsg('');
                      setForgotSuccess('');
                    }}
                    className="w-full py-2.5 rounded-xl border border-slate-800 text-slate-400 text-xs font-bold transition-all hover:bg-slate-900/60 hover:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Sign In
                  </button>
                </form>
              </div>
            ) : (
              <>
                <div className="text-center space-y-2 mb-6">
                  <div className="inline-flex items-center justify-center mb-2">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg border border-slate-800/80">
                      <img src="/logo.jpg" alt="PrepZenith Logo" className="w-full h-full object-cover scale-110" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-100">
                    {activeTab === 'login' ? 'Welcome Back!' : 'Start Your Journey'}
                  </h2>
                  <p className="text-slate-400 text-xs font-medium">
                    {activeTab === 'login' 
                      ? 'Secure access to your recruitment classrooms.' 
                      : 'Create an account to unlock all placement tools.'
                    }
                  </p>
                </div>

                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800/80 mb-5">
                  <button
                    type="button"
                    onClick={() => handleTabChange('login')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      activeTab === 'login' ? 'bg-slate-900 text-blue-500 font-extrabold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange('signup')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      activeTab === 'signup' ? 'bg-slate-900 text-blue-500 font-extrabold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-3 p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-left">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {otpSentMessage && (
                  <div className="flex items-center gap-3 p-4 mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-left">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>{otpSentMessage}</span>
                  </div>
                )}



                <form onSubmit={onSubmit} className="space-y-4">
                  {activeTab === 'signup' && (
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                        <input
                          type="text"
                          placeholder="e.g. Rahul Sharma"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                      <input
                        type="email"
                        placeholder="name@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                        required
                      />
                    </div>
                  </div>

                  {activeTab === 'login' && (
                    <div className="flex justify-start gap-4 mb-2">
                      <button
                        type="button"
                        onClick={() => {
                          setLoginMethod('password');
                          setErrorMsg('');
                        }}
                        className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer pb-1 border-b-2 ${
                          loginMethod === 'password' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-550 hover:text-slate-400'
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        Use Password
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginMethod('otp');
                          setErrorMsg('');
                        }}
                        className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer pb-1 border-b-2 ${
                          loginMethod === 'otp' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-550 hover:text-slate-400'
                        }`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Use OTP Login
                      </button>
                    </div>
                  )}

                  {activeTab === 'login' && loginMethod === 'otp' ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Enter 6-Digit OTP"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm tracking-widest font-mono"
                          disabled={submitting}
                        />
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={sendingOtp || !email}
                          className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-350 cursor-pointer disabled:opacity-50"
                        >
                          {sendingOtp ? 'Sending...' : 'Get OTP'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                          <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                            required
                            minLength={6}
                          />
                        </div>
                      </div>

                      {activeTab === 'signup' && (
                        <div className="space-y-2 text-left">
                          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Email Verification Code</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Enter 6-Digit OTP"
                              value={signupOtp}
                              onChange={(e) => setSignupOtp(e.target.value)}
                              className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm tracking-widest font-mono"
                              required
                              disabled={submitting}
                            />
                            <button
                              type="button"
                              onClick={handleSendSignupOtp}
                              disabled={sendingSignupOtp || !email}
                              className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-350 cursor-pointer disabled:opacity-50"
                            >
                              {sendingSignupOtp ? 'Sending...' : (signupOtpSent ? 'Resend' : 'Send Code')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'login' && loginMethod === 'password' && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotMode(true);
                          setErrorMsg('');
                          setForgotSuccess('');
                        }}
                        className="text-xs font-medium text-blue-500 hover:text-blue-400 transition-colors cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-500 disabled:bg-blue-700/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all flex items-center justify-center cursor-pointer uppercase tracking-wider shadow-md shadow-blue-500/10"
                  >
                    {submitting ? 'Processing...' : (activeTab === 'login' ? 'Sign In' : 'Create Account')}
                  </button>
                </form>

                {/* About Developer Rishi Ojha */}
                <div className="mt-8 text-center text-xs text-slate-500 space-y-1.5 border-t border-slate-850 pt-4">
                  <div className="font-bold text-slate-400">Developed By: Rishi Ojha</div>
                  <p className="max-w-xs mx-auto leading-relaxed text-[10px] text-slate-550">
                    Full Stack Developer & AI Placement Architect. Designed to enable B.Tech & MCA placement preparation.
                  </p>
                  <div className="flex justify-center gap-4 text-[9px] font-extrabold text-blue-500/80">
                    <a href="https://github.com" target="_blank" className="hover:text-blue-455">GITHUB</a>
                    <span>•</span>
                    <a href="https://linkedin.com" target="_blank" className="hover:text-blue-455">LINKEDIN</a>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
