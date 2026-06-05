import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, Bell, ChevronDown, Search, ArrowUpDown, Shuffle, Calendar, 
  ChevronLeft, ChevronRight, CheckCircle2, XCircle, AlertTriangle, 
  Sparkles, Network, Brain, Activity, Target, Cpu, RefreshCw, BookOpen,
  Award, Clock, ShieldCheck, Database, Layers, Globe, LogOut
} from 'lucide-react';
import useProblemsStore from '../store/useProblemsStore';
import useAuthStore from '../store/useAuthStore';
import api from '../utils/api';

const PROBLEMS_DATA = [
  { id: 1, title: "2Sum Problem", status: "solved", acceptance: 87.0, difficulty: "Medium", category: "algorithms", topic: "Arrays", company: "Google", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#dsa" },
  { id: 2, title: "Implement Min Stack", status: "solved", acceptance: 53.2, difficulty: "Medium", category: "algorithms", topic: "Stack & Queue", company: "Meta", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#dsa" },
  { id: 3, title: "LRU cache (IMPORTANT)", status: "unattempted", acceptance: 42.1, difficulty: "Medium", category: "algorithms", topic: "Arrays", company: "Amazon", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#os" },
  { id: 4, title: "Average Time of Process per Machine", status: "solved", acceptance: 68.4, difficulty: "Easy", category: "databases", topic: "Math", company: "Microsoft", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5", route: "#sql" },
  { id: 5, title: "Longest Common Subsequence | (DP – 25)", status: "unattempted", acceptance: 41.2, difficulty: "Medium", category: "algorithms", topic: "Dynamic Programming", company: "Amazon", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", route: "#dsa" },
  { id: 6, title: "Department Top Three Salaries", status: "solved", acceptance: 38.9, difficulty: "Hard", category: "databases", topic: "Math", company: "Google", color: "text-rose-400 border-rose-500/20 bg-rose-500/5", route: "#sql" }
];

const PROGRAMMER_NOTES = [
  "Cracked Two Sum in JavaScript with 98% runtime percentile.",
  "Solved Min Stack challenge and debugged memory reference errors.",
  "Completed relational SQL queries with nested joins and sub-queries.",
  "Examined TCP 3-way handshake trace logs and validated SYN-ACK timeouts.",
  "Designed TinyURL architecture using consistent hashing and Redis cache.",
  "Reviewed Lowest Common Ancestor tree traversal algorithm.",
  "Investigated Database B-Tree depth analysis and node split logic.",
  "Solved Longest Common Subsequence using 2D grid dynamic programming.",
  "Studied SQL Department Top Three Salaries query using window functions.",
  "Read network socket binding specs and analyzed UDP packet losses.",
  "Completed heap sorting exercises and compared runtime performance.",
  "Reviewed OS page replacement algorithms and analyzed page faults."
];

export default function ProblemsLobbyWorkspace() {
  const storeProblems = useProblemsStore((state) => state.problems);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const storeLoading = useProblemsStore((state) => state.loading);
  const storeFilters = useProblemsStore((state) => state.filters);
  const fetchProblems = useProblemsStore((state) => state.fetchProblems);
  const setFilter = useProblemsStore((state) => state.setFilter);
  const resetFilters = useProblemsStore((state) => state.resetFilters);
  const total = useProblemsStore((state) => state.total);
  const offset = useProblemsStore((state) => state.offset);
  const limit = useProblemsStore((state) => state.limit);
  const setPage = useProblemsStore((state) => state.setPage);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all"); 
  const [activeTab, setActiveTab] = useState("matrix"); // matrix | recommendation | weakness
  const [shuffling, setShuffling] = useState(false);
  const [shuffledProblem, setShuffledProblem] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [heatmapCounts, setHeatmapCounts] = useState({});
  const [heatmapData, setHeatmapData] = useState([]);
  const [submissionsList, setSubmissionsList] = useState([]);
  const containerRef = useRef(null);
  const spotlightRef = useRef(null);

  // Live activity terminal ticker log simulator
  const [logs, setLogs] = useState([
    { id: 1, time: "02:04:12", user: "anant_pandey", action: "submitted 'Min Stack'", status: "ACCEPTED", telemetry: "18ms, 98th%" },
    { id: 2, time: "02:03:52", user: "user_8492", action: "started OS Scheduler", status: "RUNNING", telemetry: "Node-C" },
    { id: 3, time: "02:03:10", user: "system_bot", action: "load-balanced Docker instances", status: "STABLE", telemetry: "240ms latency" }
  ]);

  // Load problems from API on mount
  useEffect(() => {
    fetchProblems();
  }, []);

  const getStatusLabel = (result) => {
    if (result === 0) return "Accepted";
    if (result === -1) return "Wrong Answer";
    if (result === -2) return "Compile Error";
    if (result === 1 || result === 2) return "Time Limit Exceeded";
    if (result === 3) return "Memory Limit Exceeded";
    if (result === 4) return "Runtime Error";
    if (result === 8) return "Partially Accepted";
    return "Failed";
  };

  // Fetch submission heatmap counts and submissions list on mount or when user changes
  useEffect(() => {
    if (isAuthenticated && user?.username) {
      api.getSubmissionHeatmap(user.username)
        .then(res => {
          const counts = {};
          const list = Array.isArray(res) ? res : (res?.data || []);
          list.forEach(([dateStr, count]) => {
            counts[dateStr] = count;
          });
          setHeatmapCounts(counts);
        })
        .catch(err => {
          console.error("Failed to fetch heatmap data:", err);
        });

      api.getSubmissionList(0, 250, { myself: 1, username: user.username })
        .then(res => {
          const list = res?.results || res?.data?.results || [];
          setSubmissionsList(list);
        })
        .catch(err => {
          console.error("Failed to fetch submissions list:", err);
        });
    }
  }, [isAuthenticated, user]);

  // Generate rolling 84 days ending on today
  useEffect(() => {
    const data = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 83);

    for (let i = 0; i < 84; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);

      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const dayVal = String(currentDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${dayVal}`;

      const solvedCount = heatmapCounts[dateStr] || 0;

      // Group submissions of this day
      const daySubmissions = submissionsList.filter(sub => {
        if (!sub.create_time) return false;
        const subDate = new Date(sub.create_time);
        const subYear = subDate.getFullYear();
        const subMonth = String(subDate.getMonth() + 1).padStart(2, '0');
        const subDayVal = String(subDate.getDate()).padStart(2, '0');
        return `${subYear}-${subMonth}-${subDayVal}` === dateStr;
      });

      const solvedSet = new Map();
      const attemptedSet = new Map();

      daySubmissions.forEach(sub => {
        const title = sub.problem_title || sub.problem || "Unknown Problem";
        if (sub.result === 0) {
          solvedSet.set(title, sub.language || 'Code');
        } else {
          attemptedSet.set(title, sub.result);
        }
      });

      for (const title of solvedSet.keys()) {
        attemptedSet.delete(title);
      }

      let note = "";
      if (solvedSet.size > 0) {
        const solvedArr = Array.from(solvedSet.entries());
        if (solvedArr.length === 1) {
          note = `You successfully solved '${solvedArr[0][0]}' in ${solvedArr[0][1]}.`;
        } else {
          const titles = solvedArr.map(([title]) => `'${title}'`);
          if (titles.length === 2) {
            note = `You successfully solved ${titles[0]} and ${titles[1]}!`;
          } else {
            note = `You successfully solved ${titles.slice(0, -1).join(', ')}, and ${titles[titles.length - 1]}!`;
          }
        }
      } else if (attemptedSet.size > 0) {
        const attemptedArr = Array.from(attemptedSet.entries());
        if (attemptedArr.length === 1) {
          const statusLabel = getStatusLabel(attemptedArr[0][1]);
          note = `You attempted '${attemptedArr[0][0]}' (${statusLabel}).`;
        } else {
          const titles = attemptedArr.map(([title]) => `'${title}'`);
          if (titles.length === 2) {
            note = `You made attempts on ${titles[0]} and ${titles[1]}.`;
          } else {
            note = `You made attempts on ${titles.slice(0, -1).join(', ')}, and ${titles[titles.length - 1]}.`;
          }
        }
      } else {
        const placeholders = [
          "No submissions on this date. Keep coding to maintain your streak!",
          "Logged in to review system architecture designs and community discussions.",
          "Took a rest day to review system architecture references."
        ];
        note = placeholders[i % placeholders.length];
      }

      data.push({
        id: i,
        date: currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        dateStr,
        solved: solvedCount,
        active: solvedCount > 0,
        note
      });
    }

    setHeatmapData(data);
    setSelectedDay(prev => {
      if (!prev) return data[data.length - 1];
      const updated = data.find(d => d.dateStr === prev.dateStr);
      return updated || data[data.length - 1];
    });
  }, [heatmapCounts, submissionsList]);

  const getMonthLabels = () => {
    if (heatmapData.length === 0) return ["", "", "", ""];
    const m1 = new Date(heatmapData[0].dateStr).toLocaleString('default', { month: 'long' });
    const m2 = new Date(heatmapData[28].dateStr).toLocaleString('default', { month: 'long' });
    const m3 = new Date(heatmapData[56].dateStr).toLocaleString('default', { month: 'long' });
    const m4 = new Date(heatmapData[83].dateStr).toLocaleString('default', { month: 'long' });
    const labels = [m1];
    if (m2 !== m1) labels.push(m2);
    if (m3 !== m2 && m3 !== m1) labels.push(m3);
    if (m4 !== m3 && m4 !== m2 && m4 !== m1) labels.push(m4);
    return labels;
  };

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
    if (!spotlightRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.left = `${x - 300}px`;
    spotlightRef.current.style.top = `${y - 300}px`;
  };

  const handleCategoryChange = (catId) => {
    setCategory(catId);
    if (catId === 'all') {
      setFilter('tag', '');
    } else {
      setFilter('tag', catId);
    }
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setFilter('keyword', val);
  };

  // Dynamic filter logic: if storeProblems is empty, fall back to PROBLEMS_DATA
  const getProblemsList = () => {
    if (storeProblems && storeProblems.length > 0) {
      return storeProblems.map(p => {
        const acceptance = p.submission_number > 0 
          ? Math.round((p.accepted_number / p.submission_number) * 1000) / 10 
          : 50.0;

        let diffColor = "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
        if (p.difficulty === 'Medium' || p.difficulty === 'Mid') {
          diffColor = "text-orange-400 border-orange-500/20 bg-orange-500/5";
        } else if (p.difficulty === 'Hard') {
          diffColor = "text-rose-400 border-rose-500/20 bg-rose-500/5";
        }

        return {
          id: p.id,
          title: p.title,
          status: p.my_status || "unattempted",
          acceptance: acceptance,
          difficulty: p.difficulty || "Medium",
          category: p.problem_type?.toLowerCase() === 'sql' ? 'databases' : 'algorithms',
          topic: p.tags?.[0] || "General",
          company: p.source || "NexusCode",
          color: diffColor,
          route: `/problem/${p._id}`
        };
      });
    }

    // Fallback to static mock data if store is empty
    return PROBLEMS_DATA.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "all" || p.category === category;
      return matchesSearch && matchesCategory;
    });
  };

  const filteredProblems = getProblemsList();

  const pickRandomProblem = () => {
    if (shuffling) return;
    setShuffling(true);
    setShuffledProblem(null);

    const sourceList = (storeProblems && storeProblems.length > 0) ? storeProblems : PROBLEMS_DATA;
    if (sourceList.length === 0) {
      setShuffling(false);
      return;
    }

    let count = 0;
    const interval = setInterval(() => {
      const tempIdx = Math.floor(Math.random() * sourceList.length);
      const chosen = sourceList[tempIdx];
      if (chosen._id) {
        setShuffledProblem({
          title: chosen.title,
          route: `/problem/${chosen._id}`
        });
      } else {
        setShuffledProblem(chosen);
      }
      count++;
      if (count > 8) {
        clearInterval(interval);
        setShuffling(false);
      }
    }, 150);
  };


  // Format 84 days into 12 weeks array for compact sidebar grid drawing
  const weeksGrid = [];
  for (let w = 0; w < 12; w++) {
    weeksGrid.push(heatmapData.slice(w * 7, (w + 1) * 7));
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
        ref={spotlightRef}
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/4 via-transparent to-transparent blur-[120px] z-0"
        style={{
          width: '600px',
          height: '600px',
          left: '-9999px',
          top: '-9999px',
        }}
      />



      {/* ── SCROLLABLE FORGE CONTENT ── */}
      <div className="flex-1 w-full overflow-y-auto custom-scrollbar z-10 relative flex flex-col justify-between">
        <div className="w-full max-w-7xl mx-auto px-6 py-6 space-y-6">
          
          {/* ==================== 1. LEETCODE-STYLE STUDY PLANS / CARDS (TOP) ==================== */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: "SQL Mastery 50",
                subtitle: "Collection 01",
                desc: "Master high-speed relational queries, database indexing splits, and nested subjoins.",
                progress: 24,
                total: 50,
                color: "from-blue-600/15 via-blue-500/5 to-transparent border-blue-500/25 text-blue-400",
                badge: "DATABASE CORE",
                route: "#sql",
                icon: Database
              },
              {
                title: "Top 150 Interview Prep",
                subtitle: "Curriculum Path",
                desc: "Solve the essential algorithm and data structure questions mapped for elite engineering roles.",
                progress: 84,
                total: 150,
                color: "from-[#EA580C]/15 via-orange-500/5 to-transparent border-orange-500/25 text-[#F97316]",
                badge: "INTERVIEW PREP",
                route: "#dsa",
                icon: Layers
              },
              {
                title: "Nexus 75 Curriculum",
                subtitle: "Systematic Path",
                desc: "Complete the benchmark curriculum covering linear arrays, memory allocators, and sockets.",
                progress: 42,
                total: 75,
                color: "from-emerald-600/15 via-emerald-500/5 to-transparent border-emerald-500/25 text-emerald-400",
                badge: "SYSTEMATIC CORE",
                route: "#unified-workspace",
                icon: Globe
              }
            ].map((plan, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                onClick={() => {
                  if (plan.route.startsWith('/')) {
                    window.location.hash = `#${plan.route.replace('/', '')}`;
                  } else {
                    window.location.hash = plan.route;
                  }
                }}
                className={`bg-gradient-to-tr ${plan.color} border rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[160px] shadow-lg shadow-black/10 cursor-pointer`}
              >
                <div className="absolute -top-6 -right-6 w-20 h-20 bg-white/5 rounded-full blur-xl pointer-events-none" />
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-[8px] font-mono tracking-wider font-bold text-zinc-500 uppercase">{plan.badge}</span>
                    <plan.icon size={16} className="text-zinc-400 opacity-60" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white tracking-tight leading-tight">{plan.title}</h3>
                    <p className="text-[11px] text-zinc-400 font-normal leading-relaxed mt-1">{plan.desc}</p>
                  </div>
                </div>

                {/* Progress bar info */}
                <div className="space-y-2 mt-4">
                  <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-[#EA580C] to-[#F97316]" 
                      style={{ width: `${(plan.progress / plan.total) * 100}%` }} 
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                    <span>{plan.progress} / {plan.total} Completed</span>
                    <span>{Math.round((plan.progress / plan.total) * 100)}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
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
                          onClick={() => handleCategoryChange(cat.id)}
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
                        onChange={(e) => handleSearchChange(e.target.value)}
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
                          resetFilters();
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
                      {storeLoading ? (
                        Array.from({ length: 5 }).map((_, idx) => (
                          <div
                            key={`skeleton-${idx}`}
                            className="p-4 bg-zinc-950/20 border border-zinc-905/40 rounded-2xl flex items-center justify-between animate-pulse pointer-events-none"
                          >
                            <div className="flex items-center gap-4 w-2/3">
                              <div className="w-8 h-8 rounded-xl bg-zinc-900" />
                              <div className="space-y-2 flex-1">
                                <div className="h-4 bg-zinc-900 rounded w-1/2" />
                                <div className="flex gap-2">
                                  <div className="h-3 bg-zinc-900 rounded w-12" />
                                  <div className="h-3 bg-zinc-900 rounded w-16" />
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-6 w-1/4 justify-end">
                              <div className="h-4 bg-zinc-900 rounded w-12 hidden sm:block" />
                              <div className="h-5 bg-zinc-900 rounded w-16" />
                            </div>
                          </div>
                        ))
                      ) : (
                        filteredProblems.map((p) => (
                          <motion.div
                            layout
                            key={p.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            onClick={() => {
                              if (p.route) {
                                if (p.route.startsWith('/problem/')) {
                                  const idLower = p.route.toLowerCase();
                                  if (idLower.includes('sql') || idLower.includes('query') || idLower.includes('database')) {
                                    window.location.hash = '#sql';
                                  } else if (idLower.includes('os') || idLower.includes('lru') || idLower.includes('replacement')) {
                                    window.location.hash = '#os';
                                  } else if (idLower.includes('cn') || idLower.includes('tcp') || idLower.includes('network') || idLower.includes('handshake')) {
                                    window.location.hash = '#cn';
                                  } else if (idLower.includes('viva') || idLower.includes('oral') || idLower.includes('interview')) {
                                    window.location.hash = '#viva';
                                  } else {
                                    window.location.hash = '#dsa';
                                  }
                                } else if (p.route.startsWith('/')) {
                                  window.location.hash = `#${p.route.replace('/', '')}`;
                                } else {
                                  window.location.hash = p.route;
                                }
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
                        ))
                      )}
                    </AnimatePresence>

                    {!storeLoading && filteredProblems.length === 0 && (
                      <div className="text-center py-12 text-zinc-600 font-mono text-xs border border-dashed border-zinc-800 rounded-2xl">
                        No targets located matching active pipeline filters.
                      </div>
                    )}
                  </div>

                  {/* Premium Nexus Pagination */}
                  {(() => {
                    const totalPages = Math.ceil(total / limit);
                    const currentPage = Math.floor(offset / limit);

                    if (totalPages <= 1) return null;

                    const pages = [];
                    if (totalPages <= 7) {
                      for (let i = 0; i < totalPages; i++) pages.push(i);
                    } else {
                      pages.push(0);
                      if (currentPage > 3) pages.push('...');

                      const start = Math.max(1, currentPage - 2);
                      const end = Math.min(totalPages - 2, currentPage + 2);

                      for (let i = start; i <= end; i++) {
                        if (!pages.includes(i)) pages.push(i);
                      }

                      if (currentPage < totalPages - 4) pages.push('...');
                      if (!pages.includes(totalPages - 1)) pages.push(totalPages - 1);
                    }

                    return (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-900 pt-5 mt-6">
                        <div className="text-xs font-mono text-zinc-500">
                          Total <strong className="text-zinc-350 font-black">{total}</strong> problems
                        </div>

                        <div className="flex items-center gap-1.5">
                          {/* Prev button */}
                          <button
                            disabled={currentPage === 0 || storeLoading}
                            onClick={() => setPage(currentPage - 1)}
                            className="p-1.5 border border-zinc-850 hover:border-zinc-700 bg-[#070709] hover:bg-zinc-900/60 disabled:opacity-30 disabled:hover:bg-[#070709] disabled:hover:border-zinc-850 rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ChevronLeft size={14} />
                          </button>

                          {/* Page Numbers */}
                          <div className="flex items-center gap-1">
                            {pages.map((p, idx) => {
                              if (p === '...') {
                                  return (
                                    <span key={`dots-${idx}`} className="w-8 h-8 flex items-center justify-center text-zinc-650 font-mono text-xs select-none">
                                      ...
                                    </span>
                                  );
                                }
                                const isActive = currentPage === p;
                                return (
                                  <button
                                    key={`page-${p}`}
                                    disabled={storeLoading}
                                    onClick={() => setPage(p)}
                                    className={`w-8 h-8 rounded-xl text-xs font-mono font-bold flex items-center justify-center transition-all ${
                                      isActive
                                        ? 'bg-gradient-to-tr from-[#EA580C] to-[#F97316] text-white shadow-md shadow-orange-500/10 border border-orange-500/30'
                                        : 'border border-zinc-850 hover:border-zinc-750 bg-zinc-950/40 hover:bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 cursor-pointer'
                                    }`}
                                  >
                                    {p + 1}
                                  </button>
                                );
                            })}
                          </div>

                          {/* Next button */}
                          <button
                            disabled={currentPage >= totalPages - 1 || storeLoading}
                            onClick={() => setPage(currentPage + 1)}
                            className="p-1.5 border border-zinc-850 hover:border-zinc-700 bg-[#070709] hover:bg-zinc-900/60 disabled:opacity-30 disabled:hover:bg-[#070709] disabled:hover:border-zinc-850 rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })()}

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
                      { title: "Implement Min Stack", diff: "Medium", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", xp: "+250 XP", target: "/problem/A2Z-155", desc: "Solidify stack memory allocation diagnostics." },
                      { title: "LRU cache (IMPORTANT)", diff: "Medium", color: "text-orange-400 border-orange-500/20 bg-orange-500/5", xp: "+350 XP", target: "/problem/A2Z-146", desc: "Revise LRU eviction policy logic." },
                      { title: "Average Time of Process per Machine", diff: "Easy", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5", xp: "+150 XP", target: "/problem/SQL-010", desc: "Practice SQL query aggregation functions." }
                    ].map((rec, idx) => (
                      <div 
                        key={idx}
                        onClick={() => {
                          if (rec.target.startsWith('/problem/')) {
                            const idLower = rec.target.toLowerCase();
                            if (idLower.includes('sql') || idLower.includes('query') || idLower.includes('database')) {
                              window.location.hash = '#sql';
                            } else {
                              window.location.hash = '#dsa';
                            }
                          } else if (rec.target.startsWith('/')) {
                            window.location.hash = `#${rec.target.replace('/', '')}`;
                          } else {
                            window.location.hash = rec.target;
                          }
                        }}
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

              {/* INTERACTIVE HEATMAP PANEL (SIDEBAR SWAPPED) */}
              <div className="bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl p-5 backdrop-blur-md space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                  <div className="space-y-0.5">
                    <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-400 flex items-center gap-2">
                      <Activity size={14} className="text-[#F97316]" />
                      Activity & Solves Heatmap
                    </h3>
                    <p className="text-[10px] text-zinc-400">Click a square grid cell to inspect notes.</p>
                  </div>
                </div>

                {/* Heatmap Grid inside Sidebar */}
                <div className="py-1 overflow-x-auto custom-scrollbar">
                  <div className="flex gap-2 justify-center">
                    {/* Y-axis weekday Labels */}
                    <div className="flex flex-col justify-between text-[8px] font-mono text-zinc-650 py-0.5 pr-0.5 select-none">
                      <span>Mon</span>
                      <span>Wed</span>
                      <span>Fri</span>
                      <span>Sun</span>
                    </div>

                    {/* Weeks Columns */}
                    <div className="flex gap-1">
                      {weeksGrid.map((week, wIdx) => (
                        <div key={wIdx} className="flex flex-col gap-1">
                          {week.map((day) => {
                            const isSelected = selectedDay && selectedDay.id === day.id;
                            // Color mapping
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
                                whileHover={{ scale: 1.3 }}
                                onClick={() => setSelectedDay(day)}
                                className={`w-2.5 h-2.5 rounded-[2px] border ${colorClass} cursor-pointer transition-all ${
                                  isSelected ? 'ring-1 ring-orange-500 ring-offset-1 ring-offset-black' : ''
                                }`}
                                title={`${day.date}: ${day.solved} submission${day.solved === 1 ? '' : 's'}`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Horizontal months labels */}
                  <div className="flex justify-between text-[7px] font-mono text-zinc-600 pl-6 mt-2 select-none pr-2">
                    {getMonthLabels().map((m, idx) => (
                      <span key={idx}>{m}</span>
                    ))}
                  </div>
                </div>

                {/* Selected Day Details Panel directly below the grid */}
                <div className="bg-[#0E0E10] border border-zinc-850 rounded-2xl p-3.5 space-y-2 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-xl pointer-events-none" />
                  
                  {selectedDay ? (
                    <div className="space-y-2 z-10 relative">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-white font-mono">{selectedDay.date}</span>
                        <span className={`text-[7px] font-bold font-mono px-1.5 py-0.5 rounded border ${
                          selectedDay.solved > 0 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                            : selectedDay.active
                            ? 'bg-orange-500/10 border-orange-500/20 text-orange-400'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                        }`}>
                          {selectedDay.solved > 0 ? 'ACTIVE (SOLVED)' : selectedDay.active ? 'ACTIVE (REVIEW)' : 'REST DAY'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 py-0.5 px-2 bg-zinc-950 border border-zinc-900 rounded-md text-[9px] font-mono text-zinc-400">
                        <Flame size={10} className={selectedDay.solved > 0 ? "text-[#F97316] fill-[#F97316]/10" : "text-zinc-600"} />
                        <span>{selectedDay.solved} submission{selectedDay.solved === 1 ? '' : 's'}</span>
                      </div>

                      <p className="text-[9px] text-zinc-400 font-mono leading-relaxed">
                        "{selectedDay.note}"
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-zinc-600 font-mono text-[9px]">
                      Click grid cell to inspect notes.
                    </div>
                  )}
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
