'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Clock, 
  GraduationCap, 
  Layers, 
  Zap, 
  Plus, 
  X, 
  Check, 
  Laptop, 
  Users, 
  Rocket, 
  Star 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1 State: Goals
  const [roleInput, setRoleInput] = useState('');
  const [targetRoles, setTargetRoles] = useState<string[]>(['Data Scientist']);
  const [targetCompanyType, setTargetCompanyType] = useState<string>('Product-Based');

  // Step 2 State: Education
  const [currentYear, setCurrentYear] = useState('');
  const [degree, setDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [college, setCollege] = useState('');

  // Step 3 State: Skills
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>(['JavaScript', 'DSA', 'React']);

  // Step 4 State: Experience Level
  const [projectsBuilt, setProjectsBuilt] = useState('1 - 3');
  const [internshipExperience, setInternshipExperience] = useState('No');
  const [resumeReady, setResumeReady] = useState('Yes, ready');
  const [studyHours, setStudyHours] = useState('1 - 3h');

  // Step navigation
  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      // Completed onboarding
      localStorage.setItem('interviewai_onboarded', 'true');
      router.push('/dashboard');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Add Target Role
  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (roleInput.trim() && !targetRoles.includes(roleInput.trim())) {
      setTargetRoles([...targetRoles, roleInput.trim()]);
      setRoleInput('');
    }
  };

  // Remove Target Role
  const handleRemoveRole = (roleToRemove: string) => {
    setTargetRoles(targetRoles.filter(r => r !== roleToRemove));
  };

  // Add Skill
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  // Remove Skill
  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between py-10 px-4 font-sans select-none">
      
      {/* Top progress dots */}
      <div className="flex justify-center items-center gap-2.5">
        {[1, 2, 3, 4].map((step) => {
          const isActive = currentStep === step;
          return (
            <div 
              key={step} 
              className={`h-2.5 rounded-full transition-all duration-300 ${
                isActive ? 'w-8 bg-blue-600' : 'w-2.5 bg-blue-200'
              }`}
            />
          );
        })}
      </div>

      {/* Onboarding Wizard Card Container */}
      <div className="max-w-2xl w-full mx-auto my-auto py-8">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: CAREER GOALS */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 text-left"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100">
                  <Clock className="h-3.5 w-3.5" />
                  Step 1 — Career Goals
                </div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                  What role are you targeting?
                </h1>
                <p className="text-slate-500 text-sm font-semibold">
                  Tell us your career goals so we can personalize your roadmap and preparation plan.
                </p>
              </div>

              {/* Form Input Box */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-blue-600" />
                    Career Goals
                  </label>
                  <form onSubmit={handleAddRole} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. SDE, Frontend Developer, AI Engineer" 
                      value={roleInput}
                      onChange={(e) => setRoleInput(e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-blue-600 text-slate-800 text-sm font-semibold placeholder:text-slate-400"
                    />
                    <button 
                      type="submit"
                      className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-blue-500/10 active:scale-95 transition-all cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                </div>

                {/* Target roles list tags */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {targetRoles.map(role => (
                    <span 
                      key={role}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold"
                    >
                      {role}
                      <button 
                        onClick={() => handleRemoveRole(role)}
                        className="p-0.5 hover:bg-blue-100 rounded-full cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Company Types Options */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Rocket className="h-4 w-4 text-blue-600" />
                  Target Company Type
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Product-Based */}
                  <div 
                    onClick={() => setTargetCompanyType('Product-Based')}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center gap-4 ${
                      targetCompanyType === 'Product-Based' 
                        ? 'border-blue-600 bg-blue-50/50 shadow-inner' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${targetCompanyType === 'Product-Based' ? 'bg-blue-600/10 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                      <Laptop className="h-5 w-5" />
                    </div>
                    <div className="text-left space-y-0.5">
                      <div className="text-sm font-extrabold text-slate-900 leading-tight">Product-Based</div>
                      <div className="text-[10px] text-slate-400 font-semibold">Google, Microsoft, etc.</div>
                    </div>
                  </div>

                  {/* Service-Based */}
                  <div 
                    onClick={() => setTargetCompanyType('Service-Based')}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center gap-4 ${
                      targetCompanyType === 'Service-Based' 
                        ? 'border-blue-600 bg-blue-50/50 shadow-inner' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${targetCompanyType === 'Service-Based' ? 'bg-blue-600/10 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="text-left space-y-0.5">
                      <div className="text-sm font-extrabold text-slate-900 leading-tight">Service-Based</div>
                      <div className="text-[10px] text-slate-400 font-semibold">TCS, Infosys, etc.</div>
                    </div>
                  </div>

                  {/* Startup */}
                  <div 
                    onClick={() => setTargetCompanyType('Startup')}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center gap-4 ${
                      targetCompanyType === 'Startup' 
                        ? 'border-blue-600 bg-blue-50/50 shadow-inner' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${targetCompanyType === 'Startup' ? 'bg-blue-600/10 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                      <Zap className="h-5 w-5" />
                    </div>
                    <div className="text-left space-y-0.5">
                      <div className="text-sm font-extrabold text-slate-900 leading-tight">Startup</div>
                      <div className="text-[10px] text-slate-400 font-semibold">Fast-paced, high growth</div>
                    </div>
                  </div>

                  {/* FAANG-Level */}
                  <div 
                    onClick={() => setTargetCompanyType('FAANG-Level')}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center gap-4 ${
                      targetCompanyType === 'FAANG-Level' 
                        ? 'border-blue-600 bg-blue-50/50 shadow-inner' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${targetCompanyType === 'FAANG-Level' ? 'bg-blue-600/10 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                      <Star className="h-5 w-5" />
                    </div>
                    <div className="text-left space-y-0.5">
                      <div className="text-sm font-extrabold text-slate-900 leading-tight">FAANG-Level</div>
                      <div className="text-[10px] text-slate-400 font-semibold">Top-tier tech companies</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Action buttons */}
              <button 
                onClick={handleNext}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer shadow-md shadow-blue-500/10 active:scale-95"
              >
                Continue
              </button>
            </motion.div>
          )}

          {/* STEP 2: ACADEMIC DETAILS */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 text-left"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Step 2 — Academic Details
                </div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                  Tell us about your education
                </h1>
                <p className="text-slate-500 text-sm font-semibold">
                  This helps us tailor your roadmap to your current academic stage.
                </p>
              </div>

              {/* Form Input fields */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Current Year</label>
                    <select
                      value={currentYear}
                      onChange={(e) => setCurrentYear(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-blue-600 text-slate-800 text-sm font-semibold cursor-pointer"
                    >
                      <option value="">Select year</option>
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="Graduated">Graduated</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Degree</label>
                    <input 
                      type="text" 
                      placeholder="e.g. B.Tech"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-blue-600 text-slate-800 text-sm font-semibold placeholder:text-slate-400"
                    />
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Branch / Major</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Computer Science"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-blue-600 text-slate-800 text-sm font-semibold placeholder:text-slate-400"
                    />
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">University / College</label>
                    <input 
                      type="text" 
                      placeholder="e.g. IIT Delhi"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-blue-600 text-slate-800 text-sm font-semibold placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={handleBack}
                  className="px-6 py-4 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer active:scale-95"
                >
                  Back
                </button>
                <button 
                  onClick={handleNext}
                  className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer shadow-md shadow-blue-500/10 active:scale-95"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: SKILL PROFILING */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 text-left"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100">
                  <Layers className="h-3.5 w-3.5" />
                  Step 3 — Skill Profiling
                </div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                  What are your technical skills?
                </h1>
                <p className="text-slate-500 text-sm font-semibold">
                  Add your skills and rate your proficiency. This is the core of your AI roadmap.
                </p>
              </div>

              {/* Skill profiling entry Form */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    Search and add skills
                  </label>
                  <form onSubmit={handleAddSkill} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. JavaScript, DSA, React" 
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-blue-600 text-slate-800 text-sm font-semibold placeholder:text-slate-400"
                    />
                    <button 
                      type="submit"
                      className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-blue-500/10 active:scale-95 transition-all cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                </div>

                {/* Mapped skills tags list */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {skills.map(skill => (
                    <span 
                      key={skill}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold"
                    >
                      {skill}
                      <button 
                        onClick={() => handleRemoveSkill(skill)}
                        className="p-0.5 hover:bg-blue-100 rounded-full cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Navigation */}
              <div className="flex gap-4">
                <button 
                  onClick={handleBack}
                  className="px-6 py-4 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer active:scale-95"
                >
                  Back
                </button>
                <button 
                  onClick={handleNext}
                  className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer shadow-md shadow-blue-500/10 active:scale-95"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: PREPARATION LEVEL */}
          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 text-left animate-onboarding"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100">
                  <Zap className="h-3.5 w-3.5" />
                  Step 4 — Experience
                </div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                  Your preparation level
                </h1>
                <p className="text-slate-500 text-sm font-semibold">
                  Help us understand where you are so we can set the right pace for your roadmap.
                </p>
              </div>

              {/* Card option blocks */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm text-left">
                
                {/* Projects built */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider block">Projects built so far</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['0', '1 - 3', '3+'].map(val => (
                      <button
                        key={val}
                        onClick={() => setProjectsBuilt(val)}
                        className={`py-3 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${
                          projectsBuilt === val
                            ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-inner'
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Internship Experience */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider block">Internship experience</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['No', 'Yes'].map(val => (
                      <button
                        key={val}
                        onClick={() => setInternshipExperience(val)}
                        className={`py-3 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${
                          internshipExperience === val
                            ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-inner'
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Resume Ready */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider block">Resume ready?</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Not yet', 'Yes, ready'].map(val => (
                      <button
                        key={val}
                        onClick={() => setResumeReady(val)}
                        className={`py-3 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${
                          resumeReady === val
                            ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-inner'
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Daily study hours */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider block">Daily study hours available</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['Less than 1h', '1 - 3h', '3 - 5h', '5h+'].map(val => (
                      <button
                        key={val}
                        onClick={() => setStudyHours(val)}
                        className={`py-3 px-1 rounded-2xl border text-[10px] font-extrabold cursor-pointer transition-all whitespace-nowrap overflow-hidden text-ellipsis ${
                          studyHours === val
                            ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-inner'
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Bottom buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={handleBack}
                  className="px-6 py-4 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer active:scale-95"
                >
                  Back
                </button>
                <button 
                  onClick={handleNext}
                  className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer shadow-md shadow-blue-500/10 active:scale-95"
                >
                  Complete Setup
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Developer watermark */}
      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center">
        PrepZenith Onboarding Setup Panel
      </div>
    </div>
  );
}
