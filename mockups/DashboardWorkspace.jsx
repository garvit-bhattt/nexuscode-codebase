import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Cpu, Award, Zap, GitCommit, BarChart3, Database, Network, Code, FileCode, CheckCircle, Globe, Play } from 'lucide-react';

const SUBMISSIONS_CONSTELLATION = [
  { id: 1, name: 'Min Stack', x: 80, y: 100, category: 'DSA', difficulty: 'Medium', accuracy: '84%', time: '12ms', color: '#10B981', status: 'Accepted' },
  { id: 2, name: 'LRU Page Replacement', x: 190, y: 70, category: 'OS', difficulty: 'Medium', accuracy: '89%', time: '18ms', color: '#10B981', status: 'Accepted' },
  { id: 3, name: 'TCP 3-Way Handshake', x: 300, y: 130, category: 'CN', difficulty: 'Easy', accuracy: '95%', time: '6ms', color: '#10B981', status: 'Accepted' },
  { id: 4, name: 'Two Sum', x: 100, y: 220, category: 'DSA', difficulty: 'Easy', accuracy: '96%', time: '4ms', color: '#10B981', status: 'Accepted' },
  { id: 5, name: 'Average Time of Process', x: 230, y: 250, category: 'SQL', difficulty: 'Medium', accuracy: '79%', time: '16ms', color: '#10B981', status: 'Accepted' },
  { id: 6, name: 'Design TinyURL', x: 330, y: 360, category: 'HLD', difficulty: 'Hard', accuracy: '65%', time: '42ms', color: '#F59E0B', status: 'Pending Review' },
  { id: 7, name: 'Design Parking Lot UML', x: 140, y: 390, category: 'LLD', difficulty: 'Medium', accuracy: '82%', time: '30ms', color: '#10B981', status: 'Accepted' },
  { id: 8, name: 'Microservice Gateway', x: 240, y: 440, category: 'HLD', difficulty: 'Hard', accuracy: '74%', time: '35ms', color: '#EF4444', status: 'Failed: Memory Limit' },
];

const CONSTELLATION_LINKS = [
  { from: 1, to: 4 },
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
  { from: 5, to: 6 },
  { from: 5, to: 7 },
  { from: 7, to: 8 },
];

const MOCK_TELEM_EVENTS = [
  "GRADER: Fetching test cases for 'LRU Page Replacement'...",
  "DOCKER: Spawning sandbox jail environment, image: node:20-alpine",
  "SANDBOX: Running user submission script...",
  "GRADER: Test case 1/32 passed (1ms)",
  "GRADER: Test case 15/32 passed (3ms)...",
  "GRADER: Test case 32/32 passed. Accepted (Execution Time: 12ms)",
  "SYSTEM: Syncing session metrics with Supabase database...",
  "COMPILER: Testing 'Microservice Gateway' Java source...",
  "DOCKER: Spawning secure sandboxed container...",
  "SANDBOX: Execution timed out at test case 4/18 (Memory Limit Exceeded)",
  "GRADER: Code execution failed. Diagnostic code: SIGKILL",
  "AI_VIVAS: Diagnostic audit for Session #42 completed successfully",
  "SYSTEM: Database connection pool healthy (12 active clients)",
  "CONTROLLER: Real-time leaderboard re-calculation triggered",
  "GRADER: Submission queue check: 0 pending tasks"
];

export default function DashboardWorkspace() {
  const [activeStar, setActiveStar] = useState(null);
  const [telemetryLogs, setTelemetryLogs] = useState([
    "SYSTEM: Command Center Initialized...",
    "GRADER: Ready for incoming problem submissions."
  ]);
  const [activeTab, setActiveTab] = useState('overview');
  const [mousePos, setMousePos] = useState({ x: 600, y: 400 });
  const containerRef = useRef(null);
  const terminalEndRef = useRef(null);

  // Append compiler telemetry events in background loop
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      const timestamp = new Date().toLocaleTimeString();
      const newEvent = `[${timestamp}] ${MOCK_TELEM_EVENTS[index % MOCK_TELEM_EVENTS.length]}`;
      setTelemetryLogs(prev => [...prev.slice(-30), newEvent]); // Keep last 30 logs
      index++;
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll telemetry log to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [telemetryLogs]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col justify-between overflow-hidden relative font-sans select-none"
    >
      {/* 1. Grid backdrop */}
      <div className="absolute inset-0 bg-grid opacity-[0.04] pointer-events-none z-0" />
      
      {/* 2. Premium Noise Texture Overlay */}
      <div className="absolute inset-0 bg-noise opacity-[0.05] pointer-events-none z-0" />

      {/* 3. Ambient Glowing Blobs */}
      <motion.div 
        animate={{
          x: [0, 50, -30, 0],
          y: [0, -40, 50, 0],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-15%] left-[-15%] w-[600px] h-[600px] rounded-full bg-rose-950/20 blur-[130px] pointer-events-none z-0" 
      />
      
      <motion.div 
        animate={{
          x: [0, -60, 40, 0],
          y: [0, 50, -50, 0],
        }}
        transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-20%] right-[-20%] w-[700px] h-[700px] rounded-full bg-emerald-950/25 blur-[140px] pointer-events-none z-0" 
      />

      {/* 4. Mouse spotlight glow */}
      <div 
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/5 via-transparent to-transparent blur-[120px] transition-all duration-200 z-0"
        style={{
          width: '650px',
          height: '650px',
          left: `${mousePos.x - 325}px`,
          top: `${mousePos.y - 325}px`,
        }}
      />

      {/* MAIN VIEWPORT LAYOUT */}
      <div className="flex-1 flex flex-col md:flex-row p-6 gap-6 overflow-hidden relative z-10">
        
        {/* ==================== LEFT PANEL: DEVELOPER CORE & REACTOR ==================== */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full md:w-[28%] bg-[#0B0B0D]/90 border border-zinc-800/80 rounded-[24px] p-6 flex flex-col justify-between backdrop-blur-md shadow-2xl relative overflow-hidden"
        >
          {/* Top header */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F97316]/10 border border-[#F97316]/20 flex items-center justify-center text-[#F97316] font-bold">
                AN
              </div>
              <div>
                <h3 className="text-sm font-black text-white leading-none">anant_pandey</h3>
                <span className="text-[10px] text-zinc-500 uppercase font-mono tracking-wider">Level 58 Quantum Specialist</span>
              </div>
            </div>

            {/* Circular Reactor Core progression gauge */}
            <div className="flex justify-center py-4 relative group">
              <div className="relative w-40 h-40 flex items-center justify-center">
                
                {/* SVG Progress Ring */}
                <svg className="w-full h-full transform -rotate-90">
                  {/* Background loop */}
                  <circle cx="80" cy="80" r="70" stroke="#18181B" strokeWidth="6" fill="transparent" />
                  {/* Glowing progress layer */}
                  <motion.circle 
                    cx="80" cy="80" r="70" 
                    stroke="#F97316" strokeWidth="6" 
                    fill="transparent"
                    strokeDasharray={440}
                    initial={{ strokeDashoffset: 440 }}
                    animate={{ strokeDashoffset: 440 - (440 * 0.78) }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    strokeLinecap="round"
                    style={{ filter: 'drop-shadow(0 0 6px rgba(249, 115, 22, 0.4))' }}
                  />
                </svg>

                {/* Core statistics text inside circular Reactor */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <motion.span 
                    animate={{ scale: [1, 1.03, 1], opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="text-3xl font-black text-white leading-none tracking-tighter"
                  >
                    78%
                  </motion.span>
                  <span className="text-[8px] uppercase text-[#F97316] tracking-widest font-mono font-bold mt-1">Reactor Sync</span>
                </div>
              </div>
            </div>

            {/* Diagnostic Metrics logs */}
            <div className="bg-[#050507] border border-zinc-800/80 rounded-xl p-4 space-y-2.5 font-mono text-xs">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                <span>Diagnostic Monitor</span>
                <span className="text-emerald-500 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Solved Modules:</span>
                <span className="text-white font-bold">482 / 800</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Execution Efficiency:</span>
                <span className="text-white font-bold">92.4%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Consecutive Days:</span>
                <span className="text-[#F97316] font-bold">12 Days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Global Standings:</span>
                <span className="text-white font-bold">Top 1.2%</span>
              </div>
            </div>
          </div>

          {/* Bottom badges display */}
          <div className="space-y-3 pt-6 border-t border-zinc-900/60 mt-6">
            <h4 className="text-[10px] uppercase text-zinc-500 tracking-wider font-mono font-bold">Unlocked Tech Nodes</h4>
            <div className="grid grid-cols-4 gap-2">
              {[
                { name: 'Algorithmic Mastery', icon: Code, color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' },
                { name: 'System Design', icon: Cpu, color: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5' },
                { name: 'Networking Logic', icon: Network, color: 'text-[#F97316] border-[#F97316]/20 bg-[#F97316]/5' },
                { name: 'Database Querying', icon: Database, color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' }
              ].map((badge, i) => (
                <div 
                  key={i} 
                  title={badge.name}
                  className={`aspect-square border rounded-xl flex items-center justify-center cursor-help transition-all duration-200 hover:scale-105 ${badge.color}`}
                >
                  <badge.icon size={18} />
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ==================== CENTER PANEL: CONSTELLATION SUBMISSIONS MAP ==================== */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
          className="flex-1 bg-[#0B0B0D]/90 border border-zinc-800/80 rounded-[24px] p-6 flex flex-col justify-between backdrop-blur-md shadow-2xl relative overflow-hidden"
        >
          {/* Header */}
          <div className="flex justify-between items-center z-10">
            <div>
              <h3 className="text-sm font-black text-white leading-none">Submissions Constellation</h3>
              <p className="text-[10px] text-zinc-500 mt-1">Hover over glowing problem stars to pull detail hologram data overlays</p>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#050507] border border-zinc-800 text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
              <span>Interactive Starfield</span>
            </div>
          </div>

          {/* Interactive SVG Starfield Area */}
          <div className="flex-1 relative flex items-center justify-center my-4 overflow-hidden border border-zinc-900 bg-[#040405] rounded-2xl">
            
            {/* SVG Canvas draws connection lines first, then nodes */}
            <svg className="absolute inset-0 w-full h-full">
              
              {/* Star constellation connecting lines */}
              {CONSTELLATION_LINKS.map((link, idx) => {
                const fromStar = SUBMISSIONS_CONSTELLATION.find(s => s.id === link.from);
                const toStar = SUBMISSIONS_CONSTELLATION.find(s => s.id === link.to);
                if (!fromStar || !toStar) return null;
                return (
                  <line 
                    key={idx}
                    x1={`${(fromStar.x / 400) * 100}%`} 
                    y1={`${(fromStar.y / 500) * 100}%`}
                    x2={`${(toStar.x / 400) * 100}%`} 
                    y2={`${(toStar.y / 500) * 100}%`}
                    stroke="#1E1E24"
                    strokeWidth="1.5"
                  />
                );
              })}

              {/* Glowing star nodes */}
              {SUBMISSIONS_CONSTELLATION.map((star) => (
                <g key={star.id} className="cursor-pointer">
                  {/* Ambient Glow Aura */}
                  <circle 
                    cx={`${(star.x / 400) * 100}%`} 
                    cy={`${(star.y / 500) * 100}%`} 
                    r="9"
                    fill={star.color}
                    opacity="0.12"
                    className="transition-all duration-300 hover:opacity-30"
                  />
                  {/* Core Star Circle */}
                  <circle 
                    cx={`${(star.x / 400) * 100}%`} 
                    cy={`${(star.y / 500) * 100}%`} 
                    r="4" 
                    fill={star.color} 
                    onMouseEnter={() => setActiveStar(star)}
                    className="transition-all duration-200 hover:r-6"
                    style={{ filter: 'drop-shadow(0 0 5px currentColor)' }}
                  />
                </g>
              ))}
            </svg>

            {/* Hover hologram overlay window */}
            <AnimatePresence>
              {activeStar && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute bottom-4 left-4 right-4 bg-[#09090C]/95 border border-zinc-800/80 backdrop-blur-md rounded-xl p-4 flex justify-between items-center shadow-xl z-20"
                >
                  <div className="space-y-1">
                    <span className="text-[8px] font-black uppercase text-[#F97316] font-mono tracking-widest">{activeStar.category} • {activeStar.difficulty}</span>
                    <h4 className="text-sm font-bold text-white leading-none">{activeStar.name}</h4>
                    <div className="flex gap-4 pt-1 font-mono text-[9px] text-zinc-500">
                      <span>Accuracy: <strong className="text-white">{activeStar.accuracy}</strong></span>
                      <span>Runtime: <strong className="text-white">{activeStar.time}</strong></span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${
                      activeStar.status === 'Accepted' 
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' 
                        : activeStar.status.startsWith('Failed') 
                        ? 'border-rose-500/20 bg-rose-500/10 text-rose-400' 
                        : 'border-amber-500/20 bg-amber-500/10 text-amber-400'
                    }`}>
                      {activeStar.status}
                    </span>
                    <button 
                      onClick={() => alert(`Launching challenge workspace: ${activeStar.name}`)}
                      className="text-[9px] font-bold text-[#F97316] hover:underline flex items-center gap-0.5 bg-transparent border-none cursor-pointer"
                    >
                      Enter Arena &rarr;
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Stats list */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Platform Accuracy', val: '78.4%', change: '+1.5% this week' },
              { label: 'Weekly submissions', val: '184', change: 'Consistent pace' },
              { label: 'Roadmap Progress', val: '64%', change: 'System Design Master' }
            ].map((stat, idx) => (
              <div key={idx} className="bg-[#050507] border border-zinc-800/80 rounded-xl p-3.5 flex flex-col justify-between">
                <span className="text-[8px] uppercase text-zinc-500 font-mono font-bold tracking-wider">{stat.label}</span>
                <span className="text-xl font-black text-white mt-1 leading-none">{stat.val}</span>
                <span className="text-[8px] text-zinc-600 font-mono mt-1 block">{stat.change}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ==================== RIGHT PANEL: TELEMETRY & RATINGS ==================== */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full md:w-[32%] bg-[#0B0B0D]/90 border border-zinc-800/80 rounded-[24px] p-6 flex flex-col justify-between backdrop-blur-md shadow-2xl relative overflow-hidden"
        >
          {/* Contest constellation history (Mini Radar chart) */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black text-white leading-none">Contest Constellation</h3>
                <span className="text-[9px] text-zinc-500 block mt-1 font-mono">Specialist rank: Rating 1842</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold font-mono">+128 points</span>
            </div>

            {/* Glowing Constellation Polygon */}
            <div className="h-36 bg-[#040405] border border-zinc-900 rounded-xl flex items-center justify-center relative overflow-hidden">
              <svg className="w-28 h-28 transform -rotate-30 opacity-70">
                {/* Outer grid ring */}
                <polygon points="50,10 85,30 85,70 50,90 15,70 15,30" stroke="#1F1F23" strokeWidth="1" fill="transparent" />
                <polygon points="50,25 73,38 73,62 50,75 27,62 27,38" stroke="#18181B" strokeWidth="1" fill="transparent" />
                {/* User stats shape */}
                <polygon 
                  points="50,15 82,32 78,65 50,85 22,60 25,35" 
                  stroke="#F97316" 
                  strokeWidth="1.5" 
                  fill="rgba(249, 115, 22, 0.08)" 
                  style={{ filter: 'drop-shadow(0 0 4px rgba(249, 115, 22, 0.3))' }}
                />
              </svg>
              {/* Mini data labels */}
              <span className="absolute top-2 left-4 text-[7px] uppercase font-bold font-mono text-zinc-600">Speed</span>
              <span className="absolute bottom-2 left-4 text-[7px] uppercase font-bold font-mono text-zinc-600">Accuracy</span>
              <span className="absolute top-2 right-4 text-[7px] uppercase font-bold font-mono text-[#F97316]">Consistency</span>
              <span className="absolute bottom-2 right-4 text-[7px] uppercase font-bold font-mono text-zinc-600">Rating</span>
            </div>
          </div>

          {/* Real-time scrolling telemetry terminal feed */}
          <div className="flex-1 flex flex-col justify-between mt-6 min-h-[160px] overflow-hidden relative">
            <h4 className="text-[10px] uppercase text-zinc-500 font-mono font-bold tracking-wider mb-2 flex items-center gap-1.5">
              <Terminal size={12} className="text-[#F97316]" /> Live Compiler Telemetry Logs
            </h4>
            <div className="flex-1 bg-[#040405] border border-zinc-900 rounded-xl p-4 font-mono text-[9px] leading-relaxed text-zinc-400 overflow-y-auto custom-scrollbar flex flex-col gap-1.5 relative h-[180px]">
              {telemetryLogs.map((log, idx) => (
                <div key={idx} className="break-all text-left">
                  {log.includes('Accepted') ? (
                    <span className="text-emerald-400">{log}</span>
                  ) : log.includes('failed') || log.includes('timed out') ? (
                    <span className="text-rose-400">{log}</span>
                  ) : log.includes('COMPILER') ? (
                    <span className="text-cyan-400">{log}</span>
                  ) : (
                    <span>{log}</span>
                  )}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </motion.div>

      </div>

      {/* FOOTER SECTION */}
      <motion.footer 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        className="w-full py-5 text-center text-[10px] text-zinc-600 font-mono z-20 flex-shrink-0 border-t border-zinc-900/50"
      >
        Copyright @nexuscode 2026 | Privacy Policy & Terms of Service
      </motion.footer>

      {/* Styles */}
      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(249, 115, 22, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249, 115, 22, 0.05) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .bg-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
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
        @keyframes pulseSlow {
          0%, 100% { opacity: 0.85; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
        }
        @keyframes pulseSlowReverse {
          0%, 100% { opacity: 1; transform: scale(1.08); }
          50% { opacity: 0.85; transform: scale(1); }
        }
        .animate-pulse-slow {
          animation: pulseSlow 12s ease-in-out infinite;
        }
        .animate-pulse-slow-reverse {
          animation: pulseSlowReverse 14s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
