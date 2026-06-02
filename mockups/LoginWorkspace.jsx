import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, AlertCircle, ArrowRight, User, Lock, Sparkles, Check } from 'lucide-react';

export default function LoginWorkspace() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [tfaRequired, setTfaRequired] = useState(false);
  const [tfaCode, setTfaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Real-time validation checks
  const isUsernameValid = username.length >= 3;
  const isPasswordValid = password.length >= 6;

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!isUsernameValid || !isPasswordValid) return;

    setLoading(true);
    setErrorMsg('');

    // Simulate backend call
    setTimeout(() => {
      setLoading(false);
      // Trigger TFA request for simulation demonstration
      if (username === 'admin' && !tfaRequired) {
        setTfaRequired(true);
      } else if (tfaRequired && tfaCode !== '123456') {
        setErrorMsg('Invalid two-factor authentication code (Use 123456 for demo)');
      } else {
        alert('Successfully logged into NexusCode Arena! Syncing supabase session...');
        window.location.hash = '#discussions';
      }
    }, 1500);
  };

  return (
    <div className="h-full w-full bg-[#030303] text-[#F4F4F5] p-6 flex flex-col justify-center items-center overflow-y-auto select-none relative">
      {/* Dynamic Animated Particles / Grid Overlay */}
      <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-[600px] h-[300px] bg-radial-gradient from-[#6366F1]/5 via-[#06B6D4]/5 to-transparent blur-[100px] pointer-events-none rounded-full" />
      
      {/* Floating Forge Ember Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-indigo-500/10 blur-[1px] animate-float"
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

      {/* Glassmorphic Login Container Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[420px] bg-[#0F0F11]/90 backdrop-blur-2xl border border-[#1F1F23] rounded-3xl p-8 shadow-2xl shadow-indigo-500/5 relative overflow-hidden group"
      >
        {/* Top Accent Light Bar */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#6366F1]/50 to-transparent opacity-80" />
        
        {/* Header Block */}
        <div className="text-center space-y-3 mb-8">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="inline-flex items-center gap-1.5 text-xs font-black tracking-widest text-[#6366F1] uppercase drop-shadow-[0_0_10px_rgba(99,102,241,0.2)]"
          >
            <Shield size={14} className="text-indigo-400" />
            NexusCode Secure
          </motion.div>
          
          <h2 className="text-2xl font-black text-white tracking-tight leading-none">
            Welcome Back
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            New to the arena?{' '}
            <button 
              onClick={() => { window.location.hash = '#register'; }}
              className="text-[#6366F1] font-bold hover:underline cursor-pointer bg-transparent border-none"
            >
              Create Account
            </button>
          </p>
        </div>

        {/* Input Fields Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          
          {/* Error Message Alert */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-500 text-xs flex gap-2 items-center"
              >
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Username/Email Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">
              <label>Username / Email</label>
              {username && (
                <span className={isUsernameValid ? 'text-emerald-500' : 'text-[#52525B]'}>
                  {isUsernameValid ? '✓ Valid' : 'Too Short'}
                </span>
              )}
            </div>
            
            <div className="relative flex items-center">
              <User size={14} className="absolute left-4 text-[#52525B] pointer-events-none" />
              <input
                type="text"
                placeholder="Enter username (e.g. admin)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-11 pr-4 py-3.5 text-xs text-white outline-none focus:border-[#6366F1] focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder-[#3A3A40] font-mono"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">
              <label>Password</label>
              {password && (
                <span className={isPasswordValid ? 'text-emerald-500' : 'text-[#52525B]'}>
                  {isPasswordValid ? '✓ Strength Good' : 'Min 6 Chars'}
                </span>
              )}
            </div>
            
            <div className="relative flex items-center">
              <Lock size={14} className="absolute left-4 text-[#52525B] pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl pl-11 pr-11 py-3.5 text-xs text-white outline-none focus:border-[#6366F1] focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder-[#3A3A40] font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-[#52525B] hover:text-white transition-all bg-transparent border-none cursor-pointer"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Two-Factor Code (Conditional Flow) */}
          <AnimatePresence>
            {tfaRequired && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-1.5 pt-2"
              >
                <div className="flex justify-between items-center text-[10px] uppercase font-bold text-amber-500 tracking-wider">
                  <label>2FA Authentication Code</label>
                  <span>Verification Required</span>
                </div>
                
                <div className="relative flex items-center">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit code (123456)"
                    value={tfaCode}
                    onChange={(e) => setTfaCode(e.target.value)}
                    required
                    className="w-full bg-[#070708] border border-amber-500/30 rounded-xl px-4 py-3.5 text-xs text-white outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-center tracking-widest font-mono font-bold"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 mt-4 ${
              loading 
                ? 'bg-transparent border border-[#1F1F23] text-[#52525B] cursor-not-allowed'
                : 'bg-[#6366F1] hover:bg-[#5254D8] text-white border-transparent shadow-lg shadow-indigo-500/10'
            }`}
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In To Arena</span>
                <ArrowRight size={13} />
              </>
            )}
          </motion.button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6 text-[#3A3A40]">
          <div className="h-[1px] bg-[#1F1F23] flex-1" />
          <span className="text-[10px] uppercase font-bold tracking-wider">Or Continue With</span>
          <div className="h-[1px] bg-[#1F1F23] flex-1" />
        </div>

        {/* OAuth Buttons */}
        <div className="grid grid-cols-2 gap-3.5">
          <motion.button
            whileHover={{ y: -2 }}
            onClick={() => alert('Signing in with GitHub...')}
            className="flex items-center justify-center gap-2 py-3 bg-[#070708] hover:bg-[#0E0E10] border border-[#1F1F23] hover:border-[#3A3A40] text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="mr-0.5">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            GitHub
          </motion.button>
          <motion.button
            whileHover={{ y: -2 }}
            onClick={() => alert('Signing in with Google...')}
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

        {/* Footer Link Options */}
        <div className="flex justify-between text-[10px] text-[#A1A1AA] pt-8 border-t border-[#1F1F23]/60 mt-6">
          <button 
            onClick={() => alert('Reset link transmitted to simulated email inbox')}
            className="hover:text-white transition-all bg-transparent border-none cursor-pointer font-medium"
          >
            Forgot Password?
          </button>
          <button 
            onClick={() => { window.location.hash = '#discussions'; }}
            className="hover:text-white transition-all bg-transparent border-none cursor-pointer font-medium"
          >
            Cancel & Return
          </button>
        </div>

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
            linear-gradient(rgba(99, 102, 241, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.05) 1px, transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>
    </div>
  );
}
