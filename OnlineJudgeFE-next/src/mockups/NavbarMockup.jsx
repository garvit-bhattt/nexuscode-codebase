import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Flame, ChevronDown, User, Settings, LogOut, Menu, X, MessageSquare, Trophy, ShieldAlert, Heart, Play } from 'lucide-react';

export default function NavbarMockup() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const spotlightRef = useRef(null);
  const containerRef = useRef(null);

  // Notifications data
  const notifications = [
    { id: 1, text: "Contest 'ByteForge #12' starts in 15 minutes!", time: "5m ago", type: "contest" },
    { id: 2, text: "Your solution to 'Min Stack' passed all testcases.", time: "2h ago", type: "success" },
    { id: 3, text: "anant_pandey mentioned you in a discussion thread.", time: "1d ago", type: "mention" },
  ];

  const handleMouseMove = (e) => {
    if (!spotlightRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.left = `${x - 300}px`;
    spotlightRef.current.style.top = `${y - 300}px`;
  };

  // Close dropdowns on click outside
  useEffect(() => {
    const handleOutsideClick = () => {
      setShowProfileDropdown(false);
      setShowNotificationDropdown(false);
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col overflow-hidden relative font-sans select-none"
    >
      {/* Background grids and grain noise */}
      <div className="absolute inset-0 bg-grid opacity-[0.04] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-noise opacity-[0.05] pointer-events-none z-0" />

      {/* Ambient background nebulae */}
      <motion.div 
        animate={{
          x: [0, 30, -30, 0],
          y: [0, -20, 30, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-rose-950/15 blur-[120px] pointer-events-none z-0" 
      />
      <motion.div 
        animate={{
          x: [0, -40, 20, 0],
          y: [0, 30, -30, 0],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-15%] right-[-15%] w-[600px] h-[600px] rounded-full bg-emerald-950/20 blur-[130px] pointer-events-none z-0" 
      />

      {/* Mouse spotlight glow */}
      <div 
        ref={spotlightRef}
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/5 via-transparent to-transparent blur-[120px] transition-all duration-200 z-0"
        style={{
          width: '600px',
          height: '600px',
          left: '-9999px',
          top: '-9999px',
        }}
      />

      {/* STATE CONTROL TOGGLE PANEL */}
      <div className="z-20 bg-[#0E0E11]/90 border border-zinc-800/80 rounded-xl p-4 m-6 max-w-sm self-center shadow-2xl backdrop-blur-md">
        <h3 className="text-xs uppercase font-mono font-bold tracking-widest text-zinc-500 mb-2">Navbar Controller Panel</h3>
        <p className="text-xs text-zinc-400 mb-3 leading-relaxed">
          Toggle the session state below to preview how the navbar switches dynamically between guest (logged-out) and user (logged-in) UI layouts.
        </p>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsLoggedIn(false)}
            className={`flex-1 text-xs py-2 px-3 rounded-lg font-mono font-bold border transition-all ${
              !isLoggedIn 
                ? 'bg-zinc-850 border-[#F97316]/40 text-[#F97316] shadow-lg shadow-[#F97316]/5' 
                : 'bg-transparent border-zinc-850 text-zinc-400 hover:text-white'
            }`}
          >
            Logged Out
          </button>
          <button 
            onClick={() => setIsLoggedIn(true)}
            className={`flex-1 text-xs py-2 px-3 rounded-lg font-mono font-bold border transition-all ${
              isLoggedIn 
                ? 'bg-zinc-850 border-[#F97316]/40 text-[#F97316] shadow-lg shadow-[#F97316]/5' 
                : 'bg-transparent border-zinc-850 text-zinc-400 hover:text-white'
            }`}
          >
            Logged In
          </button>
        </div>
      </div>

      {/* ==================== THE NAVBAR COMPONENT PREVIEW ==================== */}
      <div className="w-full px-6 z-10">
        <header className="w-full max-w-7xl mx-auto h-[56px] bg-[#09090B]/90 border border-zinc-800/80 rounded-2xl flex items-center justify-between px-6 backdrop-blur-md shadow-xl transition-all relative">
          
          {/* Left Area: Logo & Navigation */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5 cursor-pointer">
              <div className="w-7 h-7 rounded-[8px] bg-gradient-to-tr from-[#EA580C] to-[#F97316] flex items-center justify-center text-white text-base font-black shadow-lg shadow-orange-500/10">
                N
              </div>
              <span className="text-base font-black text-white tracking-tight leading-none">
                Nexus<span className="text-[#F97316]">Code</span>
              </span>
            </div>

            {/* Nav Menu Links */}
            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-zinc-400">
              <span className="hover:text-white cursor-pointer transition-colors relative py-1">
                Problems
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#F97316] scale-x-0 transition-transform origin-left" />
              </span>
              <span className="hover:text-white cursor-pointer transition-colors relative py-1">
                Contests
              </span>
              <span className="hover:text-white cursor-pointer transition-colors relative py-1">
                Discussions
              </span>
              <span className="hover:text-white cursor-pointer transition-colors relative py-1">
                Leaderboard
              </span>
            </nav>
          </div>

          {/* Right Area: Session State Dependent */}
          <div className="flex items-center gap-4">
            <AnimatePresence mode="wait">
              {!isLoggedIn ? (
                // Guest / Logged Out UI
                <motion.div 
                  key="logged-out"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-3.5"
                >
                  <button className="text-xs font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer px-1 py-1">
                    Sign In
                  </button>
                  <button className="text-xs font-bold text-white bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/15 transition-all px-4 py-2 rounded-xl cursor-pointer shadow-md">
                    Register
                  </button>
                </motion.div>
              ) : (
                // Authenticated / Logged In UI
                <motion.div 
                  key="logged-in"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-4 md:gap-5"
                >
                  {/* Streak widget */}
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/5 border border-orange-500/15 text-[#F97316] text-xs font-bold font-mono">
                    <Flame size={14} className="fill-[#F97316]" />
                    <span>12</span>
                  </div>

                  {/* Notifications bell */}
                  <div className="relative">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowNotificationDropdown(!showNotificationDropdown);
                        setShowProfileDropdown(false);
                      }}
                      className="p-2 border border-zinc-800/80 bg-zinc-900/30 hover:bg-zinc-900/80 rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer relative"
                    >
                      <Bell size={15} />
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EA580C] animate-pulse" />
                    </button>

                    {/* Notifications Dropdown */}
                    <AnimatePresence>
                      {showNotificationDropdown && (
                        <motion.div 
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.96 }}
                          className="absolute right-0 top-11 w-80 bg-[#0F0F12] border border-zinc-850 rounded-2xl shadow-2xl p-3 z-50 flex flex-col gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-between items-center px-1 pb-1.5 border-b border-zinc-900">
                            <span className="text-[10px] uppercase font-bold text-zinc-500 font-mono">Notifications</span>
                            <span className="text-[9px] text-[#F97316] font-bold font-mono cursor-pointer hover:underline">Mark all read</span>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            {notifications.map((n) => (
                              <div key={n.id} className="p-2.5 rounded-xl border border-zinc-900/50 hover:bg-zinc-900/40 cursor-pointer transition-colors text-left flex flex-col gap-1">
                                <p className="text-[11px] text-zinc-300 leading-normal">{n.text}</p>
                                <span className="text-[8px] font-mono text-zinc-500">{n.time}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="h-5 w-[1px] bg-zinc-800" />

                  {/* Profile section with avatar & dropdown trigger */}
                  <div className="relative">
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowProfileDropdown(!showProfileDropdown);
                        setShowNotificationDropdown(false);
                      }}
                      className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border border-zinc-800/80 bg-zinc-900/30 hover:bg-zinc-900/80 cursor-pointer transition-all"
                    >
                      <div className="w-6 h-6 rounded-lg bg-[#F97316] flex items-center justify-center text-xs font-bold text-white leading-none">
                        AP
                      </div>
                      <span className="hidden sm:inline text-xs font-bold text-zinc-200">
                        anant_pandey
                      </span>
                      <ChevronDown size={12} className={`text-zinc-500 transition-transform ${showProfileDropdown ? 'rotate-180' : ''}`} />
                    </div>

                    {/* Profile Dropdown Menu */}
                    <AnimatePresence>
                      {showProfileDropdown && (
                        <motion.div 
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.96 }}
                          className="absolute right-0 top-11 w-48 bg-[#0F0F12] border border-zinc-850 rounded-2xl shadow-2xl p-1.5 z-50 flex flex-col gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="px-3 py-2 text-left border-b border-zinc-900 mb-1">
                            <p className="text-[10px] text-zinc-500 font-mono uppercase font-bold">Session Account</p>
                            <p className="text-xs font-bold text-white truncate">Anant Pandey</p>
                          </div>
                          {[
                            { name: 'My Profile', icon: User, path: '#profile' },
                            { name: 'Dashboard', icon: Trophy, path: '#dashboard' },
                            { name: 'Settings', icon: Settings, path: '#settings' },
                          ].map((item, idx) => (
                            <div 
                              key={idx}
                              onClick={() => {
                                window.location.hash = item.path;
                                setShowProfileDropdown(false);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-zinc-400 hover:bg-zinc-900/60 hover:text-white cursor-pointer transition-colors"
                            >
                              <item.icon size={13} />
                              {item.name}
                            </div>
                          ))}
                          <div className="w-full border-t border-zinc-900 my-1" />
                          <button 
                            onClick={() => {
                              setIsLoggedIn(false);
                              setShowProfileDropdown(false);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-rose-500 hover:bg-rose-500/5 cursor-pointer transition-colors"
                          >
                            <LogOut size={13} />
                            Log Out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </header>
      </div>

      {/* MOCK PAGE PREVIEW BACKGROUND FILLER */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 z-10 flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md bg-[#0F0F12]/40 border border-zinc-900/60 rounded-3xl p-8 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800/80 flex items-center justify-center text-[#F97316] mx-auto">
            <Play size={20} className="fill-[#F97316]/10" />
          </div>
          <h2 className="text-lg font-black text-white tracking-tight">Main Platform Navbar</h2>
          <p className="text-xs text-zinc-500 leading-relaxed">
            The navbar adapts dynamically depending on whether a student session is active. It supports interactive click triggers for the profile actions and recent notifications.
          </p>
        </div>
      </div>

      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(249, 115, 22, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249, 115, 22, 0.04) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .bg-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }
      `}</style>
    </div>
  );
}
