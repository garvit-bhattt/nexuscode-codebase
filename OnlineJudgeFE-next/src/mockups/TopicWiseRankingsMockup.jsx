import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Sparkles } from 'lucide-react';

const TABS = ['DSA', 'SQL', 'OS', 'HLD', 'LLD', 'CN'];

const TOPIC_CARDS = [
  { letter: 'A', name: 'Arrays', rank: '#24', solved: '198/220', rating: 2512, delta: 8, tone: 'easy' },
  { letter: 'S', name: 'Strings', rank: '#31', solved: '156/180', rating: 2401, delta: -2, tone: 'easy' },
  { letter: 'G', name: 'Graphs', rank: '#87', solved: '98/160', rating: 1892, delta: 14, tone: 'medium' },
  { letter: 'T', name: 'Trees', rank: '#62', solved: '84/140', rating: 2108, delta: 4, tone: 'medium' },
  { letter: 'R', name: 'Recursion', rank: '#18', solved: '72/90', rating: 2612, delta: 11, tone: 'easy' },
  { letter: 'B', name: 'Bitmask', rank: '#142', solved: '18/60', rating: 1420, delta: 0, tone: 'hard' },
];

const FULL_BREAKDOWN = [
  { topic: 'Dynamic Programming', solved: 142, total: 180, rating: 2841, rank: 12, delta: 45, color: 'easy' },
  { topic: 'Recursion', solved: 72, total: 90, rating: 2612, rank: 18, delta: 22, color: 'easy' },
  { topic: 'Graphs', solved: 98, total: 160, rating: 1892, rank: 87, delta: -12, color: 'medium' },
  { topic: 'Bitmask', solved: 18, total: 60, rating: 1420, rank: 142, delta: 0, color: 'hard' },
];

const toneStyles = {
  easy: 'bg-gradient-to-br from-emerald-400 to-emerald-700',
  medium: 'bg-gradient-to-br from-amber-400 to-amber-700',
  hard: 'bg-gradient-to-br from-rose-400 to-rose-700',
};

function DeltaPill({ delta }) {
  if (delta > 0) {
    return (
      <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
        <TrendingUp className="w-3 h-3" />
        +{delta}
      </div>
    );
  }
  if (delta < 0) {
    return (
      <div className="flex items-center gap-1 text-rose-400 text-xs font-bold">
        <TrendingDown className="w-3 h-3" />
        {delta}
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1 text-zinc-500 text-xs font-bold">
      <Minus className="w-3 h-3" />
      0
    </div>
  );
}

export default function TopicWiseRankingsMockup() {
  const [activeTab, setActiveTab] = useState('DSA');

  return (
    <div className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col overflow-auto relative font-sans select-none">
      <div className="absolute inset-0 bg-grid opacity-[0.04] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-noise opacity-[0.05] pointer-events-none z-0" />

      <motion.div
        animate={{ x: [0, 30, -30, 0], y: [0, -20, 30, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[5%] left-[5%] w-[500px] h-[500px] rounded-full bg-violet-700/10 blur-[120px] pointer-events-none z-0"
      />
      <motion.div
        animate={{ x: [0, -40, 20, 0], y: [0, 30, -30, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[5%] right-[5%] w-[600px] h-[600px] rounded-full bg-emerald-700/8 blur-[130px] pointer-events-none z-0"
      />

      <div className="relative z-10 p-6 max-w-6xl mx-auto w-full">
        {/* Top bar */}
        <div className="flex items-center justify-between bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl h-14 px-5 mb-6 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 to-blue-500 flex items-center justify-center text-white text-sm font-black">C</div>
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
        <div className="mb-6">
          <h1 className="text-4xl font-extrabold tracking-tight">Topic Rankings</h1>
          <p className="text-zinc-500 text-sm mt-1">See where you stand in each subject · Solve more to climb the ranks</p>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-24 h-10 rounded-xl text-sm font-semibold border transition-all ${
                activeTab === tab
                  ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-500/20'
                  : 'bg-[#0E0E11] border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Hero card: Your best topic */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-[#0E0E11]/90 border border-violet-500/60 rounded-2xl p-6 mb-6 backdrop-blur-md overflow-hidden"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-violet-600 to-blue-500" />
          <div className="flex items-start justify-between">
            <div>
              <div className="text-zinc-500 text-[11px] tracking-widest font-bold flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-amber-400" /> YOUR BEST TOPIC
              </div>
              <h2 className="text-3xl font-extrabold mt-2">Dynamic Programming</h2>
              <p className="text-zinc-500 text-sm mt-1">142 / 180 problems solved</p>

              <div className="mt-8 space-y-5">
                <div>
                  <div className="text-zinc-500 text-xs">Rank</div>
                  <div className="text-amber-400 text-2xl font-extrabold mt-0.5">#12</div>
                </div>
                <div>
                  <div className="text-zinc-500 text-xs">Percentile</div>
                  <div className="text-emerald-400 text-2xl font-extrabold mt-0.5">98.4%</div>
                </div>
              </div>
            </div>

            {/* Rating ring */}
            <div className="relative w-36 h-36">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" stroke="#1f1f2a" strokeWidth="8" fill="none" />
                <motion.circle
                  cx="50" cy="50" r="42"
                  stroke="url(#ringGrad)" strokeWidth="8" fill="none"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: '0 264' }}
                  animate={{ strokeDasharray: '236 264' }}
                  transition={{ duration: 1.4, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#3B82F6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-white text-2xl font-extrabold">2,841</div>
                <div className="text-zinc-500 text-[10px] tracking-widest">RATING</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 3-col topic card grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {TOPIC_CARDS.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl p-5 backdrop-blur-md hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-full ${toneStyles[c.tone]} flex items-center justify-center text-white text-sm font-extrabold`}>
                  {c.letter}
                </div>
                <div>
                  <div className="text-white text-sm font-bold">{c.name}</div>
                  <div className="text-zinc-500 text-[11px]">{c.rank} · {c.solved}</div>
                </div>
              </div>
              <div className="text-zinc-500 text-[11px] tracking-widest">RATING</div>
              <div className="flex items-end justify-between mt-1">
                <div className="text-white text-2xl font-extrabold">{c.rating.toLocaleString()}</div>
                <DeltaPill delta={c.delta} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Full breakdown table */}
        <div className="bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-md">
          <h2 className="text-lg font-bold">Full Topic Breakdown</h2>
          <p className="text-zinc-500 text-xs mt-1">Solve progress across 12 DSA sub-topics</p>

          <div className="grid grid-cols-12 gap-3 px-2 py-3 mt-4 text-[11px] tracking-widest font-bold text-zinc-500 border-b border-zinc-800">
            <div className="col-span-3">TOPIC</div>
            <div className="col-span-4">PROGRESS</div>
            <div className="col-span-2">RATING</div>
            <div className="col-span-1">RANK</div>
            <div className="col-span-2">TREND</div>
          </div>

          <div className="divide-y divide-zinc-900/50">
            {FULL_BREAKDOWN.map((row, i) => {
              const pct = (row.solved / row.total) * 100;
              return (
                <motion.div
                  key={row.topic}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.06 }}
                  className="grid grid-cols-12 gap-3 px-2 py-3 items-center"
                >
                  <div className="col-span-3">
                    <div className="text-white text-sm font-semibold">{row.topic}</div>
                    <div className="text-zinc-500 text-[10px]">{row.solved}/{row.total}</div>
                  </div>
                  <div className="col-span-4">
                    <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1, delay: 0.3 + i * 0.06 }}
                        className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full"
                        style={{ opacity: row.color === 'hard' ? 0.5 : 1 }}
                      />
                    </div>
                  </div>
                  <div className="col-span-2 text-white text-sm font-bold">{row.rating.toLocaleString()}</div>
                  <div className={`col-span-1 text-sm font-bold ${row.rank <= 25 ? 'text-amber-400' : 'text-zinc-400'}`}>#{row.rank}</div>
                  <div className="col-span-2">
                    <DeltaPill delta={row.delta} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
