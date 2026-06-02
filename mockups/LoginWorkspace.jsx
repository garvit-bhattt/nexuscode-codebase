import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, AlertCircle, ArrowRight, User, Lock, Check, ShieldAlert } from 'lucide-react';

const SYMBOLS = ['/', '\\', '<', '>', '{', '}', '+', '-', '=', '*', ';', '(', ')', '[', ']', '$', '#', '@', '!', '?'];

export default function LoginWorkspace({ startFlipped = false }) {
  const [isFlipped, setIsFlipped] = useState(startFlipped);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [tfaRequired, setTfaRequired] = useState(false);
  const [tfaCode, setTfaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Register step state (inside card flip back side)
  const [regStep, setRegStep] = useState(1);
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regSchool, setRegSchool] = useState('');
  const [regLang, setRegLang] = useState('en-US');
  const [sliderUnlocked, setSliderUnlocked] = useState(false);

  // Mouse coords for spotlight hover glow
  const [mousePos, setMousePos] = useState({ x: 400, y: 300 });
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // Matrix animation flickering seed
  const [matrixSeed, setMatrixSeed] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setMatrixSeed(prev => prev + 1);
    }, 180);
    return () => clearInterval(interval);
  }, []);

  // Live typing feedback for the ASCII stream
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  const triggerTypingEffect = () => {
    setIsTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 600);
  };

  useEffect(() => {
    if (username || password || regEmail || regUsername) {
      triggerTypingEffect();
    }
  }, [username, password, regEmail, regUsername]);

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
    }, 1500);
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
    }, 1500);
  };

  // Slider Drag Check
  const handleSliderDrag = (event, info) => {
    if (info.offset.x >= 170) {
      setSliderUnlocked(true);
    }
  };

  const checks = {
    length: regPassword.length >= 6,
    hasNumber: /\d/.test(regPassword),
    hasUpper: /[A-Z]/.test(regPassword),
    match: regPassword && regPassword === regConfirmPassword
  };

  const isStep1Valid = regName && regUsername && regEmail.includes('@') && checks.length && checks.match;

  // ASCII Character Silhouette properties generator - scaled to 48 rows x 72 cols
  const getCellProperties = (c, r) => {
    // 1. Head
    const distHead = Math.sqrt((c - 40) ** 2 + (r - 14) ** 2 * 1.8);
    if (distHead < 5) {
      return { color: 'text-indigo-400', opacity: 0.95, glow: true };
    }

    // 2. Torso
    const distTorso = Math.sqrt(((c - 42) / 12) ** 2 + ((r - 27) / 8) ** 2);
    if (distTorso < 1) {
      return { color: 'text-indigo-500/80', opacity: 0.8, glow: false };
    }

    // 3. Chair
    if (c >= 51 && c <= 54 && r >= 19 && r <= 34) {
      return { color: 'text-zinc-800', opacity: 0.75, glow: false };
    }
    if (c >= 44 && c <= 54 && r === 35) { // Chair base
      return { color: 'text-zinc-800', opacity: 0.75, glow: false };
    }

    // 4. Laptop Screen
    if (c >= 20 && c <= 30 && r >= 21 && r <= 28) {
      // Glow content inside screen
      return { color: isTyping ? 'text-emerald-400' : 'text-cyan-400', opacity: 0.95, glow: true };
    }
    // Screen Frame
    if ((c === 19 || c === 31) && r >= 21 && r <= 28) {
      return { color: 'text-zinc-700', opacity: 0.5, glow: false };
    }

    // 5. Laptop Base / Keyboard
    if (c >= 17 && c <= 33 && r === 29) {
      return { color: 'text-zinc-600', opacity: 0.8, glow: false };
    }

    // 6. Arms / Hands typing
    // Draw arm from shoulder (37, 22) to keyboard (29, 29)
    const distArm1 = Math.abs((r - 22) - (c - 37) * -0.87);
    if (c >= 29 && c <= 37 && r >= 22 && r <= 29 && distArm1 < 1.2) {
      return { color: 'text-indigo-400', opacity: 0.85, glow: false };
    }

    // 7. Desk / Table
    if (r === 30 && c >= 2 && c <= 70) {
      return { color: 'text-zinc-800', opacity: 0.8, glow: false };
    }

    // 8. Glowing Code stream flowing from laptop to coder
    if (c >= 30 && c <= 38 && r >= 15 && r <= 20 && (c + r) % 5 === 0) {
      return { 
        color: isTyping ? 'text-emerald-300' : 'text-indigo-300', 
        opacity: isTyping ? 1.0 : 0.6, 
        glow: true 
      };
    }

    // Default Matrix code rain background - ALWAYS present but dim
    return { color: 'text-zinc-900', opacity: 0.12, glow: false };
  };

  // Rendering character grid helpers
  const GRID_ROWS = 48;
  const GRID_COLS = 72;

  const renderCharacterGrid = () => {
    const grid = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const rowSpans = [];
      for (let c = 0; c < GRID_COLS; c++) {
        // Pseudo-random character generator based on grid coords and animation seed
        const charSeed = Math.sin(c * 50.1 + r * 20.3 + matrixSeed) * 1000;
        const charIdx = Math.floor((charSeed - Math.floor(charSeed)) * SYMBOLS.length);
        const symbol = SYMBOLS[charIdx];

        const props = getCellProperties(c, r);
        rowSpans.push(
          <span 
            key={c}
            className={`${props.color} transition-all duration-300 select-none`}
            style={{ 
              opacity: props.opacity,
              textShadow: props.glow ? '0 0 8px currentColor' : 'none'
            }}
          >
            {symbol}
          </span>
        );
      }
      grid.push(<div key={r} className="flex justify-center">{rowSpans}</div>);
    }
    return grid;
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="h-full w-full bg-[#030303] text-[#F4F4F5] flex flex-col md:flex-row overflow-hidden relative"
    >
      {/* Background ambient accents */}
      <div className="absolute inset-0 bg-grid opacity-[0.08] pointer-events-none" />
      <div 
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-indigo-500/5 via-transparent to-transparent blur-[120px] transition-all duration-200"
        style={{
          width: '600px',
          height: '600px',
          left: `${mousePos.x - 300}px`,
          top: `${mousePos.y - 300}px`,
        }}
      />

      {/* LEFT HALF: THE 3D FLIP AUTHENTICATION CARD (COVERS ENTIRE LEFT PANEL) */}
      <div className="w-full md:w-1/2 h-full border-b md:border-b-0 md:border-r border-[#1F1F23]/60 z-10 [perspective:1200px]">
        <motion.div
          className="w-full h-full relative [transform-style:preserve-3d]"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          
          {/* ─── FRONT SIDE: LOGIN ─── */}
          <div className="absolute inset-0 w-full h-full [backface-visibility:hidden]">
            <div className="w-full h-full bg-[#0F0F11]/95 p-8 md:p-16 flex flex-col justify-between shadow-2xl relative overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-40" />

              <div className="max-w-[420px] mx-auto w-full my-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[9px] font-black tracking-widest text-[#6366F1] uppercase drop-shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                    <Shield size={12} className="text-indigo-400" />
                    NexusCode Secure Entry
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tight leading-none">Welcome Back</h2>
                  <p className="text-xs text-[#A1A1AA]">
                    Need a portal key?{' '}
                    <button 
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="text-[#6366F1] font-bold hover:underline cursor-pointer bg-transparent border-none"
                    >
                      Construct Account
                    </button>
                  </p>
                </div>

                {/* Form inputs */}
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {errorMsg && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-500 text-[11px] flex gap-2 items-center"
                    >
                      <ShieldAlert size={14} className="shrink-0" />
                      <span>{errorMsg}</span>
                    </motion.div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block">Username / Email</label>
                    <div className="relative flex items-center">
                      <User size={13} className="absolute left-3.5 text-[#52525B]" />
                      <input
                        type="text"
                        placeholder="Enter username (e.g. admin)"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9.5 pr-4 py-3.5 text-xs text-white outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-indigo-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block">Security Password</label>
                    <div className="relative flex items-center">
                      <Lock size={13} className="absolute left-3.5 text-[#52525B]" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9.5 pr-10 py-3.5 text-xs text-white outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-indigo-500/10 transition-all font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 text-[#52525B] hover:text-white transition-all bg-transparent border-none cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {tfaRequired && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-1.5 pt-2"
                      >
                        <label className="text-[9px] uppercase font-bold text-amber-500 tracking-wider block">2FA Authentication Token</label>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="Enter 2FA (123456)"
                          value={tfaCode}
                          onChange={(e) => setTfaCode(e.target.value)}
                          required
                          className="w-full bg-[#070708] border border-amber-500/30 rounded-xl px-4 py-3.5 text-xs text-white outline-none focus:border-amber-500 text-center tracking-widest font-mono font-bold"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 mt-4 ${
                      loading 
                        ? 'bg-transparent border border-[#1F1F23] text-[#52525B] cursor-not-allowed'
                        : 'bg-[#6366F1] hover:bg-[#5254D8] text-white shadow-lg shadow-indigo-500/10'
                    }`}
                  >
                    {loading ? (
                      <div className="w-4.5 h-4.5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Decrypt & Enter</span>
                        <ArrowRight size={13} />
                      </>
                    )}
                  </motion.button>
                </form>

                {/* Social Login */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-[#3A3A40]">
                    <div className="h-[1px] bg-[#1F1F23] flex-1" />
                    <span className="text-[9px] uppercase font-bold tracking-wider font-mono">Federated Identity</span>
                    <div className="h-[1px] bg-[#1F1F23] flex-1" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => alert('GitHub Authentication Triggered.')}
                      className="flex items-center justify-center gap-2 py-2.5 bg-[#070708] hover:bg-[#0E0E10] border border-[#1F1F23] text-xs font-bold text-white rounded-xl transition-all cursor-pointer hover:border-[#3A3A40]"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                      GitHub
                    </button>
                    <button
                      onClick={() => alert('Google Authentication Triggered.')}
                      className="flex items-center justify-center gap-2 py-2.5 bg-[#070708] hover:bg-[#0E0E10] border border-[#1F1F23] text-xs font-bold text-white rounded-xl transition-all cursor-pointer hover:border-[#3A3A40]"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" className="mr-0.5">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                      </svg>
                      Google
                    </button>
                  </div>
                </div>
              </div>

                {/* Footer links */}
                <div className="flex justify-between text-[10px] text-[#A1A1AA] pt-4 border-t border-[#1F1F23]/60 mt-4">
                  <button type="button" onClick={() => alert('Recovery key sent.')} className="hover:text-white transition-all bg-transparent border-none cursor-pointer">
                    Forgot Password?
                  </button>
                  <button type="button" onClick={() => { window.location.hash = '#discussions'; }} className="hover:text-white transition-all bg-transparent border-none cursor-pointer">
                    Return to Lobby
                  </button>
                </div>
              </div>
            </div>

            {/* ─── BACK SIDE: REGISTER ─── */}
            <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <div className="w-full h-full bg-[#0F0F11]/95 p-8 md:p-16 flex flex-col justify-between shadow-2xl relative overflow-y-auto custom-scrollbar">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-40" />

                <div className="max-w-[420px] mx-auto w-full my-auto space-y-6">
                  {/* Header */}
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-[9px] font-black tracking-widest text-emerald-400 uppercase drop-shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                      <Shield size={12} className="text-emerald-400" />
                      NexusCode Registration
                    </div>
                    <h2 className="text-3xl font-black text-white tracking-tight">Register Key</h2>
                    <p className="text-xs text-[#A1A1AA]">
                      Already registered?{' '}
                      <button 
                        type="button"
                        onClick={() => setIsFlipped(false)}
                        className="text-emerald-400 font-bold hover:underline cursor-pointer bg-transparent border-none"
                      >
                        Authenticate Key
                      </button>
                    </p>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-[#1F1F23] h-1 rounded-full overflow-hidden mt-4">
                    <div 
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: regStep === 1 ? '50%' : '100%' }}
                    />
                  </div>

                  {/* Form */}
                  <form onSubmit={handleRegisterSubmit} className="space-y-3.5 overflow-y-auto pr-1 custom-scrollbar">
                    {regStep === 1 ? (
                      <div className="space-y-3 animate-fadeIn">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">Full Name</label>
                            <input
                              type="text"
                              placeholder="John Doe"
                              value={regName}
                              onChange={(e) => setRegName(e.target.value)}
                              required
                              className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">Username</label>
                            <input
                              type="text"
                              placeholder="john_doe"
                              value={regUsername}
                              onChange={(e) => setRegUsername(e.target.value)}
                              required
                              className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">Email Address</label>
                          <input
                            type="email"
                            placeholder="john@example.com"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            required
                            className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">Password</label>
                            <input
                              type="password"
                              placeholder="••••••"
                              value={regPassword}
                              onChange={(e) => setRegPassword(e.target.value)}
                              required
                              className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">Confirm</label>
                            <input
                              type="password"
                              placeholder="••••••"
                              value={regConfirmPassword}
                              onChange={(e) => setRegConfirmPassword(e.target.value)}
                              required
                              className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                            />
                          </div>
                        </div>

                        {regPassword && (
                          <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-xl grid grid-cols-2 gap-2 text-[9px] font-mono text-[#A1A1AA]">
                            <div className="flex items-center gap-1">
                              {checks.length ? <span className="text-emerald-500">✓</span> : <span className="text-rose-500">✗</span>}
                              <span className={checks.length ? 'text-white' : ''}>Min 6 Chars</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {checks.hasNumber ? <span className="text-emerald-500">✓</span> : <span className="text-rose-500">✗</span>}
                              <span className={checks.hasNumber ? 'text-white' : ''}>Has Number</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {checks.hasUpper ? <span className="text-emerald-500">✓</span> : <span className="text-rose-500">✗</span>}
                              <span className={checks.hasUpper ? 'text-white' : ''}>Has Upper</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {checks.match ? <span className="text-emerald-500">✓</span> : <span className="text-rose-500">✗</span>}
                              <span className={checks.match ? 'text-white' : ''}>Match</span>
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          disabled={!isStep1Valid}
                          onClick={() => setRegStep(2)}
                          className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            isStep1Valid ? 'bg-emerald-500 text-white' : 'bg-transparent border border-[#1F1F23] text-[#52525B] cursor-not-allowed'
                          }`}
                        >
                          <span>Continue Setup</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4.5 animate-fadeIn pt-1">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">School / Affiliation</label>
                          <input
                            type="text"
                            placeholder="Stanford University"
                            value={regSchool}
                            onChange={(e) => setRegSchool(e.target.value)}
                            className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">Interface Language</label>
                          <select
                            value={regLang}
                            onChange={(e) => setRegLang(e.target.value)}
                            className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500 font-mono cursor-pointer"
                          >
                            <option value="en-US" className="bg-[#0F0F11]">English (en-US)</option>
                            <option value="zh-CN" className="bg-[#0F0F11]">简体中文 (zh-CN)</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-sans">Human Decryptor Check</label>
                          <div className="relative w-full h-11 bg-[#070708] border border-[#1F1F23] rounded-xl flex items-center px-1">
                            <motion.div
                              drag="x"
                              dragConstraints={{ left: 0, right: 180 }}
                              dragElastic={0.15}
                              onDrag={handleSliderDrag}
                              className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-grab active:cursor-grabbing text-white transition-colors duration-300 ${
                                sliderUnlocked ? 'bg-emerald-500' : 'bg-indigo-600'
                              }`}
                            >
                              {sliderUnlocked ? <Check size={14} /> : <ArrowRight size={14} className="animate-pulse" />}
                            </motion.div>
                            
                            <span className="absolute left-14 text-[9px] uppercase font-black text-[#52525B] tracking-widest font-mono pointer-events-none select-none">
                              {sliderUnlocked ? 'Decrypted Matrix ✓' : 'Slide to Decrypt'}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setRegStep(1)}
                            className="flex-1 py-3 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-bold text-white rounded-xl transition-all cursor-pointer"
                          >
                            Back
                        </button>
                          <button
                            type="submit"
                            disabled={!sliderUnlocked || loading}
                            className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                              sliderUnlocked && !loading ? 'bg-emerald-500 text-white' : 'bg-transparent border border-[#1F1F23] text-[#52525B] cursor-not-allowed'
                            }`}
                          >
                            {loading ? (
                              <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <span>Finish Port</span>
                                <Check size={13} />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </form>
                </div>

                {/* Footer links */}
                <div className="flex justify-between text-[10px] text-[#A1A1AA] pt-4 border-t border-[#1F1F23]/60 mt-4 max-w-[420px] mx-auto w-full">
                  <button type="button" onClick={() => alert('Recovery key sent.')} className="hover:text-white transition-all bg-transparent border-none cursor-pointer font-sans">
                    Forgot Password?
                  </button>
                  <button type="button" onClick={() => { window.location.hash = '#discussions'; }} className="hover:text-white transition-all bg-transparent border-none cursor-pointer font-sans">
                    Return to Lobby
                  </button>
                </div>
              </div>
            </div>

          </motion.div>
        </div>

      {/* RIGHT HALF: CHARACTER CODER SILHOUETTE CANVAS (FILLS ENTIRE RIGHT PANEL) */}
      <div className="w-full md:w-1/2 h-full hidden md:flex items-center justify-center bg-[#050506] border-l border-[#1F1F23]/60 overflow-hidden relative">
        <div className="absolute inset-0 bg-radial-gradient from-indigo-500/[0.03] via-transparent to-transparent pointer-events-none" />
        
        <div className="w-full h-full flex flex-col justify-center items-center font-mono text-[9px] leading-[10px] tracking-[1.5px] select-none text-center whitespace-pre overflow-hidden">
          <div className="scale-95 lg:scale-100 transition-transform">
            {renderCharacterGrid()}
          </div>
        </div>

        {/* ASCII Matrix Badge overlay */}
        <div className="absolute bottom-6 right-8 px-3 py-1 rounded bg-[#09090B]/80 border border-[#1F1F23] text-[8px] tracking-widest text-[#52525B] uppercase font-mono z-10">
          Interactive Hologram Matrix
        </div>
      </div>

      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(99, 102, 241, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.05) 1px, transparent 1px);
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
