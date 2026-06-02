import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Bell, ChevronDown, Search, ArrowUpDown, Shuffle, Calendar, ChevronLeft, ChevronRight, Grid, List, CheckCircle2, XCircle, AlertCircle, AlertTriangle, Filter, Sparkles } from 'lucide-react';

const PROBLEMS_DATA = [
  { id: 1, title: "Two Sum", status: "solved", acceptance: 49.6, difficulty: "Easy", category: "algorithms", topic: "Arrays", company: "Google", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5", route: "#unified-workspace" },
  { id: 2, title: "Min Stack", status: "solved", acceptance: 53.2, difficulty: "Medium", category: "algorithms", topic: "Stack & Queue", company: "Meta", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#dsa" },
  { id: 3, title: "LRU Page Replacement Simulation", status: "unattempted", acceptance: 42.1, difficulty: "Medium", category: "algorithms", topic: "Arrays", company: "Amazon", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#os" },
  { id: 4, title: "Average Time of Process per Machine", status: "solved", acceptance: 68.4, difficulty: "Medium", category: "databases", topic: "Math", company: "Microsoft", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#sql" },
  { id: 5, title: "TCP 3-Way Handshake Trace", status: "failed", acceptance: 32.7, difficulty: "Easy", category: "algorithms", topic: "Linked List", company: "Apple", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5", route: "#cn" },
  { id: 6, title: "Design TinyURL Architecture", status: "unattempted", acceptance: 28.5, difficulty: "Hard", category: "algorithms", topic: "Binary Search", company: "Uber", color: "text-rose-400 border-rose-500/20 bg-rose-500/5", route: "#hld" },
  { id: 7, title: "Lowest Common Ancestor", status: "solved", acceptance: 58.9, difficulty: "Medium", category: "algorithms", topic: "Binary Tree", company: "Google", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#dsa" },
  { id: 8, title: "Database Index B-Tree Depth", status: "unattempted", acceptance: 45.3, difficulty: "Hard", category: "databases", topic: "Graphs", company: "Meta", color: "text-rose-400 border-rose-500/20 bg-rose-500/5", route: "#sql" },
  { id: 9, title: "Longest Common Subsequence", status: "unattempted", acceptance: 41.2, difficulty: "Medium", category: "algorithms", topic: "Dynamic Programming", company: "Amazon", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#unified-workspace" },
  { id: 10, title: "SQL Department Top Three Salaries", status: "solved", acceptance: 38.9, difficulty: "Hard", category: "databases", topic: "Math", company: "Google", color: "text-rose-400 border-rose-500/20 bg-rose-500/5", route: "#sql" }
];

const TOPICS = [
  "Dynamic Programming", "Arrays", "Graphs", "Binary Tree", "Stack & Queue", "Binary Search", "Strings", "Recursion", "Linked List", "Math"
];

const COMPANIES = [
  { name: "Google", color: "hover:border-red-500 hover:text-red-400" },
  { name: "Meta", color: "hover:border-cyan-500 hover:text-cyan-400" },
  { name: "Amazon", color: "hover:border-yellow-500 hover:text-yellow-400" },
  { name: "Microsoft", color: "hover:border-blue-500 hover:text-blue-400" },
  { name: "Apple", color: "hover:border-zinc-400 hover:text-zinc-300" },
  { name: "Uber", color: "hover:border-rose-500 hover:text-rose-400" }
];

export default function ProblemsLobbyWorkspace() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all"); // all | algorithms | databases
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [shuffling, setShuffling] = useState(false);
  const [shuffledProblem, setShuffledProblem] = useState(null);
  const [selectedDate, setSelectedDate] = useState(3); // default to June 3rd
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

  // Filter logic
  const filteredProblems = PROBLEMS_DATA.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    const matchesTopic = !selectedTopic || p.topic === selectedTopic;
    const matchesCompany = !selectedCompany || p.company === selectedCompany;
    return matchesSearch && matchesCategory && matchesTopic && matchesCompany;
  });

  // Pick one random shuffler
  const pickRandomProblem = () => {
    if (shuffling) return;
    setShuffling(true);
    setShuffledProblem(null);

    let count = 0;
    const interval = setInterval(() => {
      const tempIdx = Math.floor(Math.random() * PROBLEMS_DATA.length);
      setShuffledProblem(PROBLEMS_DATA[tempIdx]);
      count++;
      if (count > 8) {
        clearInterval(interval);
        setShuffling(false);
      }
    }, 150);
  };

  // Static Calendar Info
  const renderCalendarDays = () => {
    const days = [];
    // June 2026 starts on Monday
    for (let i = 1; i <= 30; i++) {
      const isSelected = selectedDate === i;
      const hasCompleted = i === 1 || i === 3; // Mock completed check-in days
      days.push(
        <div 
          key={i}
          onClick={() => setSelectedDate(i)}
          className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-bold font-mono cursor-pointer transition-all border ${
            isSelected 
              ? 'bg-[#F97316] border-[#F97316] text-white shadow-lg shadow-orange-500/10'
              : hasCompleted
              ? 'bg-orange-500/5 border-orange-500/20 text-[#F97316]'
              : 'bg-zinc-900/40 border-zinc-850 text-zinc-500 hover:border-zinc-800 hover:text-zinc-300'
          }`}
        >
          {i}
        </div>
      );
    }
    return days;
  };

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
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/5 via-transparent to-transparent blur-[125px] transition-all duration-200 z-0"
        style={{
          width: '650px',
          height: '650px',
          left: `${mousePos.x - 325}px`,
          top: `${mousePos.y - 325}px`,
        }}
      />

      {/* ── STICKY TOP NAVBAR ── */}
      <header className="h-[52px] bg-[#09090B]/90 border-b border-zinc-800/80 flex items-center justify-between px-6 z-50 flex-shrink-0 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-6 h-6 rounded bg-gradient-to-tr from-[#EA580C] to-[#F97316] flex items-center justify-center text-white text-xs font-black shadow-lg shadow-orange-500/10">
              N
            </div>
            <span className="text-sm font-black text-white tracking-tight">NexusCode</span>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-zinc-400">
            <span className="text-white cursor-pointer transition-colors relative py-1">
              Problems
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#F97316]" />
            </span>
            <span className="hover:text-white cursor-pointer transition-colors">Contests</span>
            <span className="hover:text-white cursor-pointer transition-colors">Community</span>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/5 border border-orange-500/10 text-[#F97316] text-[10px] font-black font-mono">
            <Flame size={12} className="fill-[#F97316]" />
            <span>12 DAYS</span>
          </div>
          <div className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-lg border border-zinc-800 bg-zinc-900/30 text-xs font-bold">
            <div className="w-5 h-5 rounded bg-[#F97316] flex items-center justify-center text-[10px] font-black text-white">AP</div>
            <span className="text-zinc-200">anant_pandey</span>
          </div>
        </div>
      </header>

      {/* ── SCROLLABLE LOBBY CONTENT ── */}
      <div className="flex-1 w-full overflow-y-auto custom-scrollbar z-10 relative flex flex-col justify-between">
        
        <div className="w-full max-w-7xl mx-auto px-6 py-6 space-y-8">
          
          {/* ==================== 1. TOP PROMOTIONAL COLLECTIONS ==================== */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { 
                id: 1, 
                title: "SQL Mastery", 
                category: "COLLECTION 01", 
                desc: "Crack the top 50 industrial database queries.", 
                badge: "NEW", 
                accent: "from-blue-600/10 to-blue-500/5 border-blue-500/25 text-blue-400",
                badgeStyle: "border-blue-500/30 bg-blue-500/10 text-blue-400",
                route: "#sql"
              },
              { 
                id: 2, 
                title: "Top 150 Prep", 
                category: "INTERVIEW PREP", 
                desc: "Essential problems mapped for elite software roles.", 
                badge: "150", 
                accent: "from-orange-600/10 to-orange-500/5 border-orange-500/25 text-[#F97316]",
                badgeStyle: "border-orange-500/30 bg-orange-500/10 text-[#F97316]",
                route: "#dsa"
              },
              { 
                id: 3, 
                title: "Nexus 75 Path", 
                category: "SYSTEMATIC PATH", 
                desc: "The core 75 coding problems for curriculum mastery.", 
                badge: "LIVE 75", 
                accent: "from-emerald-600/10 to-emerald-500/5 border-emerald-500/25 text-emerald-400",
                badgeStyle: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
                route: "#unified-workspace"
              }
            ].map((col) => (
              <motion.div
                key={col.id}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                onClick={() => window.location.hash = col.route}
                className={`bg-gradient-to-tr ${col.accent} border rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-lg shadow-black/10 cursor-pointer`}
              >
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-mono tracking-wider font-bold text-zinc-500 uppercase">{col.category}</span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${col.badgeStyle}`}>{col.badge}</span>
                  </div>
                  <h3 className="text-lg font-black text-white tracking-tight mt-2">{col.title}</h3>
                  <p className="text-xs text-zinc-400 font-normal leading-relaxed mt-1 max-w-[200px]">{col.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* ==================== 2. MAIN SPLIT CONTENT GRID ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* ──── LEFT PANEL: PROBLEM DIRECTORY (8 cols) ──── */}
            <div className="lg:col-span-8 bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-6">
              
              {/* Category selector & Search bar */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="flex bg-[#070709] border border-zinc-850 p-1 rounded-xl gap-1">
                  {[
                    { id: 'all', label: 'All Topics' },
                    { id: 'algorithms', label: 'Algorithms' },
                    { id: 'databases', label: 'Databases' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => { setCategory(cat.id); setSelectedTopic(null); }}
                      className={`text-xs font-bold py-1.5 px-3.5 rounded-lg transition-all ${
                        category === cat.id
                          ? 'bg-[#F97316] text-white shadow-md shadow-orange-500/5'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Text search query */}
                <div className="flex items-center gap-2 border border-zinc-850 bg-[#070709] rounded-xl px-3 py-2 w-full sm:max-w-[250px]">
                  <Search size={13} className="text-zinc-500" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by title..."
                    className="bg-transparent text-xs text-white outline-none border-none focus:ring-0 p-0 placeholder-zinc-600 w-full"
                  />
                </div>
              </div>

              {/* Topics slider bar */}
              <div className="w-full border-t border-b border-zinc-900 py-3.5 flex items-center gap-2 overflow-x-auto custom-scrollbar">
                <button
                  onClick={() => setSelectedTopic(null)}
                  className={`text-[10px] font-bold px-3 py-1.5 rounded-full border flex-shrink-0 transition-all ${
                    !selectedTopic
                      ? 'border-[#F97316] text-[#F97316] bg-[#F97316]/5'
                      : 'border-zinc-850 bg-[#0E0E10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  All Topics
                </button>
                {TOPICS.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setSelectedTopic(topic)}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-full border flex-shrink-0 transition-all ${
                      selectedTopic === topic
                        ? 'border-[#F97316] text-[#F97316] bg-[#F97316]/5'
                        : 'border-zinc-850 bg-[#0E0E10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              {/* Utility Row (Sort, Pick One, Reset) */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 py-1.5 px-3 border border-zinc-850 bg-[#070709] hover:bg-zinc-900 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-colors">
                    <ArrowUpDown size={12} />
                    <span>Sort By</span>
                  </button>
                  <button 
                    onClick={pickRandomProblem}
                    disabled={shuffling}
                    className="flex items-center gap-1.5 py-1.5 px-4 bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/10 text-xs font-bold text-white rounded-xl transition-all cursor-pointer shadow-md"
                  >
                    <Shuffle size={12} />
                    <span>{shuffling ? 'Picking...' : 'Pick One'}</span>
                  </button>
                </div>

                {/* Reset Filters button if active */}
                {(selectedTopic || selectedCompany || search || category !== "all" || shuffledProblem) && (
                  <button 
                    onClick={() => {
                      setSelectedTopic(null);
                      setSelectedCompany(null);
                      setSearch("");
                      setCategory("all");
                      setShuffledProblem(null);
                    }}
                    className="text-[10px] uppercase font-bold font-mono text-[#F97316] hover:underline"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              {/* Random Pick Winner Console Modal */}
              <AnimatePresence>
                {shuffledProblem && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-[#F97316]/5 border border-[#F97316]/25 rounded-2xl p-4 flex justify-between items-center"
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles size={16} className="text-[#F97316] animate-pulse" />
                      <div>
                        <span className="text-[9px] uppercase font-bold text-[#F97316] font-mono">Matched logic constellation</span>
                        <h4 className="text-sm font-bold text-white">{shuffledProblem.title}</h4>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setSearch(shuffledProblem.title);
                        setShuffledProblem(null);
                      }}
                      className="text-[10px] font-bold font-mono py-1.5 px-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 rounded-lg hover:text-white"
                    >
                      Focus Problem
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Problems Directory Table */}
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs font-sans">
                  <thead>
                    <tr className="border-b border-zinc-900 text-zinc-500 font-bold uppercase tracking-wider text-[9px] font-mono pb-2">
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Title</th>
                      <th className="pb-3">Acceptance</th>
                      <th className="pb-3">Difficulty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900/40">
                    <AnimatePresence mode="popLayout">
                      {filteredProblems.map((p) => (
                        <motion.tr
                          layout
                          key={p.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          onClick={() => {
                            if (p.route) {
                              window.location.hash = p.route;
                            }
                          }}
                          className="hover:bg-[#1C1C24]/20 cursor-pointer transition-colors"
                        >
                          {/* Status symbol */}
                          <td className="py-3.5">
                            {p.status === "solved" ? (
                              <CheckCircle2 size={14} className="text-emerald-400 fill-emerald-500/5" />
                            ) : p.status === "failed" ? (
                              <AlertTriangle size={14} className="text-rose-400 fill-rose-500/5" />
                            ) : (
                              <div className="w-1.5 h-1.5 rounded-full bg-zinc-800 ml-1.5" />
                            )}
                          </td>

                          {/* Problem name & tags */}
                          <td className="py-3.5 font-semibold text-white">
                            {p.title}
                            <span className="text-[8px] uppercase border border-zinc-850 text-zinc-500 font-mono px-1.5 py-0.5 rounded ml-2">
                              {p.topic}
                            </span>
                          </td>

                          {/* Acceptance Micro progress bar */}
                          <td className="py-3.5 font-mono text-zinc-400">
                            <div className="flex items-center gap-2">
                              <span>{p.acceptance}%</span>
                              <div className="w-12 bg-zinc-900 h-1 rounded-full overflow-hidden">
                                <div className="h-full bg-zinc-700" style={{ width: `${p.acceptance}%` }} />
                              </div>
                            </div>
                          </td>

                          {/* Difficulty chip */}
                          <td className="py-3.5">
                            <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border ${p.color}`}>
                              {p.difficulty}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>

                {/* Empty fallback */}
                {filteredProblems.length === 0 && (
                  <div className="text-center py-12 text-zinc-600 font-mono text-xs">
                    No problems found matching active filters.
                  </div>
                )}
              </div>

              {/* Table Footer / Pagination */}
              <div className="flex justify-between items-center border-t border-zinc-900 pt-4 text-[10px] font-mono text-zinc-500">
                <span>Total <strong className="text-white">{filteredProblems.length}</strong> problems</span>
                
                {/* Micro pagination selector */}
                <div className="flex items-center gap-1">
                  <button className="p-1 hover:text-white border border-zinc-850/60 hover:border-zinc-800 bg-[#070709] rounded-md transition-all">
                    <ChevronLeft size={10} />
                  </button>
                  <button className="w-5 h-5 flex items-center justify-center bg-[#F97316] text-white rounded-md font-bold text-[9px]">1</button>
                  <button className="w-5 h-5 flex items-center justify-center hover:bg-zinc-800/40 hover:text-white rounded-md transition-colors">2</button>
                  <button className="w-5 h-5 flex items-center justify-center hover:bg-zinc-800/40 hover:text-white rounded-md transition-colors">3</button>
                  <span>...</span>
                  <button className="w-5 h-5 flex items-center justify-center hover:bg-zinc-800/40 hover:text-white rounded-md transition-colors">53</button>
                  <button className="p-1 hover:text-white border border-zinc-850/60 hover:border-zinc-800 bg-[#070709] rounded-md transition-all">
                    <ChevronRight size={10} />
                  </button>
                </div>
              </div>

            </div>

            {/* ──── RIGHT PANEL: SIDEBAR DASHBOARDS (4 cols) ──── */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Daily Streak calendar block */}
              <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                  <div className="space-y-0.5">
                    <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-500">Daily Streak</h3>
                    <p className="text-[10px] text-zinc-400">June 2026 checkin calendar</p>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-500/5 border border-orange-500/15 text-[#F97316] text-[11px] font-black font-mono">
                    <Flame size={13} className="fill-[#F97316]" />
                    <span>12</span>
                  </div>
                </div>

                {/* Calendar Days Matrix */}
                <div className="grid grid-cols-7 gap-1.5">
                  {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => (
                    <div key={w} className="text-center text-[8px] uppercase font-mono font-bold text-zinc-600 py-1">
                      {w}
                    </div>
                  ))}
                  {renderCalendarDays()}
                </div>

                {/* Active calendar task tooltip */}
                <div className="bg-[#0E0E10] border border-zinc-850 rounded-xl p-2.5 text-[10px] text-zinc-500 leading-normal flex items-start gap-2">
                  <Calendar size={12} className="text-[#F97316] mt-0.5" />
                  <div>
                    <span className="font-bold text-zinc-400 block font-mono">Day {selectedDate} Status</span>
                    <span>
                      {selectedDate === 3 
                        ? 'Completed: Min Stack, Average Time of Process.' 
                        : selectedDate === 1
                        ? 'Completed: Two Sum.'
                        : 'No checklist targets logged for this date.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Trending Companies target filter block */}
              <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-4">
                <div className="space-y-0.5 pb-2 border-b border-zinc-900">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-500">Trending Companies</h3>
                  <p className="text-[10px] text-zinc-400">Select targets to inspect platform frequency</p>
                </div>

                {/* Company pills grid */}
                <div className="flex flex-wrap gap-2 pt-1.5">
                  {COMPANIES.map((c) => {
                    const isSelected = selectedCompany === c.name;
                    return (
                      <button
                        key={c.name}
                        onClick={() => setSelectedCompany(isSelected ? null : c.name)}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border transition-all ${
                          isSelected
                            ? 'border-[#F97316] text-[#F97316] bg-[#F97316]/5'
                            : `border-zinc-850 bg-zinc-900/30 text-zinc-400 ${c.color}`
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* ── FOOTER ── */}
        <footer className="w-full py-5 text-center text-[10px] text-zinc-600 font-mono flex-shrink-0 border-t border-zinc-900/50 mt-8">
          Copyright @nexuscode 2026 | Privacy Policy & Terms of Service
        </footer>

      </div>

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
          height: 4px;
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #18181C;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #2D2D35;
        }
      `}</style>
    </div>
  );
}
