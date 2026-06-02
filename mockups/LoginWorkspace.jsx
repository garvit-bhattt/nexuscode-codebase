import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, AlertCircle, ArrowRight, User, Lock, Sparkles, Check, TerminalSquare, ShieldAlert, Cpu } from 'lucide-react';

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

  // Mouse coords for glow follow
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

  // Cyber Diagnostic Logs
  const [logs, setLogs] = useState([
    '>> SYSTEM: INITIALIZING SECURITY MATRIX HANDSHAKE...',
    '>> CERTIFICATE: SECURE SOCKET AUTHENTICATION LAYER ACTIVE',
    '>> SYSTEM ALGORITHM: ECDSA SHA-256 ACTIVE',
    '>> STATUS: IDLE. AWAITING INCOMING ENCRYPTED CLIENT STREAMS...'
  ]);

  const addLog = (msg) => {
    setLogs(prev => [...prev, `>> ${msg}`].slice(-22));
  };

  // Real-time log capture triggers
  useEffect(() => {
    if (!username) return;
    addLog(`STREAM [IN]: IDENT DETECTED [USER="${username}"]`);
  }, [username]);

  useEffect(() => {
    if (!password) return;
    const masked = '•'.repeat(password.length);
    const entropy = password.length * 6.2;
    addLog(`STREAM [IN]: CRYPTO PASSWORD MASKED [LEN=${password.length}, STREAM="${masked}"]`);
    addLog(`METRIC: ENTROPY COMPLEXITY RATED [SCORE=${entropy.toFixed(1)}/100]`);
  }, [password]);

  useEffect(() => {
    if (!regEmail) return;
    addLog(`STREAM [IN]: REGISTRATION EMAIL STACKED [MAIL="${regEmail}"]`);
  }, [regEmail]);

  useEffect(() => {
    if (isFlipped) {
      addLog(`PORTAL: STATE ROTATION COMPLETED [MODE="REGISTRATION_PORTAL"]`);
    } else {
      addLog(`PORTAL: STATE ROTATION COMPLETED [MODE="CREDENTIAL_PORTAL"]`);
    }
  }, [isFlipped]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (username.length < 3 || password.length < 6) return;

    setLoading(true);
    setErrorMsg('');
    addLog(`SECURITY: SUBMITTING AUTHORIZATION CHALLENGE BLOCK...`);

    setTimeout(() => {
      setLoading(false);
      if (username === 'admin' && !tfaRequired) {
        setTfaRequired(true);
        addLog(`CHALLENGE: 2FA SYSTEM INITIALIZED. TOKEN PACK TRANSMITTED.`);
      } else if (tfaRequired && tfaCode !== '123456') {
        setErrorMsg('Invalid 2FA code (Use 123456 for preview demo)');
        addLog(`SECURITY ALERT: 2FA DECRYPTION CODE INVALID`);
      } else {
        addLog(`ACCESS SYSTEM: GRANTED. TRANSITIONING SECURE SESSION...`);
        alert('Welcome back to NexusCode Arena! Syncing Supabase Session...');
        window.location.hash = '#discussions';
      }
    }, 1500);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!sliderUnlocked) {
      addLog(`SECURITY ERROR: HUMAN DECRYPTOR LOCK BAR NOT CONFIRMED`);
      alert('Please slide the Decryptor lock to the end to confirm human verification.');
      return;
    }
    setLoading(true);
    addLog(`PORTAL: VALIDATING REGISTER SIGN-UP COMPLIANCE MATRIX...`);
    setTimeout(() => {
      setLoading(false);
      addLog(`STATUS: ACCOUNT MATRIX CONSTRUCTED. REDIRECTING TO LOGIN...`);
      alert('Account Matrix created! Flipping back to sign in portal.');
      setIsFlipped(false);
    }, 1500);
  };

  // Slider Drag Check
  const handleSliderDrag = (event, info) => {
    if (info.offset.x >= 170) {
      setSliderUnlocked(true);
      addLog(`HUMAN DECRYPTOR: LOCK DECRYPTION SUCCESSFUL [CODE_VERIFIED]`);
    }
  };

  const checks = {
    length: regPassword.length >= 6,
    hasNumber: /\d/.test(regPassword),
    hasUpper: /[A-Z]/.test(regPassword),
    match: regPassword && regPassword === regConfirmPassword
  };

  const isStep1Valid = regName && regUsername && regEmail.includes('@') && checks.length && checks.match;

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="h-full w-full bg-[#030303] text-[#F4F4F5] p-4 md:p-8 flex items-center justify-center overflow-y-auto select-none relative"
    >
      {/* Cinematic Cyber Background Grid */}
      <div className="absolute inset-0 bg-grid opacity-[0.12] pointer-events-none" />
      
      {/* Interactive Spotlight follows mouse cursor */}
      <div 
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-indigo-500/10 via-transparent to-transparent blur-[120px] transition-all duration-150"
        style={{
          width: '600px',
          height: '600px',
          left: `${mousePos.x - 300}px`,
          top: `${mousePos.y - 300}px`,
        }}
      />
      
      {/* Main split-screen HUD container */}
      <div className="w-full max-w-[940px] grid grid-cols-1 md:grid-cols-2 gap-8 items-center z-10">
        
        {/* LEFT COLUMN: CYBERNETIC DIAGNOSTIC TERMINAL HUD (hidden on mobile/tablet) */}
        <div className="hidden md:flex flex-col h-[580px] bg-[#09090B]/80 backdrop-blur-md border border-[#1F1F23] rounded-3xl p-6 relative overflow-hidden shadow-2xl">
          {/* Header accents */}
          <div className="flex items-center justify-between pb-4 border-b border-[#1F1F23] mb-4">
            <div className="flex items-center gap-2">
              <Cpu size={15} className="text-indigo-400 animate-pulse" />
              <span className="text-[10px] uppercase font-black tracking-widest text-[#E4E4E7] font-mono">
                NexusCode Diagnostics HUD v3.0
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[9px] font-bold text-emerald-500 uppercase font-mono">Matrix Connected</span>
            </div>
          </div>

          {/* ASCII Matrix Logo */}
          <pre className="text-[8px] leading-tight text-indigo-400/60 font-mono select-none">
{`   _  ___________  ____  __________  ____  ______ 
  / |/ / __/ __/ |/ / / / / __/ ___/ / __ \\/ __/ 
 /    / _/_\\ \\/    / /_/ / _// /__  / /_/ / _/   
/_/|_/___/___/_/|_/\\____/___/\\___/  \\____/___/   
          [ SECURITY VERIFICATION LAYER ]`}
          </pre>

          {/* Diagnostics Logs stream */}
          <div className="flex-1 overflow-y-auto mt-6 space-y-2 font-mono text-[10px] text-[#A1A1AA] leading-relaxed custom-scrollbar">
            {logs.map((log, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`border-l-2 pl-2 ${
                  log.includes('ACCESS SYSTEM: GRANTED') ? 'border-emerald-500 text-emerald-400 font-bold' :
                  log.includes('ALERT') || log.includes('ERROR') ? 'border-rose-500 text-rose-400 font-bold' :
                  log.includes('HUMAN DECRYPTOR') ? 'border-amber-500 text-amber-400 font-bold' : 'border-[#1F1F23]'
                }`}
              >
                {log}
              </motion.div>
            ))}
          </div>

          {/* Matrix Footer stats */}
          <div className="pt-4 border-t border-[#1F1F23] mt-4 flex justify-between items-center text-[9px] text-[#52525B] font-mono">
            <span>PACKETS_OUT: 104.2kb</span>
            <span>PING: 14ms</span>
            <span>CIPHER: AES-GCM-256</span>
          </div>
        </div>

        {/* RIGHT COLUMN: 3D CARD FLIP VIEWPORT */}
        <div className="flex items-center justify-center [perspective:1200px]">
          <motion.div
            className="w-full max-w-[420px] h-[580px] relative [transform-style:preserve-3d]"
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            
            {/* ──────── FRONT FACE: LOGIN PORTAL ──────── */}
            <div className="absolute inset-0 w-full h-full [backface-visibility:hidden]">
              <div className="w-full h-full bg-[#0F0F11]/90 backdrop-blur-2xl border border-[#1F1F23] rounded-3xl p-8 flex flex-col justify-between shadow-2xl relative group overflow-hidden">
                {/* Border glowing beam */}
                <div className="absolute inset-0 border border-transparent rounded-3xl pointer-events-none group-hover:border-indigo-500/10 transition-colors" />
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-40" />

                {/* Form Header */}
                <div className="text-center space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[9px] font-black tracking-widest text-[#6366F1] uppercase drop-shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                    <Shield size={12} className="text-indigo-400" />
                    NexusCode Access
                  </div>
                  <h2 className="text-2xl font-black text-white tracking-tight leading-none">Welcome Back</h2>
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

                {/* Login Inputs Form */}
                <form onSubmit={handleLoginSubmit} className="space-y-4 flex-1 mt-6">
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

                  {/* Input Username */}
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
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9.5 pr-4 py-3 text-xs text-white outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-indigo-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>

                  {/* Input Password */}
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
                        className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-9.5 pr-10 py-3 text-xs text-white outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-indigo-500/10 transition-all font-mono"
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

                  {/* Interactive 2FA Slide-In */}
                  <AnimatePresence>
                    {tfaRequired && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-1.5 pt-2"
                      >
                        <label className="text-[9px] uppercase font-bold text-amber-500 tracking-wider block">Authentication Code (2FA)</label>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="Enter 2FA (123456)"
                          value={tfaCode}
                          onChange={(e) => setTfaCode(e.target.value)}
                          required
                          className="w-full bg-[#070708] border border-amber-500/30 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500 text-center tracking-widest font-mono font-bold"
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
                        : 'bg-[#6366F1] hover:bg-[#5254D8] text-white'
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

                {/* Social Login Auth Row */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-[#3A3A40]">
                    <div className="h-[1px] bg-[#1F1F23] flex-1" />
                    <span className="text-[9px] uppercase font-bold tracking-wider font-mono">Federated Keys</span>
                    <div className="h-[1px] bg-[#1F1F23] flex-1" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => { addLog('OAUTH: SENDING PROTOCOL REQUEST [GIT]'); alert('Simulating GitHub authentication OAuth callback...'); }}
                      className="flex items-center justify-center gap-2 py-2.5 bg-[#070708] hover:bg-[#0E0E10] border border-[#1F1F23] text-xs font-bold text-white rounded-xl transition-all cursor-pointer hover:border-[#3A3A40]"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                      GitHub
                    </button>
                    <button
                      onClick={() => { addLog('OAUTH: SENDING PROTOCOL REQUEST [GOOGLE]'); alert('Simulating Google authentication OAuth callback...'); }}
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

                {/* Card footer links */}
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

            {/* ──────── BACK FACE: REGISTER PORTAL ──────── */}
            <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <div className="w-full h-full bg-[#0F0F11]/90 backdrop-blur-2xl border border-[#1F1F23] rounded-3xl p-8 flex flex-col justify-between shadow-2xl relative group overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-40" />

                {/* Form Header */}
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-[9px] font-black tracking-widest text-emerald-400 uppercase drop-shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                    <Shield size={12} className="text-emerald-400" />
                    NexusCode Registration
                  </div>
                  <h2 className="text-2xl font-black text-white tracking-tight leading-none">Register Portal</h2>
                  <p className="text-xs text-[#A1A1AA]">
                    Identity registered?{' '}
                    <button 
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      className="text-emerald-400 font-bold hover:underline cursor-pointer bg-transparent border-none"
                    >
                      Authenticate Key
                    </button>
                  </p>
                </div>

                {/* Progress bar indicator */}
                <div className="w-full bg-[#1F1F23] h-1 rounded-full overflow-hidden mt-4">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: regStep === 1 ? '50%' : '100%' }}
                  />
                </div>

                {/* Multi-step Registration Form */}
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5 flex-1 mt-4 overflow-y-auto pr-1 custom-scrollbar">
                  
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

                      {/* Real-time Checklist */}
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
                        <span>Continue Matrix</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4.5 animate-fadeIn pt-2">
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

                      {/* Interactive Human drag-to-verify slider */}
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
                          className="flex-1 py-3 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-bold text-white rounded-xl transition-all cursor-pointer text-center"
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
            </div>

          </motion.div>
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
