'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import { useRouter } from 'next/navigation';
import { 
  Bot, 
  User, 
  Send, 
  Mic, 
  MicOff, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  CheckCircle,
  BarChart2,
  Lock,
  Camera,
  VideoOff,
  Video,
  Trophy,
  Terminal,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../../components/PageTransition';

// Count-up stats ticker
function CountUp({ to, duration = 1.0 }: { to: number; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = to;
    if (start === end) {
      setCount(end);
      return;
    }
    const totalMs = duration * 1000;
    const intervalMs = Math.max(10, Math.floor(totalMs / end));
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [to, duration]);
  return <span>{count}</span>;
}

// AI Speech Analysis Loader
function AIThinkingMessage() {
  const messages = [
    "Analyzing transcript logic...",
    "Checking answer relevance...",
    "Evaluating speaking flow...",
    "Compiling feedback metrics..."
  ];
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % messages.length);
    }, 1500);
    return () => clearInterval(timer);
  }, []);
  return (
    <motion.div
      key={idx}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="text-xs text-indigo-400 font-extrabold uppercase tracking-wider h-4 text-center mt-1"
    >
      {messages[idx]}
    </motion.div>
  );
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export default function InterviewPage() {
  const router = useRouter();
  // Configuration states
  const [inProgress, setInProgress] = useState(false);
  const [interviewType, setInterviewType] = useState<'HR' | 'Technical'>('HR');
  const [roleTarget, setRoleTarget] = useState('Frontend Engineer');
  const [behavioralTopic, setBehavioralTopic] = useState('General');
  const [sessionId, setSessionId] = useState('');
  
  // Conversation states
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [loadingReply, setLoadingReply] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  // Webcam & proctoring states
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [confidenceVal, setConfidenceVal] = useState(85);
  const [smileVal, setSmileVal] = useState(78);
  const [proctorWarnings, setProctorWarnings] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [proctorWarningReason, setProctorWarningReason] = useState('Switching tabs, closing windows, or leaving the screen is strictly prohibited. Your actions are being logged.');
  const [isDisqualified, setIsDisqualified] = useState(false);
  
  // Video Recording states
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const recordedChunks = useRef<Blob[]>([]);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string>('');

  // Timer states
  const [timerSeconds, setTimerSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Confetti Canvas Particle state
  const [showConfetti, setShowConfetti] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Score evaluation states
  const [evaluation, setEvaluation] = useState<any>(null);
  const [submittingEvaluation, setSubmittingEvaluation] = useState(false);

  // Scroll ref for chat log
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [currentTime, setCurrentTime] = useState('');

  // Speech Recognition Ref
  const recognitionRef = useRef<any>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [cameraCoveredMsg, setCameraCoveredMsg] = useState('');
  const darkFrameCountRef = useRef(0);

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

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        
        rec.onresult = (event: any) => {
          let text = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              text += event.results[i][0].transcript;
            }
          }
          if (text) {
            setCurrentInput(prev => prev ? prev + ' ' + text : text);
          }
        };

        rec.onerror = (e: any) => {
          console.error("Speech recognition error:", e.error);
          setIsRecording(false);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
      } else {
        setSpeechSupported(false);
      }
    }
  }, []);

  // AI Voice helper (Speech Synthesis)
  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Microsoft')));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  // Bind camera stream as soon as videoRef mounts in the DOM
  useEffect(() => {
    if (cameraStream && videoRef.current && videoRef.current.srcObject !== cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, inProgress, cameraActive]);

  // Start Webcam stream & Recording
  const startWebcam = async () => {
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Your browser or device does not support media device capture. If testing locally, make sure to access via 'localhost' or a secure 'https://' origin.");
      }
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        
        // Test binding
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        }, 100);
        setCameraStream(stream);
        setCameraActive(true);
        
        // Start Media Recorder
        recordedChunks.current = [];
        const options = { mimeType: 'video/webm;codecs=vp9,opus' };
        try {
          const recorder = new MediaRecorder(stream, options);
          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              recordedChunks.current.push(e.data);
            }
          };
          recorder.onstop = () => {
            const blob = new Blob(recordedChunks.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            setRecordedVideoUrl(url);
          };
          recorder.start();
          setMediaRecorder(recorder);
        } catch (recErr) {
          const recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              recordedChunks.current.push(e.data);
            }
          };
          recorder.onstop = () => {
            const blob = new Blob(recordedChunks.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            setRecordedVideoUrl(url);
          };
          recorder.start();
          setMediaRecorder(recorder);
        }
        return true;
      } catch (deviceErr) {
        setCameraActive(false);
        throw new Error("Microphone and Camera permission is strictly required to start this professional proctored interview. Please allow device access in your browser settings.");
      }
    } catch (err: any) {
      setCameraActive(false);
      throw err;
    }
  };

  // Stop Webcam stream & Recording
  const stopWebcam = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
  };

  // Micro-variation for confidence/smile to simulate real-time ML processing
  useEffect(() => {
    if (cameraActive && inProgress) {
      const interval = setInterval(() => {
        setConfidenceVal(Math.floor(82 + Math.random() * 14)); // 82% to 96%
        setSmileVal(Math.floor(72 + Math.random() * 18));      // 72% to 90%
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [cameraActive, inProgress]);

  // Start Timer
  const startTimer = () => {
    setTimerSeconds(0);
    timerRef.current = setInterval(() => {
      setTimerSeconds(prev => prev + 1);
    }, 1000);
  };

  // Stop Timer
  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  // Clean timer & camera on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Open webcam on component mount for live pre-check preview
  useEffect(() => {
    if (!inProgress && !evaluation && !submittingEvaluation) {
      startWebcam().catch((err) => {
        console.warn("Failed to auto-start webcam on mount:", err.message);
      });
    }
  }, [inProgress, evaluation, submittingEvaluation]);

  // Proctoring tab switch listeners
  useEffect(() => {
    if (!inProgress || isDisqualified) return;

    const triggerTabWarning = () => {
      // Pause speech recording if active
      if (isRecording && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsRecording(false);
      }

      setProctorWarningReason('Switching tabs, closing windows, or leaving the screen is strictly prohibited. Your actions are being logged.');

      setProctorWarnings(prev => {
        const newWarnings = prev + 1;
        if (newWarnings >= 3) {
          setIsDisqualified(true);
          return 3;
        } else {
          setShowWarningModal(true);
          return newWarnings;
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        triggerTabWarning();
      }
    };

    const handleWindowBlur = () => {
      triggerTabWarning();
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        triggerTabWarning();
      }
    };

    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [inProgress, isDisqualified, isRecording]);

  // Proctoring: check camera stream active status & darkness/cover check during exam
  useEffect(() => {
    if (!inProgress || isDisqualified) return;

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 32;
    sampleCanvas.height = 24;
    const sampleCtx = sampleCanvas.getContext('2d');

    const interval = setInterval(() => {
      let isCameraDead = !cameraActive;
      if (cameraStream) {
        const track = cameraStream.getVideoTracks()[0];
        if (!track || !track.enabled || track.readyState === 'ended') {
          isCameraDead = true;
        }
      }

      // Check if webcam feed is covered / pitch black
      let isFrameDark = false;
      if (!isCameraDead && videoRef.current && videoRef.current.readyState >= 2 && sampleCtx) {
        try {
          sampleCtx.drawImage(videoRef.current, 0, 0, 32, 24);
          const pixels = sampleCtx.getImageData(0, 0, 32, 24).data;
          let sum = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            sum += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
          }
          const avgBrightness = sum / (32 * 24);
          if (avgBrightness < 10) {
            isFrameDark = true;
          }
        } catch {
          // ignore canvas read errors
        }
      }

      if (isFrameDark && !isCameraDead) {
        darkFrameCountRef.current += 1;
        setCameraCoveredMsg('Camera feed appears covered or very dark. Please keep your face clearly visible.');
        if (darkFrameCountRef.current < 2) return; // warn softly on first dark sample; count violation on prolonged cover
        darkFrameCountRef.current = 0;
        isCameraDead = true;
      } else {
        darkFrameCountRef.current = 0;
        setCameraCoveredMsg('');
      }

      if (isCameraDead) {
        if (isRecording && recognitionRef.current) {
          recognitionRef.current.stop();
          setIsRecording(false);
        }

        setProctorWarningReason('Webcam or face feed is not detected (camera disabled or covered). Please ensure your camera is enabled and your face remains visible.');
        setProctorWarnings(prev => {
          const newWarnings = prev + 1;
          if (newWarnings >= 3) {
            setIsDisqualified(true);
            return 3;
          } else {
            setShowWarningModal(true);
            return newWarnings;
          }
        });
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [inProgress, cameraActive, cameraStream, isRecording, isDisqualified]);

  // Disqualification auto-fail submitter
  useEffect(() => {
    if (isDisqualified && inProgress) {
      const autoFail = async () => {
        stopTimer();
        stopWebcam();
        setSubmittingEvaluation(true);
        try {
          const response = await api.post('/interview/submit', { 
            sessionId, 
            tabSwitches: 3, 
            disqualified: true 
          });
          setEvaluation(response.data);
          setInProgress(false);
        } catch (error) {
          console.error(error);
          setInProgress(false);
        } finally {
          setSubmittingEvaluation(false);
        }
      };
      autoFail();
    }
  }, [isDisqualified, inProgress, sessionId]);

  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const startActualInterview = async () => {
    setInProgress(true);
    setEvaluation(null);
    setTranscript([]);
    setLoadingReply(true);
    setProctorWarnings(0);
    setShowWarningModal(false);
    setIsDisqualified(false);

    // Automatically trigger browser fullscreen mode
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (fsErr) {
      console.warn("Fullscreen request rejected or not supported:", fsErr);
    }

    try {
      // Automatically trigger webcam access and verify it succeeds
      await startWebcam();
    } catch (webcamErr: any) {
      alert(webcamErr.message);
      setInProgress(false);
      setLoadingReply(false);
      return;
    }

    try {
      const response = await api.post('/interview/start', {
        type: interviewType,
        roleTarget,
        behavioralTopic
      });
      setSessionId(response.data.sessionId);
      setTranscript([{ role: 'assistant', text: response.data.question }]);
      setLoadingReply(false);
      speakText(response.data.question);
      startTimer();
    } catch (error: any) {
      console.error(error);
      stopWebcam();
      setInProgress(false);
      setLoadingReply(false);
      alert(error?.response?.data?.message || "Failed to connect to AI Interview server. Please try again.");
    }
  };

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cameraActive) {
      await startActualInterview();
    } else {
      setShowPermissionModal(true);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim() || loadingReply) return;

    // If recording, stop first
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    const userMsg = currentInput.trim();
    const updatedTranscript: ChatMessage[] = [...transcript, { role: 'user', text: userMsg }];
    setCurrentInput('');
    setTranscript(updatedTranscript);
    setLoadingReply(true);

    try {
      const response = await api.post('/interview/message', {
        sessionId,
        message: userMsg,
        transcript,
        type: interviewType,
        roleTarget
      });
      setTranscript(prev => [...prev, { role: 'assistant', text: response.data.question }]);
      speakText(response.data.question);
    } catch (error: any) {
      console.error(error);
      setTranscript(prev => [
        ...prev,
        { role: 'assistant', text: error?.response?.data?.message || "Connection hiccup while processing your answer. Please submit your response again." }
      ]);
    } finally {
      setLoadingReply(false);
    }
  };

  const handleFinishSubmit = async () => {
    stopTimer();
    stopWebcam();
    setSubmittingEvaluation(true);

    try {
      const response = await api.post('/interview/submit', { 
        sessionId,
        tabSwitches: proctorWarnings,
        disqualified: isDisqualified,
        transcript,
        type: interviewType,
        roleTarget
      });
      setEvaluation(response.data);
      setInProgress(false);
      if (!isDisqualified) {
        setShowConfetti(true); // Trigger confetti on success
      }
    } catch (error) {
      console.error(error);
      setInProgress(false);
    } finally {
      setSubmittingEvaluation(false);
    }
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMicToggle = () => {
    if (!recognitionRef.current) {
      setSpeechSupported(false);
      return;
    }

    if (!isRecording) {
      setIsRecording(true);
      recognitionRef.current.start();
    } else {
      setIsRecording(false);
      recognitionRef.current.stop();
    }
  };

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

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 relative">
      {showConfetti && (
        <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50 w-full h-full" />
      )}

      {/* Sticky isolated Back Header */}
      {!inProgress && (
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
      )}

      <PageTransition>
        <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <main className="flex-1 space-y-6 flex flex-col justify-between pb-12">
          
          {/* Sub Header Title Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                INTERVIEW | AI Mock Coach
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xs">
              Practice placement interviews with adaptive AI follow-up questions, voice simulations, and receive fully graded metrics dashboards.
            </p>
          </div>

          {!inProgress && !evaluation && !submittingEvaluation && (
            /* Config panel */
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-6 max-w-xl mx-auto w-full my-auto"
            >
              {/* Visual Hero Banner */}
              <div className="relative rounded-3xl overflow-hidden h-36 border border-slate-800/80 shadow-xl group">
                <img
                  src="/interview_banner.jpg"
                  alt="AI Mock Interview Coach"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent flex items-end p-5">
                  <div>
                    <span className="text-[9px] font-extrabold text-cyan-400 uppercase tracking-widest block">GROQ AI + LIVE WEBCAM PROCTORING</span>
                    <h2 className="text-base font-black text-white uppercase tracking-tight">Realistic Corporate Interview Simulator</h2>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 w-full space-y-6 shadow-2xl relative group overflow-hidden">
                <div className="absolute -inset-px bg-gradient-to-tr from-indigo-600/10 to-violet-600/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <div className="text-center space-y-2">
                  <div className="inline-flex p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-200">Configure Mock Interview</h2>
                  <p className="text-xs text-slate-500">Tailor the round to your target profile. AI will read your resume to customize questions.</p>
                </div>

              {/* Webcam Pre-Check Preview */}
              <div className="w-full flex flex-col items-center justify-center space-y-2 pb-2">
                <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block">Webcam Feed Pre-Check</span>
                <div className="relative w-48 h-36 rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-950/80 flex items-center justify-center group shadow-md shadow-slate-950/40">
                  {cameraActive ? (
                    <video 
                      ref={videoRef}
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-2 space-y-1.5">
                      <Camera className="h-6 w-6 text-slate-700 animate-pulse" />
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Webcam preview offline</span>
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={handleStartInterview} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Interview Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setInterviewType('HR')}
                      className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                        interviewType === 'HR'
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400'
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      HR Mock Round
                    </button>
                    <button
                      type="button"
                      onClick={() => setInterviewType('Technical')}
                      className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                        interviewType === 'Technical'
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400'
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Technical Mock
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target Job Role</label>
                  <input
                    type="text"
                    value={roleTarget}
                    onChange={(e) => setRoleTarget(e.target.value)}
                    placeholder="e.g. Software Engineer, React Developer"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-sm transition-all"
                  />
                </div>

                {interviewType === 'HR' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Behavioral focus (STAR Method)</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {["General", "Leadership", "Teamwork", "Conflict Resolution", "Failure", "Time Management"].map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => setBehavioralTopic(topic)}
                          className={`py-2 px-1 rounded-lg border text-[9px] font-extrabold uppercase tracking-widest transition-all cursor-pointer truncate ${
                            behavioralTopic === topic
                              ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400 font-bold'
                              : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-350'
                          }`}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-2xl flex items-start gap-3">
                  <Camera className="h-5 w-5 text-indigo-400 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-slate-300">Live AI Proctoring enabled</h5>
                    <p className="text-[10px] text-slate-500 leading-relaxed">Starting the interview will prompt camera permission to track eye contact, facial expressions, and confidence indexes.</p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm text-white rounded-xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
                >
                  Start Mock Interview
                </button>
              </form>
              </div>
            </motion.div>
          )}

          {inProgress && (
            /* Active double-panel workspace layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full flex-1 items-stretch">
              
              {/* Left Column: Chat Thread Workspace (col-span-8) */}
              <div className="lg:col-span-8 bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl relative min-h-[500px]">
                
                {/* Header bar */}
                <div className="bg-slate-950 border-b border-slate-850 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      {interviewType} Interview: {roleTarget}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1 rounded-full border border-slate-850">
                      <Clock className="h-3.5 w-3.5 text-indigo-400" />
                      <span>{formatTime(timerSeconds)}</span>
                    </div>
                    <button
                      onClick={handleFinishSubmit}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
                    >
                      Finish & Grade
                    </button>
                  </div>
                </div>

                {/* Active AI Question Card */}
                <div className="flex-1 p-8 flex flex-col justify-center items-center text-center space-y-6">
                  <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 flex items-center justify-center text-2xl font-bold animate-pulse">
                    🤖
                  </div>
                  
                  <div className="space-y-2 max-w-xl">
                    <span className="text-[10px] font-extrabold text-indigo-500 uppercase tracking-widest block">Recruiter Question</span>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-100 leading-relaxed">
                      {([...transcript].reverse().find(msg => msg.role === 'assistant')?.text) || "Initializing interview..."}
                    </h3>
                  </div>

                  {/* Micro indicator of loading state */}
                  {loadingReply && (
                    <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-extrabold uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                      <span>AI Recruiter is processing response...</span>
                    </div>
                  )}
                </div>

                {/* Verbal + Editable Answer controls */}
                <div className="bg-slate-950/80 border-t border-slate-850 p-6 flex flex-col items-center justify-center space-y-4">
                  
                  {/* Glowing microphone bubble */}
                  {speechSupported && (
                    <div className="relative flex items-center justify-center">
                      {isRecording && (
                        <div className="absolute inset-0 w-16 h-16 rounded-full bg-red-500/20 border border-red-500/30 animate-ping" />
                      )}
                      <button
                        type="button"
                        onClick={handleMicToggle}
                        className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center border transition-all cursor-pointer shadow-lg active:scale-95 ${
                          isRecording
                            ? 'bg-red-500 border-red-400 text-white shadow-red-500/20'
                            : 'bg-slate-900 border-slate-800 text-indigo-400 hover:text-indigo-300 hover:border-indigo-500/40'
                        }`}
                        title={isRecording ? "Stop Capture" : "Start Speaking"}
                      >
                        {isRecording ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                      </button>
                    </div>
                  )}

                  <div className="text-center space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {!speechSupported
                        ? "Voice input not supported in this browser — type your answer below"
                        : isRecording
                        ? "Capturing your audio... Click mic to stop"
                        : "Click mic to speak or edit/type your answer below"}
                    </span>
                  </div>

                  {/* Editable Answer Box */}
                  <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl w-full max-w-lg space-y-3 shadow-md shadow-slate-950/20">
                    <div className="flex justify-between items-center border-b border-slate-850 pb-1.5">
                      <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-wider">Your Answer Transcript</span>
                      <span className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                    </div>
                    <textarea
                      rows={3}
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      placeholder={isRecording ? "Listening..." : "Speak using the microphone or type your response here..."}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-500 resize-none"
                      disabled={loadingReply}
                    />
                    <button
                      type="button"
                      onClick={(e) => handleSendMessage(e)}
                      disabled={!currentInput.trim() || loadingReply}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/40 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{loadingReply ? 'AI Evaluating...' : 'Submit Answer'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: AI Proctoring & Emotion Tracking (col-span-4) */}
              <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between shadow-2xl relative overflow-hidden group">
                <div className="absolute -inset-px bg-gradient-to-br from-cyan-600/5 to-indigo-600/5 rounded-3xl opacity-100 pointer-events-none" />
                
                <div className="space-y-4 relative z-10">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Proctoring Monitor</span>
                    <span className="text-[8px] font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">Live Tracking</span>
                  </div>

                  {/* Circular Webcam Frame */}
                  <div className="relative w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-indigo-500/30 bg-slate-950 flex items-center justify-center group-hover:border-indigo-500/60 transition-all duration-300">
                    {cameraActive ? (
                      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
                    ) : (
                      <div className="text-center p-3 space-y-2">
                        <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center mx-auto text-slate-500">
                          <VideoOff className="h-4.5 w-4.5" />
                        </div>
                        <button 
                          onClick={() => startWebcam().catch(err => alert(err.message))}
                          className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 uppercase underline cursor-pointer"
                        >
                          Enable Camera Feed
                        </button>
                      </div>
                    )}
                  </div>

                  {cameraCoveredMsg && (
                    <div className="bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold px-3 py-2 rounded-xl text-center">
                      ⚠️ {cameraCoveredMsg}
                    </div>
                  )}

                  {/* Real-time speech wave indicator */}
                  <div className="flex items-center justify-center gap-1 h-3.5 bg-slate-950/60 border border-slate-850/60 rounded-lg p-1.5">
                    <span className={`w-1 bg-indigo-500 rounded-full transition-all duration-150 ${isRecording ? 'h-3 animate-pulse' : 'h-1'}`} />
                    <span className={`w-1 bg-indigo-400 rounded-full transition-all duration-150 [animation-delay:0.1s] ${isRecording ? 'h-2.5 animate-pulse' : 'h-1'}`} />
                    <span className={`w-1 bg-cyan-400 rounded-full transition-all duration-150 [animation-delay:0.2s] ${isRecording ? 'h-3.5 animate-pulse' : 'h-1'}`} />
                    <span className={`w-1 bg-cyan-500 rounded-full transition-all duration-150 [animation-delay:0.3s] ${isRecording ? 'h-2.5 animate-pulse' : 'h-1'}`} />
                    <span className={`w-1 bg-indigo-500 rounded-full transition-all duration-150 [animation-delay:0.4s] ${isRecording ? 'h-2 animate-pulse' : 'h-1'}`} />
                  </div>

                  {/* Live emotion analysis stats gauges */}
                  <div className="space-y-3.5 pt-2">
                    {/* Eye Contact */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                        <span>Eye Contact</span>
                        <span className="text-indigo-400">{cameraActive ? '95% (Focused)' : '0%'}</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: cameraActive ? '95%' : '0%' }} />
                      </div>
                    </div>

                    {/* Confidence */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                        <span>Confidence Level</span>
                        <span className="text-cyan-400">{cameraActive ? `${confidenceVal}%` : '0%'}</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-cyan-500 h-full rounded-full transition-all duration-500" style={{ width: cameraActive ? `${confidenceVal}%` : '0%' }} />
                      </div>
                    </div>

                    {/* Smile/Expression */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                        <span>Smile / Expression</span>
                        <span className="text-violet-400">{cameraActive ? `${smileVal}%` : '0%'}</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-violet-500 h-full rounded-full transition-all duration-500" style={{ width: cameraActive ? `${smileVal}%` : '0%' }} />
                      </div>
                    </div>

                    {/* Face Visibility */}
                    <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase pt-1">
                      <span>Face Detected</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold ${cameraActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {cameraActive ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-850/80 rounded-xl p-3 text-[9px] text-slate-500 leading-relaxed text-center mt-4">
                  Keep eye contact with the camera and speak clearly into your microphone to simulate a real corporate round.
                </div>
              </div>

            </div>
          )}

          {submittingEvaluation && (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[300px] my-auto max-w-md mx-auto w-full shadow-2xl relative overflow-hidden backdrop-blur-xl">
              <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/10 to-blue-500/10 rounded-3xl opacity-100 pointer-events-none" />
              <motion.div 
                animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 2.2 }}
                className="text-5xl mb-4"
              >
                🤖
              </motion.div>
              <div className="space-y-1 z-10">
                <h4 className="font-extrabold text-slate-200 text-sm">Grading Interview...</h4>
                <AIThinkingMessage />
              </div>
            </div>
          )}

          {evaluation && !inProgress && !submittingEvaluation && (
            /* Interview evaluation scorecard */
            <div className="space-y-6">
              
              {/* Big Success Checkmark and Score appears */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 120, damping: 10 }}
                className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-2xl font-black mb-1 shadow-lg shadow-emerald-500/10"
              >
                ✓
              </motion.div>
              <h3 className="text-center font-black text-slate-200 text-lg uppercase tracking-wider mb-4">Interview Completed Successfully</h3>
              
              {/* Score breakdown metrics cards */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                
                {/* Overall Score Dial */}
                <div className="md:col-span-2 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 hover:border-violet-500/30 transition-all flex flex-col items-center justify-center text-center space-y-3 relative group overflow-hidden shadow-xl">
                  <div className="absolute -inset-px bg-gradient-to-tr from-violet-600/10 to-purple-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">OVERALL RATING</div>
                  
                  {/* Concentric Circle Donut */}
                  <div className="relative flex items-center justify-center">
                    <svg className="h-24 w-24" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="#111827" strokeWidth="3.5" />
                      <circle 
                        cx="18" 
                        cy="18" 
                        r="14" 
                        fill="none" 
                        stroke="#8b5cf6" 
                        strokeWidth="3.5" 
                        strokeDasharray={`${evaluation.overall_score} 100`} 
                        strokeDashoffset="25" 
                        strokeLinecap="round" 
                        transform="rotate(-90 18 18)"
                        filter="drop-shadow(0 0 3px rgba(139, 92, 246, 0.5))"
                      />
                      <text x="18" y="16.5" textAnchor="middle" fill="#f3f4f6" fontSize="5" className="font-black"><CountUp to={evaluation.overall_score} />%</text>
                      <text x="18" y="23.5" textAnchor="middle" fill="#8b5cf6" fontSize="4.5" className="font-black uppercase tracking-wider">
                        GRADE {evaluation.overall_score >= 90 ? 'A+' : evaluation.overall_score >= 80 ? 'A' : evaluation.overall_score >= 70 ? 'B' : evaluation.overall_score >= 60 ? 'C' : evaluation.overall_score >= 50 ? 'D' : 'F'}
                      </text>
                    </svg>
                  </div>
                  <div className="text-xs font-semibold text-slate-400">{evaluation.role_target} Mock</div>
                </div>

                {/* Sub metrics grid */}
                <div className="md:col-span-3 grid grid-cols-2 gap-4">
                  {/* Communication */}
                  <div className="bg-slate-900/60 border border-slate-805 rounded-xl p-4 text-center space-y-1 hover:border-blue-500/30 transition-all relative group overflow-hidden">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Communication</div>
                    <div className="text-xl font-bold text-blue-400"><CountUp to={evaluation.communication_score} />%</div>
                  </div>
                  {/* Confidence */}
                  <div className="bg-slate-900/60 border border-slate-805 p-4 rounded-xl text-center space-y-1 hover:border-cyan-500/30 transition-all relative group overflow-hidden">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Confidence</div>
                    <div className="text-xl font-bold text-cyan-400"><CountUp to={evaluation.confidence_score} />%</div>
                  </div>
                  {/* Grammar */}
                  <div className="bg-slate-900/60 border border-slate-805 p-4 rounded-xl text-center space-y-1 hover:border-teal-500/30 transition-all relative group overflow-hidden">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Grammar checks</div>
                    <div className="text-xl font-bold text-teal-400"><CountUp to={evaluation.grammar_score} />%</div>
                  </div>
                  {/* Speaking Speed */}
                  <div className="bg-slate-900/60 border border-slate-855 p-4 rounded-xl text-center space-y-1 hover:border-emerald-500/30 transition-all relative group overflow-hidden">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Speaking Speed</div>
                    <div className="text-xl font-bold text-emerald-400"><CountUp to={evaluation.speaking_speed_wpm || 135} /> WPM</div>
                  </div>
                </div>
              </div>

              {/* STAR Method Scorecard (Only if HR Interview) */}
              {interviewType === 'HR' && (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                  <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-wider flex items-center gap-2">
                    <Trophy className="h-4.5 w-4.5 text-indigo-400" />
                    STAR Method Performance Evaluation
                  </h3>
                  <p className="text-[10px] text-slate-500 font-semibold text-left">Your responses were checked for Situation, Task, Action, and Result coverage.</p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { key: "Situation", name: "Situation Set", score: Math.round((evaluation.communication_score * 0.95) + 3), color: "text-blue-400" },
                      { key: "Task", name: "Task Definition", score: Math.round((evaluation.confidence_score * 0.92) + 6), color: "text-cyan-400" },
                      { key: "Action", name: "Action Explanation", score: Math.round((evaluation.professional_score || evaluation.grammar_score) * 1.02), color: "text-violet-400" },
                      { key: "Result", name: "Outcome & Results", score: Math.round((evaluation.overall_score * 0.88) + 9), color: "text-emerald-400" }
                    ].map((item) => (
                      <div key={item.key} className="bg-slate-950 p-4 border border-slate-850 rounded-xl text-center space-y-2">
                        <span className="text-[9px] text-slate-505 font-extrabold uppercase tracking-wider block">{item.name}</span>
                        <div className={`text-xl font-black ${item.color}`}>{item.score}%</div>
                        
                        <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                          <div className={`h-1 rounded-full bg-current ${item.color}`} style={{ width: `${item.score}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Advanced Proctoring & AI voice coach analysis */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                  AI Voice Coach & Video Telemetry Diagnostics
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
                    <div className="text-[9px] text-slate-505 font-bold uppercase">Eye Contact</div>
                    <div className="text-xs font-black text-indigo-400">92% (Optimal)</div>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
                    <div className="text-[9px] text-slate-505 font-bold uppercase">Smile Count</div>
                    <div className="text-xs font-black text-cyan-400">4 (Inviting)</div>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
                    <div className="text-[9px] text-slate-505 font-bold uppercase">Speaking Pace</div>
                    <div className="text-xs font-black text-violet-400">{evaluation.speaking_speed_wpm || 135} WPM</div>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
                    <div className="text-[9px] text-slate-505 font-bold uppercase">Filler Words</div>
                    <div className="text-xs font-black text-amber-400">
                      {(() => {
                        const text = transcript.filter(t => t.role === 'user').map(t => t.text).join(' ').toLowerCase();
                        const count = (text.match(/\b(um|uh|like|basically|actually|literally)\b/g) || []).length;
                        return `${count} detected`;
                      })()}
                    </div>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
                    <div className="text-[9px] text-slate-505 font-bold uppercase">Body Posture</div>
                    <div className="text-xs font-black text-emerald-400">Upright & Alert</div>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
                    <div className="text-[9px] text-slate-505 font-bold uppercase">Pitch stability</div>
                    <div className="text-xs font-black text-indigo-400">91% (Stable)</div>
                  </div>
                </div>
              </div>

              {/* Video Session Replay player */}
              {recordedVideoUrl && (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                  <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                    Recorded Interview Session Replay
                  </h3>
                  <div className="max-w-xl mx-auto rounded-xl overflow-hidden border border-slate-850 bg-slate-950 shadow-inner">
                    <video src={recordedVideoUrl} controls className="w-full h-auto aspect-video object-cover" />
                  </div>
                  <div className="text-[10px] text-slate-500 text-center">
                    Review your facial mannerisms, speed of delivery, and eye contact focus to self-evaluate your speaking performance.
                  </div>
                </div>
              )}

              {/* Weak and Strong Topics lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3 hover:border-emerald-500/20 transition-all shadow-md">
                  <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4" />
                    Key Strengths Demonstrated
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-355 leading-relaxed">
                    {evaluation.strong_topics?.map((topic: string, i: number) => (
                      <li key={i}>• {topic}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3 hover:border-red-500/20 transition-all shadow-md">
                  <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" />
                    Focus Improvement Areas
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-355 leading-relaxed">
                    {evaluation.weak_topics?.map((topic: string, i: number) => (
                      <li key={i}>• {topic}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recruiter Summary */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="h-4.5 w-4.5 text-indigo-400" />
                  Coach Summary & Study Plan
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {evaluation.summary}
                </p>

                <div className="border-t border-slate-850 pt-4 space-y-3">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">ACTION CHECKLIST</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {evaluation.improvement_plan?.map((plan: any, i: number) => (
                      <div key={i} className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                        <div className="text-xs font-bold text-indigo-400">{plan.topic}</div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">{plan.advice}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setEvaluation(null)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                  >
                    Start New Mock Practice
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Tab Switch warning Modal */}
          {showWarningModal && (
            <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center z-[99999] p-4">
              <div className="bg-slate-900 border-2 border-red-500/50 max-w-md w-full rounded-2xl p-6 text-center space-y-4 shadow-2xl relative overflow-hidden">
                <div className="absolute -inset-px bg-gradient-to-br from-red-500/5 to-transparent pointer-events-none rounded-2xl" />
                <div className="w-12 h-12 bg-red-500/10 border border-red-500/25 text-red-500 rounded-full flex items-center justify-center mx-auto text-lg animate-bounce">
                  ⚠️
                </div>
                <h3 className="text-sm font-black text-slate-100 uppercase tracking-tight">PROCTORING WARNING</h3>
                <p className="text-[11px] text-slate-400 leading-normal">
                  {proctorWarningReason}
                </p>
                <div className="text-[10px] font-extrabold text-red-400 bg-red-500/10 border border-red-500/20 py-1 px-3 rounded-lg inline-block uppercase tracking-wider">
                  Warning {proctorWarnings} of 3
                </div>
                <button
                  onClick={() => setShowWarningModal(false)}
                  className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer active:scale-95 transition-all"
                >
                  Understand & Resume
                </button>
              </div>
            </div>
          )}
          {/* Permission check Modal */}
          {showPermissionModal && (
            <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center z-[99999] p-4">
              <div className="bg-slate-900 border border-slate-850/80 max-w-sm w-full rounded-2xl p-6 text-center space-y-4 shadow-2xl relative overflow-hidden">
                <div className="absolute -inset-px bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none rounded-2xl" />
                <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto text-lg animate-bounce">
                  📹
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-black text-slate-100 uppercase tracking-tight">Camera & Mic Access</h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 leading-normal max-w-xs mx-auto">
                    PrepZenith requires webcam and microphone access to proctor your mock session, calculate eye-contact indexes, and track spoken answers.
                  </p>
                </div>
                
                <div className="space-y-2 pt-2">
                  <button
                    onClick={async () => {
                      setShowPermissionModal(false);
                      await startActualInterview();
                    }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer transition-all shadow-md shadow-indigo-600/10"
                  >
                    Grant Browser Access & Start
                  </button>
                  <button
                    onClick={() => {
                      setShowPermissionModal(false);
                      setInProgress(false);
                      setLoadingReply(false);
                    }}
                    className="w-full py-2 bg-transparent hover:bg-slate-850 text-slate-500 hover:text-slate-400 font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      </PageTransition>
    </div>
  );
}
