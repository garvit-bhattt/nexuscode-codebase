import React, { useState, useEffect } from 'react';
import { Trophy, Calendar, Clock, Search, ArrowRight, Lock, Monitor, CheckCircle2, Sparkles, TrendingUp, User, Users, Play, Filter, ChevronRight, X, Bell, Shield, Medal, ChevronLeft } from 'lucide-react';

export default function ContestWorkspace() {
  const [activeTab, setActiveTab] = useState('all'); // all | my | registered
  const [searchQuery, setSearchQuery] = useState('');
  const [ruleFilter, setRuleFilter] = useState(''); // '' | 'ACM' | 'OI'
  const [statusFilter, setStatusFilter] = useState(''); // '' | 'running' | 'upcoming' | 'ended'
  
  const [registeredIds, setRegisteredIds] = useState([102, 104]); // pre-registered contests
  const [selectedContest, setSelectedContest] = useState(null); // contest for preview drawer
  const [bellSubscribed, setBellSubscribed] = useState([102]);

  // Mock list of contests
  const contests = [
    {
      id: 101,
      title: 'NexusCode Biweekly Challenge #14',
      status: 0, // running
      statusLabel: 'Running',
      rule_type: 'ACM',
      start_time: '2026-06-02T12:00:00+05:30',
      end_time: '2026-06-02T15:00:00+05:30',
      duration: '3 Hours',
      contest_type: 'Public',
      platform_type: 'Web Friendly',
      participants: 1240,
      problems: [
        { id: 'A', title: 'Two Sum II', difficulty: 'Easy', points: 100, solved: true },
        { id: 'B', title: 'LRU Cache Frame allocation', difficulty: 'Medium', points: 200, solved: false },
        { id: 'C', title: 'Verify Routing Hops Path', difficulty: 'Medium', points: 300, solved: false },
        { id: 'D', title: 'Design TinyURL Map', difficulty: 'Hard', points: 500, solved: false }
      ]
    },
    {
      id: 102,
      title: 'Global Algorithm Cup (ACM Mode)',
      status: 1, // upcoming
      statusLabel: 'Upcoming',
      rule_type: 'ACM',
      start_time: '2026-06-04T18:00:00+05:30',
      end_time: '2026-06-04T21:00:00+05:30',
      duration: '3 Hours',
      contest_type: 'Public',
      platform_type: 'Desktop Only',
      participants: 852,
      problems: [
        { id: 'A', title: 'Valid Parentheses String', difficulty: 'Easy', points: 100 },
        { id: 'B', title: 'Process CPU Queue scheduler', difficulty: 'Medium', points: 250 },
        { id: 'C', title: 'Topology Packet Trace', difficulty: 'Hard', points: 400 }
      ]
    },
    {
      id: 103,
      title: 'OI Olympiad Selection Test #3',
      status: 1, // upcoming
      statusLabel: 'Upcoming',
      rule_type: 'OI',
      start_time: '2026-06-08T10:00:00+05:30',
      end_time: '2026-06-08T15:00:00+05:30',
      duration: '5 Hours',
      contest_type: 'Private',
      platform_type: 'Desktop Only',
      participants: 145,
      problems: [
        { id: 'A', title: 'Grid Graph Traversal', difficulty: 'Easy', points: 100 },
        { id: 'B', title: 'Min Heap Stack Operations', difficulty: 'Medium', points: 300 },
        { id: 'C', title: 'TCP Segment Sequence Alignment', difficulty: 'Hard', points: 600 }
      ]
    },
    {
      id: 104,
      title: 'Database SQL Optimization Blitz',
      status: 1, // upcoming
      statusLabel: 'Upcoming',
      rule_type: 'OI',
      start_time: '2026-06-12T20:00:00+05:30',
      end_time: '2026-06-12T22:00:00+05:30',
      duration: '2 Hours',
      contest_type: 'Public',
      platform_type: 'Web Friendly',
      participants: 412,
      problems: [
        { id: 'A', title: 'Group SQL Average Machine Process Time', difficulty: 'Medium', points: 200 }
      ]
    },
    {
      id: 105,
      title: 'NexusCode Weekly Challenge #13',
      status: -1, // ended
      statusLabel: 'Ended',
      rule_type: 'ACM',
      start_time: '2026-05-28T14:00:00+05:30',
      end_time: '2026-05-28T17:00:00+05:30',
      duration: '3 Hours',
      contest_type: 'Public',
      platform_type: 'Web Friendly',
      participants: 1890,
      problems: [
        { id: 'A', title: 'Reverse Linked List', difficulty: 'Easy', points: 100, solved: true },
        { id: 'B', title: 'Merge Intervals', difficulty: 'Medium', points: 200, solved: true },
        { id: 'C', title: 'Binary Tree Maximum Path Sum', difficulty: 'Hard', points: 400, solved: false }
      ]
    },
    {
      id: 106,
      title: 'System Design Interview Prep Contest #4',
      status: -1, // ended
      statusLabel: 'Ended',
      rule_type: 'OI',
      start_time: '2026-05-22T19:00:00+05:30',
      end_time: '2026-05-22T22:00:00+05:30',
      duration: '3 Hours',
      contest_type: 'Public',
      platform_type: 'Web Friendly',
      participants: 940,
      problems: [
        { id: 'A', title: 'Design TinyURL Shortener', difficulty: 'Medium', points: 300, solved: true },
        { id: 'B', title: 'Design Parking Lot SOLID structure', difficulty: 'Medium', points: 300, solved: true }
      ]
    },
    {
      id: 107,
      title: 'Operating Systems & Kernels Lab Contest',
      status: -1, // ended
      statusLabel: 'Ended',
      rule_type: 'OI',
      start_time: '2026-05-15T10:00:00+05:30',
      end_time: '2026-05-15T13:00:00+05:30',
      duration: '3 Hours',
      contest_type: 'Private',
      platform_type: 'Desktop Only',
      participants: 80,
      problems: [
        { id: 'A', title: 'LRU Page Fault Simulation', difficulty: 'Medium', points: 300, solved: true }
      ]
    }
  ];

  const handleRegister = (id) => {
    if (registeredIds.includes(id)) {
      setRegisteredIds(prev => prev.filter(rId => rId !== id));
    } else {
      setRegisteredIds(prev => [...prev, id]);
    }
  };

  const handleToggleBell = (id) => {
    if (bellSubscribed.includes(id)) {
      setBellSubscribed(prev => prev.filter(bId => bId !== id));
    } else {
      setBellSubscribed(prev => [...prev, id]);
    }
  };

  // Filter logic
  const filteredContests = contests.filter(c => {
    // Search keyword
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Rule type
    const matchesRule = ruleFilter ? c.rule_type === ruleFilter : true;
    
    // Status filter
    let matchesStatus = true;
    if (statusFilter === 'running') matchesStatus = c.status === 0;
    else if (statusFilter === 'upcoming') matchesStatus = c.status === 1;
    else if (statusFilter === 'ended') matchesStatus = c.status === -1;
    
    // Tab filter
    let matchesTab = true;
    if (activeTab === 'my') {
      matchesTab = registeredIds.includes(c.id);
    } else if (activeTab === 'registered') {
      matchesTab = registeredIds.includes(c.id) && c.status === 1;
    }
    
    return matchesSearch && matchesRule && matchesStatus && matchesTab;
  });

  return (
    <div className="h-full w-full bg-[#030303] text-[#F4F4F5] p-6 md:p-8 flex flex-col items-center overflow-y-auto select-none relative pb-20">
      {/* Background radiant ambient glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[300px] bg-gradient-to-r from-[#6366F1]/5 via-[#06B6D4]/5 to-[#10B981]/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="w-full max-w-6xl space-y-8 z-10">
        
        {/* ── TOP HERO HEADER & METRICS GRID ─────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          
          {/* Hero Promo Box */}
          <div className="lg:col-span-2 p-6 md:p-8 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#6366F1]/5 to-[#06B6D4]/5 opacity-50 group-hover:opacity-80 transition-opacity" />
            <div className="absolute top-0 right-0 w-[200px] h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#06B6D4]/10 via-transparent to-transparent pointer-events-none" />
            
            <div className="space-y-4 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-xs font-semibold text-[#8B5CF6]">
                <Trophy size={13} className="animate-bounce" />
                Featured Tournament
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Global Code Arena <span className="text-[#06B6D4]">ACM Cup #24</span>
              </h1>
              <p className="text-xs md:text-sm text-[#A1A1AA] max-w-lg leading-relaxed">
                Compete against top developers in high-stakes algorithmic optimization. Build fast, test-first solutions on secure proctored environments.
              </p>
            </div>

            {/* Countdown / Stats */}
            <div className="flex flex-wrap gap-6 items-center pt-8 border-t border-[#1F1F23]/80 mt-6 relative z-10 justify-between">
              <div className="flex gap-4 items-center">
                <div className="text-center bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2 w-14">
                  <span className="text-lg font-bold text-white font-mono block">02</span>
                  <span className="text-[9px] uppercase text-[#A1A1AA] tracking-wider font-semibold">Days</span>
                </div>
                <div className="text-center bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2 w-14">
                  <span className="text-lg font-bold text-white font-mono block">05</span>
                  <span className="text-[9px] uppercase text-[#A1A1AA] tracking-wider font-semibold">Hrs</span>
                </div>
                <div className="text-center bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2 w-14">
                  <span className="text-lg font-bold text-[#06B6D4] font-mono block">34</span>
                  <span className="text-[9px] uppercase text-[#A1A1AA] tracking-wider font-semibold">Mins</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleRegister(102)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-lg active:scale-95 cursor-pointer border ${
                    registeredIds.includes(102)
                      ? 'bg-transparent border-[#10B981] text-[#10B981] shadow-none'
                      : 'bg-[#6366F1] hover:bg-[#5254D8] text-white border-transparent shadow-[#6366F1]/10'
                  }`}
                >
                  {registeredIds.includes(102) ? '✓ Registered' : 'Register Now'}
                </button>
                <button 
                  onClick={() => setSelectedContest(contests.find(c => c.id === 102))}
                  className="px-4 py-2.5 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-semibold text-white rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>

          {/* User Contest Profile & Metrics Box */}
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block">Your Competition Metrics</span>
              
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-[10px] text-[#A1A1AA] block">Current Rating</span>
                  <span className="text-3xl font-extrabold text-white font-mono leading-none">1,684</span>
                  <span className="text-[10px] font-bold text-[#10B981] ml-1.5 font-mono">+42 Last Event</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-[#A1A1AA] block">Global Rank</span>
                  <span className="text-lg font-bold text-white font-mono">#420</span>
                  <span className="text-[9px] text-[#06B6D4] font-semibold">Top 4.2%</span>
                </div>
              </div>

              {/* rating history sparkline chart (inline SVG) */}
              <div className="pt-3 h-14 w-full">
                <svg className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="sparkline-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366F1" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#6366F1" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  {/* Grid Lines */}
                  <line x1="0" y1="40" x2="100%" y2="40" stroke="#1F1F23" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="0" y1="15" x2="100%" y2="15" stroke="#1F1F23" strokeWidth="1" strokeDasharray="4 4" />

                  {/* Sparkline Area */}
                  <path
                    d="M0,50 Q40,35 80,45 T160,25 T240,15 T320,8 L320,50 L0,50 Z"
                    fill="url(#sparkline-grad)"
                    className="w-full"
                  />
                  {/* Sparkline Path */}
                  <path
                    d="M0,50 Q40,35 80,45 T160,25 T240,15 T320,8"
                    fill="none"
                    stroke="#6366F1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="w-full"
                  />
                  {/* Sparkline Points */}
                  <circle cx="320" cy="8" r="4.5" fill="#06B6D4" stroke="white" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6 border-t border-[#1F1F23]/60 pt-4">
              <div className="text-left">
                <span className="text-[10px] text-[#A1A1AA] block">Attended</span>
                <span className="text-sm font-bold text-white font-mono">14 Contests</span>
              </div>
              <div className="text-left">
                <span className="text-[10px] text-[#A1A1AA] block">Accuracy</span>
                <span className="text-sm font-bold text-white font-mono">92.4% Solve</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── TABS & FILTER HUB ──────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-[#1F1F23] pb-4">
          {/* Tabs navigation */}
          <div className="flex items-center gap-1.5 bg-[#0F0F11] border border-[#1F1F23] p-1 rounded-xl w-full md:w-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#1F1F23] text-white border border-[#3A3A40]'
                  : 'text-[#A1A1AA] hover:text-white border border-transparent'
              }`}
            >
              All Tournaments
            </button>
            <button
              onClick={() => setActiveTab('my')}
              className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'my'
                  ? 'bg-[#1F1F23] text-white border border-[#3A3A40]'
                  : 'text-[#A1A1AA] hover:text-white border border-transparent'
              }`}
            >
              My Portfolio
            </button>
            <button
              onClick={() => setActiveTab('registered')}
              className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'registered'
                  ? 'bg-[#1F1F23] text-white border border-[#3A3A40]'
                  : 'text-[#A1A1AA] hover:text-white border border-transparent'
              }`}
            >
              Scheduled ({registeredIds.length})
            </button>
          </div>

          {/* Quick Filters Group */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Rule Selector */}
            <div className="flex items-center gap-1 bg-[#0F0F11] border border-[#1F1F23] rounded-xl px-3 py-2 text-xs text-[#A1A1AA]">
              <Filter size={13} />
              <select
                value={ruleFilter}
                onChange={(e) => setRuleFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-white cursor-pointer"
              >
                <option value="" className="bg-[#0F0F11]">All Rules</option>
                <option value="ACM" className="bg-[#0F0F11]">ACM Mode</option>
                <option value="OI" className="bg-[#0F0F11]">OI Mode</option>
              </select>
            </div>

            {/* Status Selector */}
            <div className="flex items-center gap-1 bg-[#0F0F11] border border-[#1F1F23] rounded-xl px-3 py-2 text-xs text-[#A1A1AA]">
              <Clock size={13} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-white cursor-pointer"
              >
                <option value="" className="bg-[#0F0F11]">All Statuses</option>
                <option value="running" className="bg-[#0F0F11]">Running</option>
                <option value="upcoming" className="bg-[#0F0F11]">Upcoming</option>
                <option value="ended" className="bg-[#0F0F11]">Ended</option>
              </select>
            </div>

            {/* Search Box */}
            <div className="flex items-center gap-2 bg-[#0F0F11] border border-[#1F1F23] rounded-xl px-3.5 py-2 text-xs w-full md:w-48 focus-within:border-[#6366F1] transition-all">
              <Search size={13} className="text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search code cups..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-white w-full placeholder-[#52525B]"
              />
            </div>
          </div>
        </div>

        {/* ── CONTESTS GRID / LIST ───────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredContests.length === 0 ? (
            <div className="col-span-2 text-center py-16 bg-[#0B0B0C] border border-[#1F1F23] rounded-2xl flex flex-col justify-center items-center gap-3">
              <Trophy size={36} className="text-[#52525B]" />
              <p className="text-xs uppercase text-[#A1A1AA] tracking-wider font-bold">No Tournaments Found</p>
              <p className="text-[11px] text-[#52525B]">Try altering search parameters or filters.</p>
            </div>
          ) : (
            filteredContests.map((c) => {
              const isRegistered = registeredIds.includes(c.id);
              const isBellSubscribed = bellSubscribed.includes(c.id);

              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedContest(c)}
                  className={`p-6 rounded-2xl border bg-[#0F0F11] hover:border-[#6366F1]/50 hover:bg-[#0F0F11]/80 hover:shadow-xl hover:shadow-[#6366F1]/5 transition-all duration-300 flex flex-col justify-between relative group cursor-pointer ${
                    c.status === 0
                      ? 'border-emerald-500/30 hover:border-emerald-500/50'
                      : 'border-[#1F1F23]'
                  }`}
                >
                  {/* Status Indicators */}
                  <div className="absolute top-0 left-6 right-6 h-[2px] rounded-full overflow-hidden pointer-events-none">
                    <div className={`h-full ${
                      c.status === 0 ? 'bg-[#10B981] w-2/3' : c.status === 1 ? 'bg-[#6366F1] w-1/4' : 'bg-transparent'
                    }`} />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      {/* State Badge */}
                      <div className="flex items-center gap-2">
                        {c.status === 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-wide border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Live
                          </span>
                        )}
                        {c.status === 1 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-indigo-500/10 text-[#8B5CF6] text-[10px] font-bold uppercase tracking-wide border border-[#6366F1]/20">
                            Upcoming
                          </span>
                        )}
                        {c.status === -1 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-white/[0.03] text-[#A1A1AA] text-[10px] font-bold uppercase tracking-wide border border-[#1F1F23]">
                            Ended
                          </span>
                        )}

                        {c.platform_type === 'Desktop Only' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#1F1F23] text-[#A1A1AA] text-[9px] font-semibold bg-[#070708]">
                            <Monitor size={10} /> App Only
                          </span>
                        )}
                      </div>

                      {/* Reminder / Settings buttons */}
                      {c.status === 1 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleBell(c.id);
                            }}
                            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                              isBellSubscribed 
                                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' 
                                : 'border-[#1F1F23] text-[#52525B] hover:text-white'
                            }`}
                            title={isBellSubscribed ? 'Notifications Enabled' : 'Notify Me'}
                          >
                            <Bell size={12} />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-white group-hover:text-[#06B6D4] transition-colors leading-snug flex items-center gap-2">
                        {c.title}
                        {c.contest_type !== 'Public' && <Lock size={12} className="text-[#F43F5E]" />}
                      </h3>
                      <div className="flex items-center gap-3 text-[10px] text-[#A1A1AA] font-mono">
                        <span className="flex items-center gap-1"><Calendar size={11} /> {new Date(c.start_time).toLocaleDateString([], { month: 'short', day: '2-digit' })}</span>
                        <span className="flex items-center gap-1"><Clock size={11} /> {c.duration}</span>
                        <span className="flex items-center gap-1"><Users size={11} /> {c.participants} competitors</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-[#1F1F23]/60 mt-5">
                    {/* Tags */}
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded border ${
                        c.rule_type === 'ACM' 
                          ? 'border-[#06B6D4]/30 text-[#06B6D4] bg-[#06B6D4]/5' 
                          : 'border-[#F59E0B]/30 text-[#F59E0B] bg-[#F59E0B]/5'
                      }`}>
                        {c.rule_type} Rule
                      </span>
                      {isRegistered && c.status === 1 && (
                        <span className="px-2 py-0.5 text-[9px] font-bold rounded border border-emerald-500/20 text-emerald-500 bg-emerald-500/5">
                          Registered
                        </span>
                      )}
                    </div>

                    {/* CTA Button */}
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-white group-hover:text-[#6366F1] transition-colors">
                      {c.status === 0 && 'Enter Arena'}
                      {c.status === 1 && 'View Details'}
                      {c.status === -1 && 'Solve Tasks'}
                      <ChevronRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── DETAILED CONTEST SLIDE DRAWER PREVIEW ───────────────────────────── */}
      {selectedContest && (
        <div className="fixed inset-0 z-[100] flex justify-end animate-fadeIn">
          {/* Overlay background */}
          <div 
            onClick={() => setSelectedContest(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-all"
          />

          {/* Slide out Panel */}
          <div className="w-full max-w-md bg-[#0F0F11] border-l border-[#1F1F23] h-full z-10 flex flex-col justify-between shadow-2xl relative animate-slideLeft">
            
            {/* Header section */}
            <div className="p-6 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[9px] font-bold tracking-wider uppercase text-[#06B6D4] block">{selectedContest.rule_type} Ruleset</span>
                <h2 className="text-base font-extrabold text-white leading-tight">{selectedContest.title}</h2>
              </div>
              <button 
                onClick={() => setSelectedContest(null)}
                className="p-1.5 rounded-lg border border-[#1F1F23] hover:border-[#3A3A40] text-[#A1A1AA] hover:text-white bg-transparent transition-all cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Content list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Event Timing Banner */}
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center text-[10px] text-[#A1A1AA]">
                  <span>TIMING CONFIGURATION</span>
                  {selectedContest.status === 0 && (
                    <span className="text-emerald-500 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      IN PROGRESS
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">Starts</span>
                    <span className="text-white font-bold">{new Date(selectedContest.start_time).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">Duration</span>
                    <span className="text-white font-bold">{selectedContest.duration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">Format</span>
                    <span className="text-[#6366F1] font-bold">{selectedContest.rule_type} Evaluation</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">Access</span>
                    <span className="text-white font-semibold">{selectedContest.contest_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">Interface</span>
                    <span className="text-[#06B6D4] font-semibold">{selectedContest.platform_type}</span>
                  </div>
                </div>
              </div>

              {/* Tournament Challenges / Problems */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-bold text-white tracking-wider uppercase">
                  <span>Tournament Tasks</span>
                  <span className="text-[#A1A1AA] font-mono font-normal">Score Allocation</span>
                </div>

                <div className="divide-y divide-[#1F1F23]/80 border border-[#1F1F23] rounded-xl overflow-hidden bg-[#070708] text-xs">
                  {selectedContest.problems.map((prob) => (
                    <div key={prob.id} className="flex justify-between items-center p-3.5 hover:bg-[#0F0F11] transition-all">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-[#06B6D4]">{prob.id}</span>
                          <span className="font-semibold text-white">{prob.title}</span>
                          {prob.solved && (
                            <span className="inline-flex text-[9px] text-[#10B981] font-semibold font-sans">✓ Solved</span>
                          )}
                        </div>
                        <span className={`text-[9px] font-semibold ${
                          prob.difficulty === 'Easy' 
                            ? 'text-[#10B981]' 
                            : prob.difficulty === 'Medium' 
                            ? 'text-[#F59E0B]' 
                            : 'text-[#F43F5E]'
                        }`}>{prob.difficulty}</span>
                      </div>
                      <span className="font-mono text-white font-bold">{prob.points} pts</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rules description */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-white tracking-wider uppercase block">Ruleset Guideline</span>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] text-xs text-[#A1A1AA] leading-relaxed space-y-2">
                  {selectedContest.rule_type === 'ACM' ? (
                    <>
                      <p className="font-semibold text-white">ACM/ICPC Ruleset:</p>
                      <ul className="list-disc pl-4 space-y-1">
                        <li>Submissions are graded instantly (Accepted or Rejected).</li>
                        <li>Penalty time accumulates for incorrect submissions before Accepted.</li>
                        <li>Rankings prioritized by total problems solved, then by lowest penalty.</li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-white">OI Olympiad Ruleset:</p>
                      <ul className="list-disc pl-4 space-y-1">
                        <li>Grade scores are finalized after the contest ends.</li>
                        <li>Partial score credits allocated for passing partial testcases.</li>
                        <li>Highest scoring submission of each task is kept.</li>
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Join CTA */}
            <div className="p-6 border-t border-[#1F1F23] bg-[#0B0B0C] flex gap-3">
              {selectedContest.status === 0 && (
                <button 
                  onClick={() => alert(`Entering Arena for contest ${selectedContest.title}...`)}
                  className="flex-1 py-3 bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/10"
                >
                  <Play size={12} className="fill-white" />
                  Enter Live Arena
                </button>
              )}

              {selectedContest.status === 1 && (
                <button 
                  onClick={() => handleRegister(selectedContest.id)}
                  className={`flex-1 py-3 font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer border ${
                    registeredIds.includes(selectedContest.id)
                      ? 'bg-transparent border-[#10B981] text-[#10B981]'
                      : 'bg-[#6366F1] hover:bg-[#5254D8] text-white border-transparent shadow-lg shadow-[#6366F1]/10'
                  }`}
                >
                  {registeredIds.includes(selectedContest.id) ? '✓ Registered' : 'Register for Tournament'}
                </button>
              )}

              {selectedContest.status === -1 && (
                <button 
                  onClick={() => alert(`Practicing problems for contest ${selectedContest.title}...`)}
                  className="flex-1 py-3 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-white font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Play size={12} />
                  Practice Challenges
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
