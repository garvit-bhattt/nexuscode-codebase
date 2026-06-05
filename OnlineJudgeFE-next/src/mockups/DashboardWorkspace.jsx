import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Zap, BarChart3, Database, Network, Code, FileCode, CheckCircle, XCircle, AlertTriangle, ArrowUpRight, Flame, Trophy, Calendar, Cpu } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const RECENT_SUBMISSIONS = [
  { id: 1, problem: 'Min Stack', status: 'Accepted', lang: 'C++', runtime: '12ms', time: '2 hours ago', difficulty: 'Medium', statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { id: 2, problem: 'LRU Page Replacement', status: 'Accepted', lang: 'Python', runtime: '18ms', time: '5 hours ago', difficulty: 'Medium', statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { id: 3, problem: 'TCP 3-Way Handshake Trace', status: 'Wrong Answer', lang: 'C++', runtime: '0ms', time: 'Yesterday', difficulty: 'Easy', statusColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  { id: 4, problem: 'Two Sum', status: 'Accepted', lang: 'Java', runtime: '4ms', time: '2 days ago', difficulty: 'Easy', statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { id: 5, problem: 'Average Time of Process per Machine', status: 'Accepted', lang: 'SQL', runtime: '16ms', time: '3 days ago', difficulty: 'Medium', statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { id: 6, problem: 'Design TinyURL Architecture', status: 'Time Limit Exceeded', lang: 'Go', runtime: '1000ms', time: '4 days ago', difficulty: 'Hard', statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
];

const RATING_HISTORY = [
  { label: 'C1', rating: 1520, date: 'Jan 12' },
  { label: 'C2', rating: 1590, date: 'Feb 02' },
  { label: 'C3', rating: 1680, date: 'Feb 24' },
  { label: 'C4', rating: 1740, date: 'Mar 15' },
  { label: 'C5', rating: 1820, date: 'Apr 05' },
  { label: 'C6', rating: 1890, date: 'Apr 28' },
  { label: 'C7', rating: 2010, date: 'May 10' },
  { label: 'C8', rating: 2150, date: 'May 30' },
];

// Generate contribution heatmap matrix (53 weeks * 7 days)
const generateHeatmap = () => {
  const grid = [];
  const levels = [0, 1, 2, 3, 4];
  // Seed random levels to represent submissions density
  for (let w = 0; w < 44; w++) { // 44 columns for dashboard width sizing
    const week = [];
    for (let d = 0; d < 7; d++) {
      const seed = Math.random();
      const level = seed > 0.85 ? 4 : seed > 0.65 ? 3 : seed > 0.45 ? 2 : seed > 0.15 ? 1 : 0;
      week.push(level);
    }
    grid.push(week);
  }
  return grid;
};

const HEATMAP_GRID = generateHeatmap();

export default function DashboardWorkspace() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [hoveredStar, setHoveredStar] = useState(null);
  const spotlightRef = useRef(null);
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!spotlightRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.left = `${x - 325}px`;
    spotlightRef.current.style.top = `${y - 325}px`;
  };

  // Convert Contest Rating array to SVG path coordinates
  const getRatingPath = () => {
    const width = 450;
    const height = 110;
    const padding = 15;
    
    const minRating = 1400;
    const maxRating = 2200;
    const xInterval = (width - padding * 2) / (RATING_HISTORY.length - 1);
    
    const points = RATING_HISTORY.map((c, i) => {
      const x = padding + i * xInterval;
      // Map rating linearly to SVG height coordinate space
      const y = height - padding - ((c.rating - minRating) / (maxRating - minRating)) * (height - padding * 2);
      return { x, y };
    });

    // Build the bezier line path
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      path += ` Q ${points[i].x} ${points[i].y}, ${xc} ${yc}`;
    }
    path += ` L ${points[points.length - 1].x} ${points[points.length - 1].y}`;
    
    // Gradient fill path
    const fillPath = `${path} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

    return { linePath: path, fillPath, points };
  };

  const { linePath, fillPath, points } = getRatingPath();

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
          x: [0, 40, -20, 0],
          y: [0, -30, 40, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] w-[550px] h-[550px] rounded-full bg-rose-950/20 blur-[130px] pointer-events-none z-0" 
      />
      <motion.div 
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 40, -40, 0],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-15%] right-[-15%] w-[650px] h-[650px] rounded-full bg-emerald-950/25 blur-[140px] pointer-events-none z-0" 
      />

      {/* Mouse spotlight glow */}
      <div 
        ref={spotlightRef}
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/5 via-transparent to-transparent blur-[125px] transition-all duration-200 z-0"
        style={{
          width: '650px',
          height: '650px',
          left: '-9999px',
          top: '-9999px',
        }}
      />

      {/* SCROLL CONTAINER FOR CONTENT */}
      <div className="flex-1 w-full overflow-y-auto custom-scrollbar z-10 relative flex flex-col justify-between">
        {/* DASHBOARD BODY */}
        <div className="w-full max-w-7xl mx-auto px-6 py-6 space-y-6">
        
        {/* ==================== 1. WELCOME PROFILE HERO CARD ==================== */}
        <motion.div 
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="w-full bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 backdrop-blur-md shadow-xl"
        >
          <div className="flex items-center gap-4.5">
            <div className="w-16 h-16 rounded-[20px] bg-gradient-to-tr from-[#EA580C] to-[#F97316] p-[2px] shadow-lg shadow-orange-500/10">
              <div className="w-full h-full rounded-[18px] bg-[#0B0B0D] flex items-center justify-center text-white text-xl font-black uppercase">
                {isAuthenticated && user?.username ? user.username.substring(0, 2) : 'AP'}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-black text-white tracking-tight leading-none">
                  Welcome back, <span className="text-[#F97316]">{isAuthenticated && user?.username ? user.username : 'Guest'}</span>
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-orange-500/20 bg-orange-500/10 text-[#F97316] font-mono">
                  {user?.admin_type === 'Super Admin' || user?.admin_type === 'SuperAdmin' || user?.admin_type === 'Admin' ? user.admin_type : 'Specialist'}
                </span>
              </div>
              <div className="flex flex-col gap-1 w-48">
                <div className="flex justify-between items-center text-[9px] text-zinc-400 font-mono">
                  <span>Level 42</span>
                  <span>7,850 / 10,000 XP</span>
                </div>
                <div className="w-full bg-[#18181B] h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#EA580C] to-[#F97316]" style={{ width: '78.5%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8 md:gap-12 w-full md:w-auto border-t md:border-t-0 border-zinc-800/60 pt-4 md:pt-0">
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1">
                <Flame size={12} className="text-[#F97316]" /> Current Streak
              </span>
              <div className="text-2xl font-black text-white leading-none font-mono">
                12 <span className="text-xs text-zinc-400 font-sans font-medium">Days</span>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1">
                <Trophy size={12} className="text-yellow-500" /> Contest Rating
              </span>
              <div className="text-2xl font-black text-white leading-none font-mono">
                1,850
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1">
                <Award size={12} className="text-indigo-400" /> Global Rank
              </span>
              <div className="text-2xl font-black text-white leading-none font-mono">
                #1,280 <span className="text-[10px] text-zinc-500 font-sans font-medium">/ 120k</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ==================== 2. GRID PANEL LAYOUT ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* ──── LEFT COLUMN: SOLVED PROGRESS & BADGES ──── */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Problems Solved Progress Card */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[24px] p-6 backdrop-blur-md shadow-xl flex flex-col justify-between"
            >
              <h3 className="text-sm font-black text-white tracking-tight uppercase tracking-wider font-mono text-zinc-400 mb-6">Problems Solved</h3>
              
              {/* Concentric circular gauges */}
              <div className="flex items-center justify-center py-4 border-b border-zinc-850/60 pb-6 mb-6">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    {/* Background rings */}
                    <circle cx="72" cy="72" r="60" stroke="#18181B" strokeWidth="6" fill="transparent" />
                    <circle cx="72" cy="72" r="48" stroke="#18181B" strokeWidth="6" fill="transparent" />
                    <circle cx="72" cy="72" r="36" stroke="#18181B" strokeWidth="6" fill="transparent" />
                    
                    {/* Easy Ring (emerald) */}
                    <circle 
                      cx="72" cy="72" r="60" 
                      stroke="#10B981" strokeWidth="6" 
                      fill="transparent"
                      strokeDasharray={377}
                      strokeDashoffset={377 - (377 * (242 / 300))}
                      strokeLinecap="round"
                      className="transition-all duration-550"
                    />
                    
                    {/* Medium Ring (orange) */}
                    <circle 
                      cx="72" cy="72" r="48" 
                      stroke="#F97316" strokeWidth="6" 
                      fill="transparent"
                      strokeDasharray={301.6}
                      strokeDashoffset={301.6 - (301.6 * (190 / 350))}
                      strokeLinecap="round"
                      className="transition-all duration-550"
                    />
                    
                    {/* Hard Ring (rose) */}
                    <circle 
                      cx="72" cy="72" r="36" 
                      stroke="#F43F5E" strokeWidth="6" 
                      fill="transparent"
                      strokeDasharray={226.2}
                      strokeDashoffset={226.2 - (226.2 * (50 / 150))}
                      strokeLinecap="round"
                      className="transition-all duration-550"
                    />
                  </svg>
                  {/* Central Text */}
                  <div className="absolute text-center flex flex-col items-center">
                    <span className="text-2xl font-black text-white font-mono leading-none">482</span>
                    <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-mono font-bold mt-1">/ 800 Solved</span>
                  </div>
                </div>
              </div>

              {/* Solved breakdown metrics */}
              <div className="space-y-3">
                {[
                  { label: 'Easy problems', solved: 242, total: 300, color: 'bg-emerald-500', text: 'text-emerald-400' },
                  { label: 'Medium problems', solved: 190, total: 350, color: 'bg-[#F97316]', text: 'text-[#F97316]' },
                  { label: 'Hard problems', solved: 50, total: 150, color: 'bg-rose-500', text: 'text-rose-400' },
                ].map((dif, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-zinc-400">{dif.label}</span>
                      <span className="font-mono text-zinc-300">
                        <strong className={dif.text}>{dif.solved}</strong> / {dif.total}
                      </span>
                    </div>
                    <div className="w-full bg-[#18181B] h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${dif.color} transition-all duration-500`}
                        style={{ width: `${(dif.solved / dif.total) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Achievement Badges Card */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[24px] p-6 backdrop-blur-md shadow-xl"
            >
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-sm font-black text-white tracking-tight uppercase tracking-wider font-mono text-zinc-400">Roadmap Badges</h3>
                <span className="text-[10px] text-[#F97316] font-bold font-mono">4 Unlocked</span>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {[
                  { name: 'DSA Specialist', icon: Code, color: 'text-indigo-400 bg-indigo-500/5 border-indigo-500/20' },
                  { name: 'System Architect', icon: Cpu, color: 'text-cyan-400 bg-cyan-500/5 border-cyan-500/20' },
                  { name: 'Net Guard', icon: Network, color: 'text-[#F97316] bg-[#F97316]/5 border-[#F97316]/20' },
                  { name: 'DB Wizard', icon: Database, color: 'text-emerald-400 bg-emerald-500/5 border-emerald-500/20' },
                ].map((badge, i) => (
                  <div 
                    key={i} 
                    title={badge.name}
                    className={`aspect-square rounded-xl border flex items-center justify-center cursor-help transition-all duration-200 hover:scale-105 ${badge.color}`}
                  >
                    <badge.icon size={20} />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* ──── RIGHT COLUMN: HEATMAP, CHART & SUBMISSIONS ──── */}
          <div className="space-y-6 lg:col-span-2">
            
            {/* Submission Contribution Heatmap Card */}
            <motion.div 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[24px] p-6 backdrop-blur-md shadow-xl"
            >
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-6">
                <div>
                  <h3 className="text-sm font-black text-white tracking-tight uppercase tracking-wider font-mono text-zinc-400">Submission Activity</h3>
                  <span className="text-[10px] text-zinc-500 mt-1 block">Active Days: 184 submission blocks this year</span>
                </div>
                <div className="flex gap-4 font-mono text-[10px] text-zinc-500">
                  <span>Year Submissions: <strong className="text-white">821</strong></span>
                  <span>Active Streak: <strong className="text-white">12 Days</strong></span>
                </div>
              </div>

              {/* Heatmap Grid Wrapper */}
              <div className="w-full overflow-x-auto custom-scrollbar pb-2">
                <div className="flex flex-col gap-1 w-max">
                  {/* Grid Rows representation */}
                  <div className="flex gap-1">
                    {HEATMAP_GRID.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-1">
                        {week.map((level, dIdx) => {
                          const bgColors = [
                            'bg-[#060608] border-zinc-900', // level 0
                            'bg-[#F97316]/10 border-[#F97316]/5', // level 1
                            'bg-[#F97316]/30 border-[#F97316]/10', // level 2
                            'bg-[#F97316]/60 border-[#F97316]/20', // level 3
                            'bg-[#F97316] border-[#F97316]/30', // level 4
                          ];
                          return (
                            <div 
                              key={dIdx} 
                              className={`w-[10px] h-[10px] rounded-[2px] border ${bgColors[level]} transition-colors duration-300 hover:border-white/50 cursor-pointer`}
                              title={`Submissions Level: ${level}`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Legend scale */}
              <div className="flex justify-end items-center gap-1.5 text-[9px] text-zinc-600 font-mono mt-3">
                <span>Less</span>
                <div className="w-2.5 h-2.5 rounded-[2px] bg-[#060608] border border-zinc-900" />
                <div className="w-2.5 h-2.5 rounded-[2px] bg-[#F97316]/10 border border-[#F97316]/5" />
                <div className="w-2.5 h-2.5 rounded-[2px] bg-[#F97316]/30 border border-[#F97316]/10" />
                <div className="w-2.5 h-2.5 rounded-[2px] bg-[#F97316]/60 border border-[#F97316]/20" />
                <div className="w-2.5 h-2.5 rounded-[2px] bg-[#F97316] border border-[#F97316]/30" />
                <span>More</span>
              </div>
            </motion.div>

            {/* Contest Performance SVG Chart */}
            <motion.div 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[24px] p-6 backdrop-blur-md shadow-xl"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-sm font-black text-white tracking-tight uppercase tracking-wider font-mono text-zinc-400">Rating History</h3>
                  <span className="text-[10px] text-zinc-500 mt-1 block">Tracking contest performance ratings</span>
                </div>
                <div className="flex items-center gap-1 font-mono text-xs text-[#F97316] font-bold">
                  <span>Peak Rating: 1,850</span>
                  <ArrowUpRight size={14} />
                </div>
              </div>

              {/* Clean Line Chart Canvas */}
              <div className="w-full relative h-[140px] mt-2 select-none">
                
                {/* Background grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none border-b border-zinc-900 pb-3">
                  <div className="w-full border-t border-zinc-900/60" />
                  <div className="w-full border-t border-zinc-900/60" />
                  <div className="w-full border-t border-zinc-900/60" />
                </div>

                {/* SVG Graph rendering */}
                <svg className="w-full h-[110px]" preserveAspectRatio="none" viewBox="0 0 450 110">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F97316" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#F97316" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Fill polygon under curve */}
                  <polygon points={fillPath.replace(/[MLQZ]/g, '').trim()} fill="url(#chartGradient)" />
                  
                  {/* Stroke path line */}
                  <path d={linePath} fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
                  
                  {/* Glow shadow line */}
                  <path d={linePath} fill="none" stroke="#F97316" strokeWidth="4" strokeOpacity="0.3" className="blur-[1.5px]" />

                  {/* Rating Coordinates Nodes */}
                  {points.map((p, idx) => (
                    <g 
                      key={idx} 
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredStar(RATING_HISTORY[idx])}
                      onMouseLeave={() => setHoveredStar(null)}
                    >
                      <circle cx={p.x} cy={p.y} r="6" fill="#F97316" opacity="0.15" />
                      <circle cx={p.x} cy={p.y} r="3" fill="#F97316" className="transition-all duration-250 hover:r-4" />
                    </g>
                  ))}
                </svg>

                {/* Date / Contest axis labels */}
                <div className="flex justify-between text-[8px] uppercase font-mono text-zinc-600 font-bold px-2 pt-2 select-none border-t border-zinc-900 mt-2">
                  {RATING_HISTORY.map((c, idx) => (
                    <span key={idx} className="w-[35px] text-center">{c.date}</span>
                  ))}
                </div>

                {/* Coordinate tooltip hover display */}
                <AnimatePresence>
                  {hoveredStar && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95, y: -5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -5 }}
                      className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-[#09090C] border border-zinc-800 px-3 py-1.5 rounded-lg shadow-xl text-[10px] font-mono flex flex-col gap-0.5 z-20"
                    >
                      <span className="text-zinc-500 uppercase font-black text-[8px]">{hoveredStar.label} Contest</span>
                      <span className="text-white font-bold">Rating: <strong className="text-[#F97316] font-black">{hoveredStar.rating}</strong></span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Recent Submissions Log Table */}
            <motion.div 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
              className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-[24px] p-6 backdrop-blur-md shadow-xl"
            >
              <h3 className="text-sm font-black text-white tracking-tight uppercase tracking-wider font-mono text-zinc-400 mb-5">Recent Submissions</h3>
              
              {/* Structured Submission Table */}
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse font-sans text-xs text-left">
                  <thead>
                    <tr className="border-b border-zinc-900 text-zinc-500 font-bold uppercase tracking-wider text-[9px] font-mono pb-2">
                      <th className="pb-3">Problem</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Language</th>
                      <th className="pb-3">Runtime</th>
                      <th className="pb-3 text-right">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_SUBMISSIONS.map((sub) => (
                      <tr 
                        key={sub.id} 
                        onClick={() => alert(`Reviewing submission details for ${sub.problem}`)}
                        className="border-b border-zinc-900/60 hover:bg-[#1C1C24]/20 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 font-semibold text-white max-w-[200px] truncate">
                          {sub.problem}
                          <span className="text-[8px] uppercase px-1.5 py-0.5 rounded border border-zinc-800 text-zinc-500 font-mono font-bold ml-2">
                            {sub.difficulty}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${sub.statusColor}`}>
                            {sub.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-zinc-400 font-mono">{sub.lang}</td>
                        <td className="py-3.5 text-zinc-400 font-mono">{sub.runtime}</td>
                        <td className="py-3.5 text-zinc-500 text-right">{sub.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>

        </div>
      </div>

      {/* FOOTER SECTION */}
      <motion.footer 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        className="w-full py-5 text-center text-[10px] text-zinc-600 font-mono z-20 flex-shrink-0 border-t border-zinc-900/50 mt-6"
      >
        Copyright @nexuscode 2026 | Privacy Policy & Terms of Service
      </motion.footer>
    </div>

      {/* Embedded CSS grid and custom scrollbars */}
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
          height: 5px;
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
