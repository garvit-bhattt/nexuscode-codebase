import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, Bell, ChevronDown, Search, ArrowUpDown, Shuffle, Calendar, 
  ChevronLeft, ChevronRight, CheckCircle2, XCircle, AlertTriangle, 
  Sparkles, Network, Brain, Activity, Target, Cpu, RefreshCw, BookOpen,
  Award, Clock, ShieldCheck
} from 'lucide-react';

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

const HEATMAP_DATA = (() => {
  const data = [];
  const notes = [
    "Cracked Two Sum in JavaScript with 98% runtime percentile.",
    "Solved Min Stack challenge and debugged memory reference errors.",
    "Completed relational SQL queries with nested joins and sub-queries.",
    "Examined TCP 3-way handshake trace logs and validated SYN-ACK timeouts.",
    "Designed TinyURL architecture using consistent hashing and Redis cache.",
    "Reviewed Lowest Common Ancestor tree traversal algorithm.",
    "Investigated Database B-Tree depth analysis and node split logic.",
    "Solved Longest Common Subsequence using 2D grid dynamic programming.",
    "Studied SQL Department Top Three Salaries query using window functions.",
    "Rest day. Researched OS semaphores and concurrency locks theory.",
    "Read network socket binding specs and analyzed UDP packet losses.",
    "Completed heap sorting exercises and compared runtime performance."
  ];

  const startDate = new Date(2026, 2, 1); // March 1st, 2026
  for (let i = 0; i < 98; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    
    // Deterministic random solves
    const seed = (i * 17) % 100;
    const solved = seed > 75 ? 3 : seed > 45 ? 1 : seed > 30 ? 2 : 0;
    const active = solved > 0 || seed < 15; // active if solved > 0 or visited
    
    let note = "Took a rest day to read system design references.";
    if (solved > 0) {
      note = notes[i % notes.length];
    } else if (active) {
      note = "Logged in to review system architecture designs and community discussions.";
    }

    data.push({
      id: i,
      date: currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      solved,
      active,
      note
    });
  }
  return data;
})();

export default function ProblemsLobbyWorkspace() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all"); 
  const [activeTab, setActiveTab] = useState("matrix"); // matrix | recommendation | weakness
  const [shuffling, setShuffling] = useState(false);
  const [shuffledProblem, setShuffledProblem] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 600, y: 400 });
  const [selectedDay, setSelectedDay] = useState(HEATMAP_DATA[HEATMAP_DATA.length - 1]); // default to last day
  const containerRef = useRef(null);

  // Live activity terminal ticker log simulator
  const [logs, setLogs] = useState([
    { id: 1, time: "02:04:12", user: "anant_pandey", action: "submitted 'Min Stack'", status: "ACCEPTED", telemetry: "18ms, 98th%" },
    { id: 2, time: "02:03:52", user: "user_8492", action: "started OS Scheduler", status: "RUNNING", telemetry: "Node-C" },
    { id: 3, time: "02:03:10", user: "system_bot", action: "load-balanced Docker instances", status: "STABLE", telemetry: "240ms latency" }
  ]);

  useEffect(() => {
    const actions = [
      "submitted 'Two Sum'",
      "evaluated 'SQL Salaries'",
      "optimized 'TinyURL Design'",
      "executed 'LRU Simulator'",
      "completed 'OSPF Matrix'",
      "raised 'TCP Handshake Thread'"
    ];
    const users = ["debugger_xyz", "code_commander", "anant_pandey", "bot_99", "kernel_panic", "postgres_master"];
    const statuses = ["ACCEPTED", "FAILED", "RUNNING", "COMPILING", "STABLE"];
    const telemetry = ["12ms, 99th%", "0ms, Error 409", "Worker-4", "Analyzing code", "Healthy"];

    const interval = setInterval(() => {
      const date = new Date();
      const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
      const newLog = {
        id: Date.now(),
        time: timeStr,
        user: users[Math.floor(Math.random() * users.length)],
        action: actions[Math.floor(Math.random() * actions.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        telemetry: telemetry[Math.floor(Math.random() * telemetry.length)]
      };
      setLogs(prev => [newLog, ...prev.slice(0, 4)]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // Dynamic filter logic
  const filteredProblems = PROBLEMS_DATA.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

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

  // Format 98 days into 14 weeks array for grid drawing
  const weeksGrid = [];
  for (let w = 0; w < 14; w++) {
    weeksGrid.push(HEATMAP_DATA.slice(w * 7, (w + 1) * 7));
  }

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
          x: [0, 30, -10, 0],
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
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/4 via-transparent to-transparent blur-[120px] transition-all duration-200 z-0"
        style={{
          width: '600px',
          height: '600px',
          left: `${mousePos.x - 300}px`,
          top: `${mousePos.y - 300}px`,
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

      {/* ── SCROLLABLE FORGE CONTENT ── */}
      <div className="flex-1 w-full overflow-y-auto custom-scrollbar z-10 relative flex flex-col justify-between">
        <div className="w-full max-w-7xl mx-auto px-6 py-6 space-y-6">
          
          {/* ==================== 1. INTERACTIVE HEATMAP PANEL (TOP) ==================== */}
          <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
              <div className="space-y-0.5">
                <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-400 flex items-center gap-2">
                  <Activity size={14} className="text-[#F97316]" />
                  Activity & Solves Heatmap
                </h3>
                <p className="text-[10px] text-zinc-500">Interactive contribution matrix. Click any day block to inspect solved targets and telemetry notes.</p>
              </div>
              <div className="flex items-center gap-4 text-[9px] font-mono text-zinc-500">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded bg-zinc-900/40 border border-zinc-850" />
                  <span>Rest</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded bg-zinc-800 border border-zinc-700" />
                  <span>Visited</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded bg-[#F97316]/40" />
                  <span>1 solved</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded bg-[#F97316]" />
                  <span>3+ solved</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Left Column: Heatmap Grid */}
              <div className="md:col-span-8 overflow-x-auto custom-scrollbar py-2">
                <div className="flex gap-2 min-w-[280px]">
                  {/* Y-axis Labels */}
                  <div className="flex flex-col justify-between text-[8px] font-mono text-zinc-650 py-0.5 pr-1 Select-none">
                    <span>Mon</span>
                    <span>Wed</span>
                    <span>Fri</span>
                    <span>Sun</span>
                  </div>

                  {/* Weeks Columns */}
                  <div className="flex-1 flex gap-1.5 justify-between">
                    {weeksGrid.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-1.5">
                        {week.map((day) => {
                          const isSelected = selectedDay && selectedDay.id === day.id;
                          // Heatmap Color scaling
                          const colorClass = day.solved >= 3
                            ? 'bg-[#F97316]' 
                            : day.solved === 2
                            ? 'bg-[#F97316]/75 border-[#F97316]/30' 
                            : day.solved === 1
                            ? 'bg-[#F97316]/40 border-[#F97316]/20' 
                            : day.active
                            ? 'bg-zinc-800 border-zinc-750' 
                            : 'bg-zinc-900/40 border-zinc-850';

                          return (
                            <motion.div
                              key={day.id}
                              whileHover={{ scale: 1.25 }}
                              onClick={() => setSelectedDay(day)}
                              className={`w-3.5 h-3.5 rounded-[3px] border ${colorClass} cursor-pointer transition-all ${
                                isSelected ? 'ring-2 ring-orange-500/80 ring-offset-2 ring-offset-black' : ''
                              }`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Timeline months */}
                <div className="flex justify-between text-[8px] font-mono text-zinc-600 pl-7 mt-2 select-none">
                  <span>March 2026</span>
                  <span>April 2026</span>
                  <span>May 2026</span>
                  <span>June 2026</span>
                </div>
              </div>

              {/* Right Column: Clicked Day Details Card */}
              <div className="md:col-span-4 bg-[#0E0E10] border border-zinc-850 rounded-2xl p-4 min-h-[106px] flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />
                
                {selectedDay ? (
                  <div className="space-y-2.5 z-10">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-black text-white font-mono">{selectedDay.date}</span>
                      <span className={`text-[8px] font-bold font-mono px-1.5 py-0.5 rounded border ${
                        selectedDay.solved > 0 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                          : selectedDay.active
                          ? 'bg-orange-500/10 border-orange-500/20 text-orange-400'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                      }`}>
                        {selectedDay.solved > 0 ? 'ACTIVE (SOLVED)' : selectedDay.active ? 'ACTIVE (REVIEW)' : 'REST DAY'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 px-2.5 py-1 bg-zinc-950 border border-zinc-900 rounded-lg text-xs">
                      <Flame size={12} className={selectedDay.solved > 0 ? "text-[#F97316]" : "text-zinc-655"} />
                      <span className="text-[10px] font-mono text-zinc-400 font-bold">
                        {selectedDay.solved} problems completed
                      </span>
                    </div>

                    <p className="text-[10px] text-zinc-400 leading-normal font-mono">
                      "{selectedDay.note}"
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-6 text-zinc-600 font-mono text-[10px]">
                    Select a contribution cell to review day history metadata logs.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ==================== 2. MAIN SPLIT CONTENT GRID ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* ──── LEFT PANEL: CORE TAB CONSOLE (8 cols) ──── */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Module Console Navigation Tabs */}
              <div className="flex bg-[#0B0B0D]/95 border border-zinc-800/80 p-1.5 rounded-2xl gap-1">
                {[
                  { id: 'matrix', label: 'Problems Matrix', desc: 'Direct lookup index', icon: Cpu },
                  { id: 'recommendation', label: 'Nexus AI Recommender', desc: 'Weakness practice targets', icon: Brain },
                  { id: 'weakness', label: 'Weakness Core', desc: 'Vulnerability statistics', icon: Target }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex-1 flex flex-col items-center sm:items-start py-2.5 px-4 rounded-xl transition-all ${
                      activeTab === t.id
                        ? 'bg-[#18181B] border border-zinc-800 text-white shadow-md'
                        : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <t.icon size={13} className={activeTab === t.id ? 'text-[#F97316]' : 'text-zinc-500'} />
                      <span className="text-xs font-black tracking-tight">{t.label}</span>
                    </div>
                    <span className="hidden sm:inline text-[9px] text-zinc-500 font-mono mt-0.5">{t.desc}</span>
                  </button>
                ))}
              </div>

              {/* TAB 1: PROBLEMS MATRIX */}
              {activeTab === 'matrix' && (
                <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-6">
                  {/* Filters Header */}
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div className="flex bg-[#070709] border border-zinc-850 p-1 rounded-xl gap-1">
                      {[
                        { id: 'all', label: 'All Domains' },
                        { id: 'algorithms', label: 'Algorithms' },
                        { id: 'databases', label: 'Databases' }
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => { setCategory(cat.id); }}
                          className={`text-xs font-bold py-1.5 px-3.5 rounded-lg transition-all ${
                            category === cat.id
                              ? 'bg-[#F97316] text-white shadow-md'
                              : 'text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 border border-zinc-850 bg-[#070709] rounded-xl px-3 py-2 w-full sm:max-w-[250px]">
                      <Search size={13} className="text-zinc-500" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Filter problems..."
                        className="bg-transparent text-xs text-white outline-none border-none focus:ring-0 p-0 placeholder-zinc-600 w-full"
                      />
                    </div>
                  </div>

                  {/* Shuffler Console Widget */}
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                    <div className="flex items-center gap-2">
                      <button className="flex items-center gap-1.5 py-1.5 px-3 border border-zinc-850 bg-[#070709] hover:bg-zinc-900 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-colors">
                        <ArrowUpDown size={12} />
                        <span>Sort Difficulty</span>
                      </button>
                      <button 
                        onClick={pickRandomProblem}
                        disabled={shuffling}
                        className="flex items-center gap-1.5 py-1.5 px-4 bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/10 text-xs font-bold text-white rounded-xl transition-all cursor-pointer shadow-md"
                      >
                        <Shuffle size={12} />
                        <span>{shuffling ? 'Configuring Node...' : 'Shuffle Node'}</span>
                      </button>
                    </div>

                    {/* Clear states */}
                    {(search || category !== "all" || shuffledProblem) && (
                      <button 
                        onClick={() => {
                          setSearch("");
                          setCategory("all");
                          setShuffledProblem(null);
                        }}
                        className="text-[10px] uppercase font-bold font-mono text-[#F97316] hover:underline"
                      >
                        Reset Matrix Filters
                      </button>
                    )}
                  </div>

                  {/* Random Matched Console Output */}
                  <AnimatePresence>
                    {shuffledProblem && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-[#F97316]/5 border border-[#F97316]/20 rounded-2xl p-4 flex justify-between items-center"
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
                          Focus
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Matrix List Grid */}
                  <div className="w-full space-y-3">
                    <AnimatePresence mode="popLayout">
                      {filteredProblems.map((p) => (
                        <motion.div
                          layout
                          key={p.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          onClick={() => {
                            if (p.route) {
                              window.location.hash = p.route;
                            }
                          }}
                          className="p-4 bg-zinc-950/40 hover:bg-[#1C1C24]/30 border border-zinc-900 hover:border-zinc-800 rounded-2xl flex items-center justify-between cursor-pointer transition-all shadow-sm"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-850 flex items-center justify-center">
                              {p.status === "solved" ? (
                                <CheckCircle2 size={15} className="text-emerald-400 fill-emerald-500/5" />
                              ) : p.status === "failed" ? (
                                <AlertTriangle size={15} className="text-rose-400 fill-rose-500/5" />
                              ) : (
                                <div className="w-2 h-2 rounded-full bg-zinc-700" />
                              )}
                            </div>

                            <div className="space-y-0.5">
                              <h4 className="text-sm font-bold text-white">{p.title}</h4>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] uppercase font-mono text-zinc-500">{p.company}</span>
                                <span className="w-1 h-1 rounded-full bg-zinc-800" />
                                <span className="text-[9px] uppercase font-mono text-[#F97316]">{p.topic}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="text-right hidden sm:block">
                              <span className="text-xs font-mono text-zinc-400 block">{p.acceptance}%</span>
                              <span className="text-[9px] text-zinc-600 block">Acceptance</span>
                            </div>
                            <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border ${p.color}`}>
                              {p.difficulty}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {filteredProblems.length === 0 && (
                      <div className="text-center py-12 text-zinc-600 font-mono text-xs border border-dashed border-zinc-800 rounded-2xl">
                        No targets located matching active pipeline filters.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: AI RECOMMENDER */}
              {activeTab === 'recommendation' && (
                <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-6">
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-white tracking-tight flex items-center gap-2">
                      <Brain size={16} className="text-[#F97316]" />
                      Nexus AI Practice Path Suggestions
                    </h3>
                    <p className="text-xs text-zinc-400">Based on your recent runtime failures, compilation blocks, and low scoring modules:</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { title: "Min Stack", diff: "Medium", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", xp: "+250 XP", target: "#dsa", desc: "Solidify stack memory allocation diagnostics." },
                      { title: "TCP 3-Way Handshake", diff: "Easy", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5", xp: "+150 XP", target: "#cn", desc: "Revise TCP trace state graphs & timeouts." },
                      { title: "B-Tree Depth", diff: "Hard", color: "text-rose-400 border-rose-500/20 bg-rose-500/5", xp: "+450 XP", target: "#sql", desc: "Practice high-load database indexing depth math." }
                    ].map((rec, idx) => (
                      <div 
                        key={idx}
                        onClick={() => window.location.hash = rec.target}
                        className="bg-[#0E0E10] hover:bg-zinc-900 border border-zinc-850 hover:border-zinc-700 p-4 rounded-2xl cursor-pointer flex flex-col justify-between min-h-[140px] transition-all"
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className={`text-[8px] font-bold font-mono px-2 py-0.5 rounded border ${rec.color}`}>{rec.diff}</span>
                            <span className="text-[9px] font-mono font-bold text-orange-400">{rec.xp}</span>
                          </div>
                          <h4 className="text-xs font-black text-white tracking-tight leading-tight">{rec.title}</h4>
                          <p className="text-[10px] text-zinc-500 leading-normal">{rec.desc}</p>
                        </div>
                        <div className="text-[9px] font-mono font-bold text-zinc-400 hover:text-white flex items-center gap-1 mt-4">
                          Enter Workspace →
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* AI advice terminal line */}
                  <div className="p-3.5 bg-zinc-950/80 border border-zinc-900 rounded-2xl flex gap-3 items-start">
                    <span className="text-orange-400 font-mono text-xs select-none">AI_CORE:</span>
                    <p className="text-xs text-zinc-400 font-mono leading-relaxed">
                      "System telemetry shows a 45% drop in memory management pipelines. Practice OS heap/stack simulator challenges to regain full status modifiers."
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 3: WEAKNESS CORE */}
              {activeTab === 'weakness' && (
                <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-6">
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-white tracking-tight flex items-center gap-2">
                      <Target size={16} className="text-[#F97316]" />
                      Vulnerability & Skill Gaps Diagnostics
                    </h3>
                    <p className="text-xs text-zinc-400">Identified modules containing below-par acceptance indices:</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { topic: "High-Level Architecture", progress: 28, status: "CRITICAL", desc: "Failure in TinyURL scale diagrams.", color: "bg-rose-500/20 border-rose-500/40 text-rose-400" },
                      { topic: "Computer Networks", progress: 42, status: "WARNING", desc: "Weakness in handshake routing paths.", color: "bg-orange-500/20 border-orange-500/40 text-orange-400" },
                      { topic: "Operating Systems", progress: 58, status: "STABLE", desc: "Moderate understanding of memory maps.", color: "bg-blue-500/20 border-blue-500/40 text-blue-400" },
                      { topic: "Relational Queries", progress: 90, status: "MASTERED", desc: "Exceptional speed in SQL optimization.", color: "bg-emerald-500/20 border-emerald-500/40 text-emerald-400" }
                    ].map((w, idx) => (
                      <div key={idx} className="bg-[#0E0E10] border border-zinc-850 p-4 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-white">{w.topic}</span>
                          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${w.color}`}>{w.status}</span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                            <span>Index Score: {w.progress}%</span>
                            <span>Scale 100</span>
                          </div>
                          <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${
                                w.progress < 30 ? 'bg-rose-500' : w.progress < 60 ? 'bg-orange-500' : 'bg-emerald-500'
                              }`} 
                              style={{ width: `${w.progress}%` }} 
                            />
                          </div>
                        </div>
                        <p className="text-[10px] text-zinc-500 font-mono leading-tight">{w.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* ──── RIGHT PANEL: SIDEBAR COMMAND CENTER (4 cols) ──── */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Gamified Streak Circular Wheel Gauge */}
              <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                  <div className="space-y-0.5">
                    <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-500">Daily Quest Fire</h3>
                    <p className="text-[10px] text-zinc-400">Circular heat modifier</p>
                  </div>
                  <span className="text-[9px] font-mono text-orange-400 font-bold">12x multiplier</span>
                </div>

                <div className="flex justify-center items-center py-2 relative">
                  {/* Circular SVG Gauge */}
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle 
                      cx="64" 
                      cy="64" 
                      r="48" 
                      className="stroke-zinc-900 stroke-[6px]" 
                      fill="transparent" 
                    />
                    <motion.circle 
                      cx="64" 
                      cy="64" 
                      r="48" 
                      className="stroke-[#F97316] stroke-[6px]" 
                      fill="transparent" 
                      strokeDasharray={301.6}
                      initial={{ strokeDashoffset: 301.6 }}
                      animate={{ strokeDashoffset: 100.5 }} // Represents 2/3 complete
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                  </svg>

                  <div className="absolute flex flex-col items-center justify-center">
                    <Flame size={24} className="text-[#F97316] fill-[#F97316]/10 animate-bounce" />
                    <span className="text-xl font-mono font-black text-white mt-1">2 / 3</span>
                    <span className="text-[8px] uppercase font-mono text-zinc-500 tracking-wider">Solved today</span>
                  </div>
                </div>

                <div className="bg-[#0E0E10] border border-zinc-850 rounded-xl p-3 text-[10px] text-zinc-500 leading-normal space-y-1.5">
                  <span className="font-bold text-zinc-400 block font-mono uppercase text-[9px] tracking-wide">Rewards Checklist</span>
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="text-emerald-400">✓</span>
                    <span>Solve 1 Algorithms Challenge (+100 XP)</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="text-emerald-400">✓</span>
                    <span>Review SQL schema diagram (+50 XP)</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-500">
                    <span className="text-zinc-700">•</span>
                    <span>Submit 1 Operating Systems run (+150 XP)</span>
                  </div>
                </div>
              </div>

              {/* Sidebar Cards Stack replacing Proficiency Core */}
              <div className="space-y-4">
                {/* CARD 1: Curriculum Progress Card */}
                <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <div className="space-y-0.5">
                      <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-400">Nexus 75 Curriculum</h4>
                      <p className="text-[9px] text-zinc-500">Core engineering track progress</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">56%</span>
                  </div>
                  <div className="space-y-2">
                    <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#EA580C] to-[#F97316]" style={{ width: '56%' }} />
                    </div>
                    <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                      <span>42 / 75 Challenges</span>
                      <span>33 Remaining</span>
                    </div>
                  </div>
                  <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl text-[10px] text-zinc-400 leading-relaxed flex items-start gap-2">
                    <BookOpen size={12} className="text-[#F97316] mt-0.5" />
                    <div>
                      <span className="font-bold text-zinc-300 block font-mono">Next Suggested:</span>
                      <span>Longest Common Subsequence (+250 XP)</span>
                    </div>
                  </div>
                </div>

                {/* CARD 2: Weekly Contest Card */}
                <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-3 relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-orange-500/5 rounded-full blur-xl pointer-events-none" />
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <div className="space-y-0.5">
                      <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-400">Weekly Battle #24</h4>
                      <p className="text-[9px] text-zinc-500">June 6, 2026 @ 19:30 UTC</p>
                    </div>
                    <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 border border-orange-500/30 bg-orange-500/10 text-orange-400 rounded">LIVE</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1">
                    <div className="flex items-center gap-1.5 text-zinc-300 font-mono">
                      <Clock size={12} className="text-orange-400" />
                      <span>Starts in: <strong>3d : 17h : 25m</strong></span>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-zinc-500">+500 XP</span>
                  </div>
                  <button 
                    onClick={() => window.location.hash = '#contest'}
                    className="w-full text-[10px] font-bold font-mono py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white rounded-xl transition-all"
                  >
                    Register Arena Slot
                  </button>
                </div>

                {/* CARD 3: Developer Standings Card */}
                <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <div className="space-y-0.5">
                      <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-400">Developer Standing</h4>
                      <p className="text-[9px] text-zinc-500">Active performance indices</p>
                    </div>
                    <ShieldCheck size={14} className="text-orange-500" />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-zinc-950/60 border border-zinc-900 rounded-xl">
                      <span className="text-[8px] font-mono text-zinc-550 block">GLOBAL RANK</span>
                      <strong className="text-xs font-mono text-white mt-0.5 block">#3,482</strong>
                    </div>
                    <div className="p-2 bg-zinc-950/60 border border-zinc-900 rounded-xl">
                      <span className="text-[8px] font-mono text-zinc-550 block">ELO RATING</span>
                      <strong className="text-xs font-mono text-orange-400 mt-0.5 block">2,150</strong>
                    </div>
                    <div className="p-2 bg-zinc-950/60 border border-zinc-900 rounded-xl">
                      <span className="text-[8px] font-mono text-zinc-550 block">XP LEVEL</span>
                      <strong className="text-xs font-mono text-white mt-0.5 block">Lvl 42</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-time Submissions Logs console feed */}
              <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-3 font-mono text-[10px]">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                  <div className="flex items-center gap-2">
                    <Activity size={12} className="text-[#F97316] animate-pulse" />
                    <span className="text-xs uppercase font-bold text-zinc-400">Live Submit Logs</span>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                </div>

                <div className="space-y-2 max-h-[140px] overflow-hidden custom-scrollbar">
                  <AnimatePresence mode="popLayout">
                    {logs.map((log) => (
                      <motion.div 
                        key={log.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="p-2 bg-zinc-950/60 border border-zinc-900 rounded-lg flex flex-col gap-0.5"
                      >
                        <div className="flex justify-between text-zinc-500 text-[9px]">
                          <span>{log.time}</span>
                          <span className={
                            log.status === 'ACCEPTED' || log.status === 'STABLE' ? 'text-emerald-500 font-bold' : 
                            log.status === 'FAILED' ? 'text-rose-500 font-bold' : 'text-orange-500 font-bold'
                          }>
                            {log.status}
                          </span>
                        </div>
                        <p className="text-zinc-300 leading-tight">
                          <strong className="text-zinc-500">{log.user}:</strong> {log.action}
                        </p>
                        <span className="text-zinc-600 text-[8px]">{log.telemetry}</span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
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
