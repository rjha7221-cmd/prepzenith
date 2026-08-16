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

                {/* Social Logins Divider */}
                <div className="relative my-5 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-850"></div>
                  </div>
                  <span className="relative bg-slate-950 px-3 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    Or Continue With
                  </span>
                </div>

                {/* Social Login Buttons Row */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {/* Google */}
                  <button
                    type="button"
                    onClick={() => handleSocialTrigger('Google')}
                    className="flex justify-center items-center gap-1 px-1 py-2.5 bg-slate-955 border border-slate-800 hover:bg-slate-900 rounded-xl cursor-pointer transition-all hover:scale-102 hover:border-slate-700 text-[10px] sm:text-xs font-bold text-slate-300 whitespace-nowrap"
                  >
                    <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Google
                  </button>

                  {/* GitHub */}
                  <button
                    type="button"
                    onClick={() => handleSocialTrigger('GitHub')}
                    className="flex justify-center items-center gap-1 px-1 py-2.5 bg-slate-955 border border-slate-800 hover:bg-slate-900 rounded-xl cursor-pointer transition-all hover:scale-102 hover:border-slate-700 text-[10px] sm:text-xs font-bold text-slate-300 whitespace-nowrap"
                  >
                    <svg className="h-3.5 w-3.5 fill-slate-300 shrink-0" viewBox="0 0 24 24">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                    </svg>
                    GitHub
                  </button>

                  {/* LinkedIn */}
                  <button
                    type="button"
                    onClick={() => handleSocialTrigger('LinkedIn')}
                    className="flex justify-center items-center gap-1 px-1 py-2.5 bg-slate-955 border border-slate-800 hover:bg-slate-900 rounded-xl cursor-pointer transition-all hover:scale-102 hover:border-slate-700 text-[10px] sm:text-xs font-bold text-slate-300 whitespace-nowrap"
                  >
                    <svg className="h-3.5 w-3.5 fill-[#0a66c2] shrink-0" viewBox="0 0 24 24">
                      <path d="M22.23 0H1.77C.8 0 0 .77 0 1.72v20.56C0 23.23.8 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.2 0 22.23 0zM7.12 20.45H3.56V9h3.56v11.45zM5.34 7.43c-1.14 0-2.06-.92-2.06-2.06 0-1.14.92-2.06 2.06-2.06 1.14 0 2.06.92 2.06 2.06 0 1.14-.92 2.06-2.06 2.06zm15.11 13.02h-3.56v-5.6c0-1.34-.03-3.05-1.86-3.05-1.86 0-2.14 1.45-2.14 2.95v5.7h-3.56V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29z"/>
                    </svg>
                    LinkedIn
                  </button>
                </div>

                {/* About Developer Rishi Ojha */}
                <div className="mt-8 text-center text-xs text-slate-500 space-y-1.5 border-t border-slate-850 pt-4">
                  <div className="font-bold text-slate-400">Developed By: Rishi Ojha</div>
                  <p className="max-w-xs mx-auto leading-relaxed text-[10px] text-slate-550">
                    Full Stack Developer & AI Placement Architect. Designed to enable B.Tech & MCA placement preparation.
                  </p>
                  <div className="flex justify-center gap-4 text-[9px] font-extrabold text-blue-500/80">
                    <a href="https://github.com" target="_blank" className="hover:text-blue-450">GITHUB</a>
                    <span>•</span>
                    <a href="https://linkedin.com" target="_blank" className="hover:text-blue-455">LINKEDIN</a>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </main>

      {/* Social Authentication Modal */}
      <AnimatePresence>
        {socialModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 text-left relative"
            >
              <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                <div>
                  <span className="text-[9px] font-extrabold text-blue-500 uppercase tracking-widest block">OAUTH GATEWAY</span>
                  <h3 className="text-sm font-bold text-slate-200">Sign in with {socialProvider}</h3>
                </div>
                <button 
                  onClick={() => setSocialModalOpen(false)}
                  className="text-slate-500 hover:text-slate-300 p-1.5 hover:bg-slate-850 rounded-lg cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-normal">
                You are logging in via the secure mock {socialProvider} gateway. Customize the profile details to write to the placement database:
              </p>

              <form onSubmit={handleSocialSubmit} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Full Name</label>
                  <input
                    type="text"
                    value={socialName}
                    onChange={(e) => setSocialName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm font-medium"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Email Address</label>
                  <input
                    type="email"
                    value={socialEmail}
                    onChange={(e) => setSocialEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm font-medium"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={socialSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer text-center block mt-2"
                >
                  {socialSubmitting ? 'Authenticating Session...' : `Authorize & Sign In`}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
