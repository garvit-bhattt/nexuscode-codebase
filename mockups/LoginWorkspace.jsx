import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, ArrowRight, User, Lock, Check, ShieldAlert, Globe } from 'lucide-react';

// Single Unified SVG Background Drawing spanning 100% width and height
const BackgroundIllustration = () => (
  <svg 
    width="100%" 
    height="100%" 
    viewBox="0 0 1440 900" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className="absolute inset-0 w-full h-full pointer-events-none z-0 hidden md:block"
    preserveAspectRatio="xMidYMid slice"
  >
    {/* Floor Line running across the screen */}
    <line x1="80" y1="680" x2="1360" y2="680" stroke="#1c1c22" strokeWidth="1.5" />

    {/* LEFT SIDE ARTWORK */}
    {/* Speech / Code box */}
    <rect x="220" y="240" width="110" height="65" rx="10" className="stroke-zinc-800/80 fill-[#0F0F12]/30" strokeWidth="1.5" />
    <line x1="240" y1="262" x2="310" y2="262" stroke="#3F3F46" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="240" y1="278" x2="290" y2="278" stroke="#3F3F46" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="185" cy="320" r="3.5" className="stroke-zinc-800 fill-zinc-900" />
    
    {/* Amber-Terracotta column with dots */}
    <rect x="170" y="340" width="60" height="340" rx="6" className="stroke-amber-600/30 fill-amber-500/[0.01]" strokeWidth="1.5" />
    {/* Dots pattern inside column */}
    <circle cx="185" cy="365" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="365" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="365" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="395" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="395" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="395" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="425" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="425" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="425" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="455" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="455" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="455" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="485" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="485" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="485" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="515" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="515" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="515" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="545" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="545" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="545" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="575" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="575" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="575" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="605" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="605" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="605" r="2.5" className="fill-amber-600/30" />
    <circle cx="185" cy="635" r="2.5" className="fill-amber-600/30" />
    <circle cx="200" cy="635" r="2.5" className="fill-amber-600/30" />
    <circle cx="215" cy="635" r="2.5" className="fill-amber-600/30" />

    {/* White / Zinc block with terracotta arrow */}
    <rect x="255" y="440" width="80" height="240" rx="6" className="stroke-zinc-700/80 fill-zinc-800/10" strokeWidth="1.5" />
    {/* Rising Arrow inside */}
    <path d="M280 500 L310 470 M310 470 L295 470 M310 470 L310 485" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

    {/* Abstract background curves and squiggles on left */}
    <path d="M120 520 C 100 490, 160 550, 190 530" stroke="#16161c" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M190 200 C 210 160, 240 180, 270 150" stroke="#16161c" strokeWidth="1.5" strokeLinecap="round" />


    {/* RIGHT SIDE ARTWORK */}
    {/* Speech Bubble */}
    <rect x="1000" y="240" width="100" height="55" rx="8" className="stroke-zinc-800/80 fill-[#0F0F12]/30" strokeWidth="1.5" />
    <line x1="1015" y1="260" x2="1085" y2="260" stroke="#3F3F46" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="1015" y1="275" x2="1060" y2="275" stroke="#3F3F46" strokeWidth="2.5" strokeLinecap="round" />

    {/* Platform Block Coder sits on (white / zinc block) */}
    <rect x="1080" y="500" width="70" height="180" rx="6" className="stroke-zinc-700/80 fill-zinc-800/10" strokeWidth="1.5" />

    {/* Tall dotted column to the right of coder (Amber/Terracotta style) */}
    <rect x="1190" y="520" width="70" height="160" rx="6" className="stroke-amber-600/30 fill-amber-500/[0.01]" strokeWidth="1.5" />
    {/* Dots inside column */}
    <circle cx="1205" cy="540" r="2.5" className="fill-amber-600/35" />
    <circle cx="1220" cy="540" r="2.5" className="fill-amber-600/35" />
    <circle cx="1235" cy="540" r="2.5" className="fill-amber-600/35" />
    <circle cx="1250" cy="540" r="2.5" className="fill-amber-600/35" />
    <circle cx="1205" cy="565" r="2.5" className="fill-amber-600/35" />
    <circle cx="1220" cy="565" r="2.5" className="fill-amber-600/35" />
    <circle cx="1235" cy="565" r="2.5" className="fill-amber-600/35" />
    <circle cx="1250" cy="565" r="2.5" className="fill-amber-600/35" />
    <circle cx="1205" cy="590" r="2.5" className="fill-amber-600/35" />
    <circle cx="1220" cy="590" r="2.5" className="fill-amber-600/35" />
    <circle cx="1235" cy="590" r="2.5" className="fill-amber-600/35" />
    <circle cx="1250" cy="590" r="2.5" className="fill-amber-600/35" />
    <circle cx="1205" cy="615" r="2.5" className="fill-amber-600/35" />
    <circle cx="1220" cy="615" r="2.5" className="fill-amber-600/35" />
    <circle cx="1235" cy="615" r="2.5" className="fill-amber-600/35" />
    <circle cx="1250" cy="615" r="2.5" className="fill-amber-600/35" />
    <circle cx="1205" cy="640" r="2.5" className="fill-amber-600/35" />
    <circle cx="1220" cy="640" r="2.5" className="fill-amber-600/35" />
    <circle cx="1235" cy="640" r="2.5" className="fill-amber-600/35" />
    <circle cx="1250" cy="640" r="2.5" className="fill-amber-600/35" />

    {/* Minimalist silhouette of coder sitting on block */}
    <path d="M1125 410 C1115 410, 1105 415, 1105 428 C1105 442, 1115 455, 1120 470 L1100 515 L1075 525 L1065 545" stroke="#D4D4D8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1118 470 L1125 495 L1115 525 L1100 545 L1080 545" stroke="#D4D4D8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Left shoe */}
    <path d="M1065 545 L1058 545 L1060 548" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
    {/* Right shoe */}
    <path d="M1080 545 L1073 545 L1075 548" stroke="#F97316" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    {/* Hair (orange-ish highlights) */}
    <path d="M1125 410 C1128 408, 1135 410, 1138 415 C1140 420, 1138 428, 1132 432 C1130 434, 1128 436, 1128 438" fill="#F97316" />
    {/* Face / Head */}
    <circle cx="1125" cy="415" r="8" className="stroke-zinc-400 fill-[#09090B]" strokeWidth="1.5" />
    {/* Hands / Arms typing */}
    <path d="M1110 440 L1088 445 L1075 455" stroke="#D4D4D8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

    {/* Laptop outline (Neon Emerald) */}
    <path d="M1090 455 L1068 455 M1068 455 L1055 430" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Keyboard line */}
    <line x1="1068" y1="455" x2="1082" y2="455" stroke="#10B981" strokeWidth="3.5" />
    {/* Laptop back */}
    <line x1="1055" y1="430" x2="1068" y2="455" stroke="#10B981" strokeWidth="1.5" />

    {/* Abstract background curves on right */}
    <path d="M1030 550 C 1050 570, 1120 490, 1180 520 C 1240 550, 1280 510, 1320 540" stroke="#16161c" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M1110 280 C 1130 300, 1150 270, 1170 290" stroke="#16161c" strokeWidth="1.5" />
  </svg>
);

export default function LoginWorkspace({ startFlipped = false }) {
  const [isFlipped, setIsFlipped] = useState(startFlipped);
  const [isFlipping, setIsFlipping] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [tfaRequired, setTfaRequired] = useState(false);
  const [tfaCode, setTfaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Register step state
  const [regStep, setRegStep] = useState(1);
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regSchool, setRegSchool] = useState('');
  const [regLang, setRegLang] = useState('en-US');
  const [sliderUnlocked, setSliderUnlocked] = useState(false);

  // Mouse spotlight coords
  const [mousePos, setMousePos] = useState({ x: 600, y: 400 });
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (username.length < 3 || password.length < 6) return;

    setLoading(true);
    setErrorMsg('');

    setTimeout(() => {
      setLoading(false);
      if (username === 'admin' && !tfaRequired) {
        setTfaRequired(true);
      } else if (tfaRequired && tfaCode !== '123456') {
        setErrorMsg('Invalid 2FA code (Use 123456 for preview demo)');
      } else {
        alert('Welcome back to NexusCode Arena! Syncing Supabase Session...');
        window.location.hash = '#discussions';
      }
    }, 1200);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!sliderUnlocked) {
      alert('Please slide the Decryptor lock to the end to confirm human verification.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Account Matrix created! Flipping back to sign in portal.');
      setIsFlipped(false);
    }, 1200);
  };

  const handleSliderDrag = (event, info) => {
    if (info.offset.x >= 170) {
      setSliderUnlocked(true);
    }
  };

  const passwordChecks = {
    length: regPassword.length >= 6,
    hasNumber: /\d/.test(regPassword),
    hasUpper: /[A-Z]/.test(regPassword),
    match: regPassword && regPassword === regConfirmPassword
  };

  const isStep1Valid = regName && regUsername && regEmail.includes('@') && passwordChecks.length && passwordChecks.match;

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col justify-between overflow-hidden relative font-sans select-none"
    >
      {/* Grid backdrop */}
      <div className="absolute inset-0 bg-grid opacity-[0.07] pointer-events-none" />
      
      {/* Interactive mouse spotlight glow */}
      <div 
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/5 via-transparent to-transparent blur-[120px] transition-all duration-200"
        style={{
          width: '700px',
          height: '700px',
          left: `${mousePos.x - 350}px`,
          top: `${mousePos.y - 350}px`,
        }}
      />

      {/* SINGLE UNIFIED BACKGROUND ILLUSTRATION LAYOUT */}
      <BackgroundIllustration />

      {/* HEADER SECTION (Top navigation aligned with the image template) */}
      <header className="w-full px-8 py-5 flex items-center justify-between z-20 flex-shrink-0">
        <div className="flex flex-col items-start">
          <span className="text-lg font-black text-white tracking-tight border-b border-zinc-800 pb-1.5 w-[140px] block">
            NexusCode
          </span>
          <button 
            type="button" 
            onClick={() => alert('Redirecting to Sales...')}
            className="text-[9px] font-bold text-zinc-500 hover:text-zinc-300 font-mono tracking-wider transition-all mt-1.5 block text-left bg-transparent border-none cursor-pointer"
          >
            Sales@NexusCode.uk &rarr;
          </button>
        </div>
        <div className="flex items-center gap-5">
          {/* Globe Select */}
          <div className="relative flex items-center gap-1.5 text-zinc-500 hover:text-white cursor-pointer transition-colors" onClick={() => alert('Interface languages: English, Chinese')}>
            <Globe size={13} />
            <span className="text-[10px] font-bold uppercase font-mono tracking-wider">EN</span>
          </div>
          <button 
            type="button"
            onClick={() => setIsFlipped(!isFlipped)}
            className="text-xs font-bold text-zinc-400 hover:text-white transition-colors bg-transparent border-none cursor-pointer font-semibold"
          >
            {isFlipped ? 'Sign In' : 'Sign Up'}
          </button>
          <button 
            type="button"
            onClick={() => alert('Directing to live Proctor status.')}
            className="bg-[#F97316] hover:bg-[#EA580C] text-black text-[11px] font-bold py-2 px-4.5 rounded-lg transition-all shadow-md active:scale-[0.98]"
          >
            Request Demo
          </button>
        </div>
      </header>

      {/* MAIN CARD CONTAINER */}
      <div className="flex-1 w-full flex items-center justify-center z-10 px-4 relative">
        
        {/* Flip Container holds the cards */}
        <div className="w-full max-w-[440px] h-[550px] relative [perspective:1200px] will-change-transform">
          <motion.div
            className="w-full h-full relative [transform-style:preserve-3d]"
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            onAnimationStart={() => setIsFlipping(true)}
            onAnimationComplete={() => setIsFlipping(false)}
          >
            
            {/* ─── FRONT SIDE: LOGIN ─── */}
            <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] will-change-transform">
              <div className="w-full h-full bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[28px] p-8 md:p-10 shadow-2xl flex flex-col justify-between backdrop-blur-md relative overflow-y-auto custom-scrollbar">
                
                <div className="space-y-6 my-auto">
                  {/* Header Title */}
                  <div className="text-center space-y-1.5">
                    <h2 className="text-2xl font-black text-white tracking-tight">Agent Login</h2>
                    <p className="text-xs text-zinc-500 max-w-[280px] mx-auto leading-relaxed">
                      Hey, Enter your details to get sign in to your account
                    </p>
                  </div>

                  {/* Form inputs */}
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    {errorMsg && (
                      <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-500 text-[11px] flex gap-2 items-center">
                        <ShieldAlert size={14} className="shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <input
                        type="text"
                        placeholder="Enter Email / Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-4 py-3.5 text-xs text-white placeholder-zinc-600 outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]/30 transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 relative flex items-center">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Passcode"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full bg-[#040405] border border-zinc-800 rounded-xl pl-4 pr-12 py-3.5 text-xs text-white placeholder-zinc-600 outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]/30 transition-all font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 text-[10px] font-black text-zinc-500 hover:text-white uppercase transition-all bg-transparent border-none cursor-pointer tracking-wider"
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>

                    <div className="flex justify-between items-center pt-0.5">
                      <button 
                        type="button" 
                        onClick={() => alert('Recovery instructions sent to registered key.')} 
                        className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-all bg-transparent border-none cursor-pointer hover:underline font-mono"
                      >
                        Having trouble in sign in?
                      </button>
                    </div>

                    <AnimatePresence>
                      {tfaRequired && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="space-y-1.5 pt-2"
                        >
                          <label className="text-[9px] uppercase font-bold text-[#F97316] tracking-wider block font-mono">2FA Token Code</label>
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="Enter 2FA (123456)"
                            value={tfaCode}
                            onChange={(e) => setTfaCode(e.target.value)}
                            required
                            className="w-full bg-[#040405] border border-[#F97316]/40 rounded-xl px-4 py-3.5 text-xs text-white outline-none focus:border-[#F97316] text-center tracking-widest font-mono font-bold"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 mt-4 ${
                        loading 
                          ? 'bg-transparent border border-zinc-800 text-zinc-600 cursor-not-allowed'
                          : 'bg-[#F97316] hover:bg-[#EA580C] text-black shadow-lg shadow-orange-500/10 active:scale-[0.98]'
                      }`}
                    >
                      {loading ? (
                        <div className="w-4.5 h-4.5 border-2 border-[#F97316] border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <span>Sign in</span>
                      )}
                    </button>
                  </form>

                  {/* Horizontal Social Login Row */}
                  <div className="space-y-4 pt-1">
                    <div className="flex items-center gap-3 text-zinc-800">
                      <div className="h-[1px] bg-zinc-800/85 flex-1" />
                      <span className="text-[9px] uppercase font-black tracking-widest font-mono text-zinc-600">Or Sign in with</span>
                      <div className="h-[1px] bg-zinc-800/85 flex-1" />
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        onClick={() => alert('Google Sign In Triggered.')}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-[#050506] hover:bg-[#0A0A0C] border border-zinc-800/70 hover:border-zinc-700 text-[10px] font-bold text-zinc-300 rounded-xl transition-all cursor-pointer"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                        </svg>
                        Google
                      </button>
                      <button
                        onClick={() => alert('Apple ID Sign In Triggered.')}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-[#050506] hover:bg-[#0A0A0C] border border-zinc-800/70 hover:border-zinc-700 text-[10px] font-bold text-zinc-300 rounded-xl transition-all cursor-pointer"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.11.67-2.83 1.51-.62.72-1.16 1.86-1.02 2.98 1.11.09 2.2-.62 2.86-1.43z"/>
                        </svg>
                        Apple ID
                      </button>
                      <button
                        onClick={() => alert('Facebook Sign In Triggered.')}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-[#050506] hover:bg-[#0A0A0C] border border-zinc-800/70 hover:border-zinc-700 text-[10px] font-bold text-zinc-300 rounded-xl transition-all cursor-pointer"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" className="text-[#1877F2]">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Facebook
                      </button>
                    </div>
                  </div>
                </div>

                {/* Footer Switch */}
                <div className="text-center text-xs text-zinc-500 pt-6 border-t border-zinc-800/50 mt-6">
                  Don't have an account?{' '}
                  <button 
                    type="button" 
                    onClick={() => setIsFlipped(true)}
                    className="text-[#F97316] font-bold hover:underline cursor-pointer bg-transparent border-none"
                  >
                    Request Now
                  </button>
                </div>

              </div>
            </div>

            {/* ─── BACK SIDE: REGISTER ─── */}
            <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] will-change-transform">
              <div className="w-full h-full bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[28px] p-8 md:p-10 shadow-2xl flex flex-col justify-between backdrop-blur-md relative overflow-y-auto custom-scrollbar">
                
                <div className="space-y-4 my-auto w-full">
                  {/* Header Title */}
                  <div className="text-center space-y-1">
                    <h2 className="text-2xl font-black text-white tracking-tight">Register Key</h2>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Hey, Enter your details to get registered with your account
                    </p>
                  </div>

                  {/* Progress Indicator */}
                  <div className="w-full bg-zinc-800/60 h-1 rounded-full overflow-hidden mt-1">
                    <div 
                      className="h-full bg-[#F97316] transition-all duration-300"
                      style={{ width: regStep === 1 ? '50%' : '100%' }}
                    />
                  </div>

                  {/* Scrollable Form Fields */}
                  <form onSubmit={handleRegisterSubmit} className="space-y-3.5 pr-1 max-h-[220px] overflow-y-auto custom-scrollbar my-2">
                    {regStep === 1 ? (
                      <div className="space-y-3 animate-fadeIn">
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            required
                            className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-3.5 py-3 text-xs text-white outline-none focus:border-[#F97316] font-mono placeholder-zinc-700"
                          />
                          <input
                            type="text"
                            placeholder="Username"
                            value={regUsername}
                            onChange={(e) => setRegUsername(e.target.value)}
                            required
                            className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-3.5 py-3 text-xs text-white outline-none focus:border-[#F97316] font-mono placeholder-zinc-700"
                          />
                        </div>

                        <input
                          type="email"
                          placeholder="Email Address"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          required
                          className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-3.5 py-3 text-xs text-white outline-none focus:border-[#F97316] font-mono placeholder-zinc-700"
                        />

                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="password"
                            placeholder="Password"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            required
                            className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-3.5 py-3 text-xs text-white outline-none focus:border-[#F97316] font-mono placeholder-zinc-700"
                          />
                          <input
                            type="password"
                            placeholder="Confirm"
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            required
                            className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-3.5 py-3 text-xs text-white outline-none focus:border-[#F97316] font-mono placeholder-zinc-700"
                          />
                        </div>

                        {regPassword && (
                          <div className="p-3 bg-[#040405] border border-zinc-800/80 rounded-xl grid grid-cols-2 gap-2 text-[9px] font-mono text-zinc-500">
                            <div className="flex items-center gap-1">
                              {passwordChecks.length ? <span className="text-emerald-500 font-bold">✓</span> : <span className="text-rose-500 font-bold">✗</span>}
                              <span className={passwordChecks.length ? 'text-white' : ''}>Min 6 Chars</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {passwordChecks.hasNumber ? <span className="text-emerald-500 font-bold">✓</span> : <span className="text-rose-500 font-bold">✗</span>}
                              <span className={passwordChecks.hasNumber ? 'text-white' : ''}>Has Number</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {passwordChecks.hasUpper ? <span className="text-emerald-500 font-bold">✓</span> : <span className="text-rose-500 font-bold">✗</span>}
                              <span className={passwordChecks.hasUpper ? 'text-white' : ''}>Has Upper</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {passwordChecks.match ? <span className="text-emerald-500 font-bold">✓</span> : <span className="text-rose-500 font-bold">✗</span>}
                              <span className={passwordChecks.match ? 'text-white' : ''}>Match</span>
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          disabled={!isStep1Valid}
                          onClick={() => setRegStep(2)}
                          className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            isStep1Valid ? 'bg-[#F97316] text-black' : 'bg-transparent border border-zinc-800 text-zinc-600 cursor-not-allowed'
                          }`}
                        >
                          <span>Continue Setup</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3.5 animate-fadeIn">
                        <input
                          type="text"
                          placeholder="School / Affiliation"
                          value={regSchool}
                          onChange={(e) => setRegSchool(e.target.value)}
                          className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-3.5 py-3 text-xs text-white outline-none focus:border-[#F97316] font-mono placeholder-zinc-700"
                        />

                        <select
                          value={regLang}
                          onChange={(e) => setRegLang(e.target.value)}
                          className="w-full bg-[#040405] border border-zinc-800 rounded-xl px-3.5 py-3 text-xs text-white outline-none focus:border-[#F97316] font-mono cursor-pointer"
                        >
                          <option value="en-US" className="bg-[#0B0B0D]">English (en-US)</option>
                          <option value="zh-CN" className="bg-[#0B0B0D]">简体中文 (zh-CN)</option>
                        </select>

                        <div className="space-y-1.5 pt-1">
                          <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block font-sans">Human Decryptor Check</label>
                          <div className="relative w-full h-11 bg-[#040405] border border-zinc-800 rounded-xl flex items-center px-1 overflow-hidden">
                            <motion.div
                              drag="x"
                              dragConstraints={{ left: 0, right: 180 }}
                              dragElastic={0.15}
                              onDrag={handleSliderDrag}
                              className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-grab active:cursor-grabbing text-white transition-colors duration-300 ${
                                sliderUnlocked ? 'bg-emerald-500 text-white' : 'bg-[#F97316] text-black font-bold'
                              }`}
                            >
                              {sliderUnlocked ? <Check size={14} /> : <ArrowRight size={14} className="animate-pulse" />}
                            </motion.div>
                            
                            <span className="absolute left-14 text-[9px] uppercase font-black text-zinc-600 tracking-widest font-mono pointer-events-none select-none">
                              {sliderUnlocked ? 'Decrypted Matrix ✓' : 'Slide to Decrypt'}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setRegStep(1)}
                            className="flex-1 py-3 bg-[#18181B] hover:bg-[#27272A] border border-zinc-800 text-xs font-bold text-white rounded-xl transition-all cursor-pointer"
                          >
                            Back
                          </button>
                          <button
                            type="submit"
                            disabled={!sliderUnlocked || loading}
                            className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                              sliderUnlocked && !loading ? 'bg-[#F97316] text-black' : 'bg-transparent border border-zinc-800 text-zinc-600 cursor-not-allowed'
                            }`}
                          >
                            {loading ? (
                              <div className="w-4 h-4 border-2 border-[#F97316] border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <span>Finish Port</span>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </form>

                  {/* Horizontal Social Login Row on Register Face */}
                  <div className="space-y-4 pt-1">
                    <div className="flex items-center gap-3 text-zinc-800">
                      <div className="h-[1px] bg-zinc-800/85 flex-1" />
                      <span className="text-[9px] uppercase font-black tracking-widest font-mono text-zinc-600">Or Register with</span>
                      <div className="h-[1px] bg-zinc-800/85 flex-1" />
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        onClick={() => alert('Google Registration Triggered.')}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-[#050506] hover:bg-[#0A0A0C] border border-zinc-800/70 hover:border-zinc-700 text-[10px] font-bold text-zinc-300 rounded-xl transition-all cursor-pointer"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                        </svg>
                        Google
                      </button>
                      <button
                        onClick={() => alert('Apple ID Registration Triggered.')}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-[#050506] hover:bg-[#0A0A0C] border border-zinc-800/70 hover:border-zinc-700 text-[10px] font-bold text-zinc-300 rounded-xl transition-all cursor-pointer"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.11.67-2.83 1.51-.62.72-1.16 1.86-1.02 2.98 1.11.09 2.2-.62 2.86-1.43z"/>
                        </svg>
                        Apple ID
                      </button>
                      <button
                        onClick={() => alert('Facebook Registration Triggered.')}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-[#050506] hover:bg-[#0A0A0C] border border-zinc-800/70 hover:border-zinc-700 text-[10px] font-bold text-zinc-300 rounded-xl transition-all cursor-pointer"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" className="text-[#1877F2]">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Facebook
                      </button>
                    </div>
                  </div>
                </div>

                {/* Footer Switch */}
                <div className="text-center text-xs text-zinc-500 pt-6 border-t border-zinc-800/50 mt-6 w-full">
                  Already registered?{' '}
                  <button 
                    type="button" 
                    onClick={() => setIsFlipped(false)}
                    className="text-[#F97316] font-bold hover:underline cursor-pointer bg-transparent border-none"
                  >
                    Authenticate Key
                  </button>
                </div>

              </div>
            </div>

          </motion.div>
        </div>

      </div>

      {/* FOOTER SECTION */}
      <footer className="w-full py-5 text-center text-[10px] text-zinc-600 font-mono z-20 flex-shrink-0 border-t border-zinc-900/50">
        Copyright @nexuscode 2026 | Privacy Policy & Terms of Service
      </footer>

      {/* Embedded CSS grid and custom scrollbars */}
      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(249, 115, 22, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249, 115, 22, 0.05) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1F1F23;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3A3A40;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
