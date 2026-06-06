import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, Medal, TrendingUp, TrendingDown, Trophy, ChevronDown } from 'lucide-react';

const TOP_THREE = [
  { rank: 2, name: 'meera_codes', handle: '@iitb', rating: 2847, star: 5, color: 'from-zinc-200 to-zinc-500', initials: 'MC', solved: 1923 },
  { rank: 1, name: 'anant_pandey', handle: 'Grandmaster · @iitb', rating: 3142, star: 7, color: 'from-amber-300 to-amber-700', initials: 'AP', solved: 2104 },
  { rank: 3, name: 'rahul_dp', handle: '@nitw', rating: 2654, star: 5, color: 'from-orange-300 to-orange-700', initials: 'RD', solved: 1847 },
];

const RANKINGS = [
  { rank: 4, name: 'vikram.s', handle: '@iitm · Candidate Master', rating: 2489, color: 'bg-blue-500', initials: 'VS', solved: 1847, streak: 42 },
  { rank: 5, name: 'priya.k', handle: '@iiith · Expert', rating: 2341, color: 'bg-emerald-500', initials: 'PK', solved: 1724, streak: 28 },
  { rank: 6, name: 'arjun_j', handle: '@iisc · Specialist', rating: 2198, color: 'bg-amber-500', initials: 'AJ', solved: 1602, streak: 15 },
  { rank: 7, name: 'naina.r', handle: '@bits · Specialist', rating: 2054, color: 'bg-pink-500', initials: 'NR', solved: 1488, streak: 9 },
];

const TABS = ['Weekly', 'All-time', 'Friends'];

export default function GlobalLeaderboardMockup() {
  const [activeTab, setActiveTab] = useState('All-time');

  return (
    <div className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col overflow-auto relative font-sans select-none">
      {/* Background grids and noise */}
      <div className="absolute inset-0 bg-grid opacity-[0.04] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-noise opacity-[0.05] pointer-events-none z-0" />

      {/* Ambient glows */}
      <motion.div
        animate={{ x: [0, 30, -30, 0], y: [0, -20, 30, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[5%] left-[5%] w-[500px] h-[500px] rounded-full bg-violet-700/10 blur-[120px] pointer-events-none z-0"
      />
      <motion.div
        animate={{ x: [0, -40, 20, 0], y: [0, 30, -30, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[5%] right-[5%] w-[600px] h-[600px] rounded-full bg-blue-700/10 blur-[130px] pointer-events-none z-0"
      />

      <div className="relative z-10 p-6 max-w-6xl mx-auto w-full">
        {/* Top bar */}
        <div className="flex items-center justify-between bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl h-14 px-5 mb-6 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 to-blue-500 flex items-center justify-center text-white text-sm font-black">
              C
            </div>
            <span className="text-base font-black tracking-tight">codejudge<span className="text-violet-400">.io</span></span>
          </div>
          <div className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a className="hover:text-white cursor-pointer">Problems</a>
            <a className="hover:text-white cursor-pointer">Contests</a>
            <a className="text-white font-semibold">Leaderboard</a>
            <a className="hover:text-white cursor-pointer">Discuss</a>
          </div>
          <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center text-white text-sm font-bold">AP</div>
        </div>

        {/* Header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Global Leaderboard</h1>
            <p className="text-zinc-500 text-sm mt-1">Top competitive programmers worldwide · Updated 2 min ago</p>
          </div>
          <div className="flex gap-2">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 h-10 rounded-xl text-sm font-semibold border transition-all ${
                  activeTab === tab
                    ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-500/20'
                    : 'bg-[#0E0E11] border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Podium */}
        <div className="relative bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl p-6 mb-6 backdrop-blur-md">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-amber-500/0 via-amber-500/5 to-amber-500/0 pointer-events-none" />
          <div className="relative flex items-end justify-center gap-5 pt-4">
            {TOP_THREE.map((p) => {
              const isFirst = p.rank === 1;
              return (
                <motion.div
                  key={p.rank}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: p.rank * 0.1 }}
                  className={`relative ${isFirst ? 'w-56 -mt-6' : 'w-52'} bg-[#08080C] border ${
                    isFirst ? 'border-amber-500/60 shadow-2xl shadow-amber-500/10' : 'border-zinc-800'
                  } rounded-2xl p-5 text-center`}
                >
                  {isFirst && (
                    <Crown className="absolute -top-4 left-1/2 -translate-x-1/2 w-7 h-7 text-amber-400" fill="#FCD34D" />
                  )}
                  <div className="relative w-16 h-16 mx-auto mb-3">
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-zinc-900 text-xl font-black`}>
                      {p.rank}
                    </div>
                  </div>
                  <div className="text-white font-bold text-base">{p.name}</div>
                  <div className="text-zinc-500 text-xs mt-1">★ {p.star} · {p.handle}</div>
                  <div className="text-amber-400 text-2xl font-extrabold mt-4">{p.rating.toLocaleString()}</div>
                  <div className="text-zinc-500 text-[10px] tracking-widest mt-0.5">RATING</div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Ranking table */}
        <div className="bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl backdrop-blur-md overflow-hidden">
          <div className="grid grid-cols-12 gap-3 px-6 py-4 text-[11px] font-bold tracking-widest text-zinc-500 border-b border-zinc-800/80">
            <div className="col-span-1">RANK</div>
            <div className="col-span-4">USER</div>
            <div className="col-span-2">SOLVED</div>
            <div className="col-span-2">CONTEST RATING</div>
            <div className="col-span-3">STREAK</div>
          </div>
          {RANKINGS.map((r, i) => {
            const heights = [28, 32, 22, 36, 26];
            const colors = ['bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500'];
            return (
              <motion.div
                key={r.rank}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="grid grid-cols-12 gap-3 px-6 py-4 items-center border-b border-zinc-900/50 last:border-0 hover:bg-zinc-900/30 transition-colors"
              >
                <div className="col-span-1 text-zinc-400 text-base font-bold">{r.rank}</div>
                <div className="col-span-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full ${r.color} flex items-center justify-center text-white text-xs font-bold`}>
                    {r.initials}
                  </div>
                  <div>
                    <div className="text-white text-sm font-semibold">{r.name}</div>
                    <div className="text-zinc-500 text-[11px]">{r.handle}</div>
                  </div>
                </div>
                <div className="col-span-2 text-white text-sm font-semibold">{r.solved.toLocaleString()}</div>
                <div className="col-span-2 text-white text-sm font-bold">{r.rating.toLocaleString()}</div>
                <div className="col-span-3 flex items-center gap-3">
                  <div className="flex items-end gap-0.5 h-8">
                    {heights.map((h, idx) => (
                      <div key={idx} className={`w-2 ${colors[i]} rounded-sm`} style={{ height: `${h}px`, opacity: 0.5 + (idx / 10) }} />
                    ))}
                  </div>
                  <div className="text-zinc-400 text-xs">{r.streak} days</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
