import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ArrowRight, ArrowLeft, Check, X, User, Lock, Mail, Book, MessageSquare, AlertCircle, Sparkles } from 'lucide-react';

export default function RegisterWorkspace() {
  const [step, setStep] = useState(1); // 1: Credentials, 2: Profile / Captcha
  const [realName, setRealName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [school, setSchool] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [captcha, setCaptcha] = useState('');
  const [captchaCode, setCaptchaCode] = useState('F7B9');
  
  const [loading, setLoading] = useState(false);

  // Dynamic Password Validation Checkmarks
  const checks = {
    length: password.length >= 6,
    hasNumber: /\d/.test(password),
    hasUpper: /[A-Z]/.test(password),
    match: password && password === confirmPassword
  };

  const isStep1Valid = realName && username && email.includes('@') && checks.length && checks.match;
  const isStep2Valid = captcha.toUpperCase() === captchaCode;

  const handleRefreshCaptcha = () => {
    const codes = ['A3D9', 'K8F2', 'X9R1', 'P4N7', 'B5M3'];
    const rand = codes[Math.floor(Math.random() * codes.length)];
    setCaptchaCode(rand);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!isStep2Valid) {
      alert('Invalid Captcha Verification Code! Please check again.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Account successfully created! Redirecting to login...');
      window.location.hash = '#login';
    }, 1500);
  };

  return (
    <div className="h-full w-full bg-[#030303] text-[#F4F4F5] p-6 flex flex-col justify-center items-center overflow-y-auto select-none relative">
      {/* Background ambient mesh */}
      <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-[600px] h-[300px] bg-radial-gradient from-[#10B981]/5 via-[#06B6D4]/5 to-transparent blur-[100px] pointer-events-none rounded-full" />
      
      {/* Dynamic particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-emerald-500/10 blur-[1px] animate-float"
            style={{
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 10 + 8}s`,
            }}
          />
        ))}
      </div>

      {/* Main Glass card container */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[460px] bg-[#0F0F11]/90 backdrop-blur-2xl border border-[#1F1F23] rounded-3xl p-8 shadow-2xl shadow-emerald-500/5 relative overflow-hidden"
      >
        {/* Progress light indicator bar */}
        <div className="absolute top-0 left-0 w-full h-[2.5px] bg-[#1F1F23]" />
        <motion.div 
          className="absolute top-0 left-0 h-[2.5px] bg-gradient-to-r from-emerald-500 to-[#06B6D4]"
          animate={{ width: step === 1 ? '50%' : '100%' }}
          transition={{ duration: 0.4 }}
        />

        {/* Header Block */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-black tracking-widest text-[#10B981] uppercase drop-shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            <Shield size={14} className="text-emerald-400" />
            NexusCode Registration
          </div>
          
          <h2 className="text-2xl font-black text-white tracking-tight leading-none">
            Create Account
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            Already registered?{' '}
            <button 
              onClick={() => { window.location.hash = '#login'; }}
              className="text-emerald-400 font-bold hover:underline cursor-pointer bg-transparent border-none"
            >
              Sign In
            </button>
          </p>
        </div>

        {/* Forms block switcher */}
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-3.5"
              >
                {/* Real Name & Username Row */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">Full Name</label>
                    <div className="relative flex items-center">
                      <User size={13} className="absolute left-3.5 text-[#52525B]" />
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={realName}
                        onChange={(e) => setRealName(e.target.value)}
                        required
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9 pr-3 py-3 text-xs text-white outline-none focus:border-[#10B981] focus:ring-4 focus:ring-emerald-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">Username</label>
                    <div className="relative flex items-center">
                      <User size={13} className="absolute left-3.5 text-[#52525B]" />
                      <input
                        type="text"
                        placeholder="john_doe"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9 pr-3 py-3 text-xs text-white outline-none focus:border-[#10B981] focus:ring-4 focus:ring-emerald-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">Email Address</label>
                  <div className="relative flex items-center">
                    <Mail size={13} className="absolute left-3.5 text-[#52525B]" />
                    <input
                      type="email"
                      placeholder="john@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9 pr-3 py-3 text-xs text-white outline-none focus:border-[#10B981] focus:ring-4 focus:ring-emerald-500/10 transition-all font-mono"
                    />
                  </div>
                </div>

                {/* Passwords Input Row */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">Password</label>
                    <div className="relative flex items-center">
                      <Lock size={13} className="absolute left-3.5 text-[#52525B]" />
                      <input
                        type="password"
                        placeholder="••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9 pr-3 py-3 text-xs text-white outline-none focus:border-[#10B981] focus:ring-4 focus:ring-emerald-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">Confirm</label>
                    <div className="relative flex items-center">
                      <Lock size={13} className="absolute left-3.5 text-[#52525B]" />
                      <input
                        type="password"
                        placeholder="••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9 pr-3 py-3 text-xs text-white outline-none focus:border-[#10B981] focus:ring-4 focus:ring-emerald-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Password Strength Checklist */}
                {password && (
                  <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-xl space-y-2 text-[10px] font-mono">
                    <span className="text-[#A1A1AA] block uppercase font-bold text-[9px]">Security Checklist</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        {checks.length ? <Check size={11} className="text-emerald-500" /> : <X size={11} className="text-[#52525B]" />}
                        <span className={checks.length ? 'text-[#E4E4E7]' : 'text-[#52525B]'}>Min 6 Chars</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {checks.hasNumber ? <Check size={11} className="text-emerald-500" /> : <X size={11} className="text-[#52525B]" />}
                        <span className={checks.hasNumber ? 'text-[#E4E4E7]' : 'text-[#52525B]'}>Contains Number</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {checks.hasUpper ? <Check size={11} className="text-emerald-500" /> : <X size={11} className="text-[#52525B]" />}
                        <span className={checks.hasUpper ? 'text-[#E4E4E7]' : 'text-[#52525B]'}>Contains Uppercase</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {checks.match ? <Check size={11} className="text-emerald-500" /> : <X size={11} className="text-[#52525B]" />}
                        <span className={checks.match ? 'text-[#E4E4E7]' : 'text-[#52525B]'}>Passwords Match</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Continue button */}
                <button
                  type="button"
                  disabled={!isStep1Valid}
                  onClick={() => setStep(2)}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 mt-4 ${
                    isStep1Valid 
                      ? 'bg-[#10B981] hover:bg-[#059669] text-white border-transparent shadow-lg shadow-emerald-500/10'
                      : 'bg-transparent border border-[#1F1F23] text-[#52525B] cursor-not-allowed'
                  }`}
                >
                  <span>Continue Step 2</span>
                  <ArrowRight size={13} />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {/* School Affiliation */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">School / Organization</label>
                  <div className="relative flex items-center">
                    <Book size={13} className="absolute left-3.5 text-[#52525B]" />
                    <input
                      type="text"
                      placeholder="e.g. Stanford University"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9 pr-3 py-3 text-xs text-white outline-none focus:border-[#10B981] focus:ring-4 focus:ring-emerald-500/10 transition-all font-mono"
                    />
                  </div>
                </div>

                {/* Default Language Selector */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">Default Interface Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-3 text-xs text-white outline-none focus:border-[#10B981] cursor-pointer font-mono"
                  >
                    <Option value="en-US" className="bg-[#0F0F11]">English (en-US)</Option>
                    <Option value="zh-CN" className="bg-[#0F0F11]">简体中文 (zh-CN)</Option>
                    <Option value="zh-TW" className="bg-[#0F0F11]">繁體中文 (zh-TW)</Option>
                  </select>
                </div>

                {/* Captcha Box */}
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider">Captcha Code</label>
                  <div className="flex gap-3 items-center">
                    <input
                      type="text"
                      placeholder="Enter code"
                      maxLength={4}
                      value={captcha}
                      onChange={(e) => setCaptcha(e.target.value)}
                      required
                      className="flex-1 bg-[#070708] border border-[#1F1F23] rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#10B981] focus:ring-4 focus:ring-emerald-500/10 transition-all text-center tracking-widest font-mono font-bold"
                    />
                    
                    <div 
                      onClick={handleRefreshCaptcha}
                      className="w-28 h-10 rounded-xl bg-white/[0.03] border border-[#1F1F23] hover:border-[#3A3A40] flex items-center justify-center cursor-pointer select-none font-black tracking-widest text-[#10B981] text-xs font-mono select-none"
                      title="Click to refresh captcha"
                    >
                      {captchaCode}
                    </div>
                  </div>
                </div>

                {/* Term checklist */}
                <p className="text-[10px] text-[#A1A1AA] text-center leading-relaxed">
                  By registering, you agree to our <a href="#" className="underline text-emerald-400">Terms of Service</a> & <a href="#" className="underline text-emerald-400">Privacy Policy</a>.
                </p>

                {/* Actions row */}
                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-3.5 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-semibold text-white rounded-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft size={13} />
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={!isStep2Valid || loading}
                    className={`flex-1 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isStep2Valid && !loading
                        ? 'bg-[#10B981] hover:bg-[#059669] text-white border-transparent shadow-lg shadow-emerald-500/10'
                        : 'bg-transparent border border-[#1F1F23] text-[#52525B] cursor-not-allowed'
                    }`}
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Finish Register</span>
                        <Check size={13} />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Divider */}
        {step === 1 && (
          <>
            <div className="flex items-center gap-3 my-6 text-[#3A3A40]">
              <div className="h-[1px] bg-[#1F1F23] flex-1" />
              <span className="text-[10px] uppercase font-bold tracking-wider">Or Register With</span>
              <div className="h-[1px] bg-[#1F1F23] flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <motion.button
                whileHover={{ y: -2 }}
                onClick={() => alert('Signing up with GitHub...')}
                className="flex items-center justify-center gap-2 py-3 bg-[#070708] hover:bg-[#0E0E10] border border-[#1F1F23] hover:border-[#3A3A40] text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="mr-0.5">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                GitHub
              </motion.button>
              <motion.button
                whileHover={{ y: -2 }}
                onClick={() => alert('Signing up with Google...')}
                className="flex items-center justify-center gap-2 py-3 bg-[#070708] hover:bg-[#0E0E10] border border-[#1F1F23] hover:border-[#3A3A40] text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" className="mr-0.5">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
                Google
              </motion.button>
            </div>
          </>
        )}

      </motion.div>

      {/* Simulated particles style */}
      <style>{`
        @keyframes float {
          0% { transform: translateY(0) scale(1); opacity: 0.1; }
          50% { opacity: 0.3; }
          100% { transform: translateY(-100px) scale(1.2); opacity: 0; }
        }
        .animate-float {
          animation: float linear infinite;
        }
        .bg-grid {
          background-image:
            linear-gradient(rgba(16, 185, 129, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(16, 185, 129, 0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>
    </div>
  );
}

// Minimal select dropdown support option
function Option({ value, children, ...props }) {
  return <option value={value} {...props}>{children}</option>;
}
