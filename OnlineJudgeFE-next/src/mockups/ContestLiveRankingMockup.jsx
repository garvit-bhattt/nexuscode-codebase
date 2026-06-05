import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Clock, Radio, Trophy, Filter, ChevronDown } from 'lucide-react';

const PROBLEMS = [
  { id: 'A', name: 'Two Sum', solved: true, attempts: 1, points: 100, penalty: 0 },
  { id: 'B', name: 'Min Stack', solved: true, attempts: 1, points: 150, penalty: 0 },
  { id: 'C', name: 'LRU Cache', solved: true, attempts: 1, points: 200, penalty: 0 },
  { id: 'D', name: 'Merge K Lists', solved: true, attempts: 1, points: 250, penalty: 0 },
  { id: 'E', name: 'Word Ladder II', solved: false, attempts: 17, points: 0, penalty: -50 },
  { id: 'F', name: 'Max Flow', solved: false, attempts: 0, points: 0, penalty: 0, untouched: true },
];

const RANKINGS = [
  { rank: 1, name: 'anant_pandey', handle: '★ 7 · @iitb', color: 'bg-violet-600', initials: 'AP', solves: 'ABCDE', failed: 'F', score: 5, penalty: '1:42:18', gold: true },
  { rank: 2, name: 'vikram.s', handle: '★ 6 · @iitm', color: 'bg-blue-500', initials: 'VS', solves: 'ABCDF', failed: 'E', score: 5, penalty: '1:58:42' },
  { rank: 3, name: 'priya.k', handle: '★ 5 · @iiith', color: 'bg-emerald-500', initials: 'PK', solves: 'ABCDE', failed: 'F', score: 5, penalty: '2:08:11' },
  { rank: 4, name: 'arjun_j', handle: '★ 5 · @iisc', color: 'bg-amber-500', initials: 'AJ', solves: 'ABCE', failed: 'DF', score: 4, penalty: '1:32:54' },
  { rank: 42, name: 'you (anant_pandey)', handle: '★ 7 · @iitb', color: 'bg-violet-600', initials: 'YO', solves: 'ABCD', failed: 'EF', score: 4, penalty: '2:14:08', isYou: true },
];

const TABS = ['Overall', 'Friends', 'College'];

const PROBLEM_IDS = ['A', 'B', 'C', 'D', 'E', 'F'];

function ProblemCell({ id, solved, failed }) {
  if (solved) {
    return (
      <div className="w-6 h-6 rounded-md bg-emerald-500 flex items-center justify-center text-white text-[10px] font-bold">
        {id}
      </div>
    );
  }
  if (failed) {
    return (
      <div className="w-6 h-6 rounded-md bg-rose-500 flex items-center justify-center text-white text-[10px] font-bold">
        {id}
      </div>
    );
  }
  return (
    <div className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center text-zinc-500 text-[10px] font-bold">
      {id}
    </div>
  );
}

export default function ContestLiveRankingMockup() {
  const [activeTab, setActiveTab] = useState('Overall');
  const [seconds, setSeconds] = useState(6472); // 1:47:52

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  return (
    <div className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col overflow-auto relative font-sans select-none">
      <div className="absolute inset-0 bg-grid opacity-[0.04] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-noise opacity-[0.05] pointer-events-none z-0" />

      <motion.div
        animate={{ x: [0, 30, -30, 0], y: [0, -20, 30, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[2%] left-[10%] w-[500px] h-[500px] rounded-full bg-violet-700/10 blur-[120px] pointer-events-none z-0"
      />
      <motion.div
        animate={{ x: [0, -40, 20, 0], y: [0, 30, -30, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[5%] right-[5%] w-[600px] h-[600px] rounded-full bg-rose-700/8 blur-[130px] pointer-events-none z-0"
      />

      <div className="relative z-10 p-6 max-w-7xl mx-auto w-full">
        {/* Top bar */}
        <div className="flex items-center justify-between bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl h-14 px-5 mb-6 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 to-blue-500 flex items-center justify-center text-white text-sm font-black">C</div>
            <span className="text-base font-black tracking-tight">codejudge<span className="text-violet-400">.io</span></span>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 h-9 rounded-full bg-rose-500/15 border border-rose-500/40">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="w-2.5 h-2.5 rounded-full bg-rose-500"
              />
              <span className="text-rose-300 text-xs font-bold tracking-widest">LIVE</span>
            </div>
            <div className="flex items-center gap-2 px-4 h-9 rounded-lg bg-[#0E0E16] border border-zinc-800">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span className="text-zinc-500 text-[11px]">TIME LEFT</span>
              <span className="text-white text-sm font-bold font-mono">{time}</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a className="hover:text-white cursor-pointer">Problems</a>
            <a className="hover:text-white cursor-pointer">Contests</a>
            <a className="hover:text-white cursor-pointer">Leaderboard</a>
            <a className="hover:text-white cursor-pointer">Discuss</a>
          </div>
          <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center text-white text-sm font-bold">AP</div>
        </div>

        {/* Contest header */}
        <div className="relative bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl p-6 mb-6 backdrop-blur-md overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-violet-600 to-blue-500" />
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-2xl font-extrabold">ByteForge #12 — Live Ranking</h1>
              <p className="text-zinc-400 text-sm mt-1">ICPC-style · 6 problems · 2,847 participants · 3,142 submissions</p>
            </div>
            <div className="flex gap-10">
              <div>
                <div className="text-zinc-500 text-[11px] tracking-widest">PARTICIPANTS</div>
                <div className="text-white text-2xl font-extrabold mt-1">2,847</div>
              </div>
              <div>
                <div className="text-zinc-500 text-[11px] tracking-widest">SUBMISSIONS</div>
                <div className="text-white text-2xl font-extrabold mt-1">3,142</div>
              </div>
              <div>
                <div className="text-zinc-500 text-[11px] tracking-widest">AC RATE</div>
                <div className="text-emerald-400 text-2xl font-extrabold mt-1">38.2%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Two-col layout */}
        <div className="grid grid-cols-12 gap-6">
          {/* Left: Your progress */}
          <div className="col-span-3 bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl p-5 backdrop-blur-md">
            <h2 className="text-base font-bold">Your Progress</h2>
            <p className="text-zinc-500 text-xs mt-1">4 / 6 solved · Rank 42</p>

            <div className="mt-5 space-y-3">
              {PROBLEMS.map((p) => (
                <div key={p.id} className="flex items-center gap-3 py-1">
                  {p.untouched ? (
                    <div className="w-6 h-6 rounded-full border-2 border-zinc-600 flex items-center justify-center" />
                  ) : p.solved ? (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-zinc-800 border-2 border-rose-500 flex items-center justify-center">
                      <X className="w-3.5 h-3.5 text-rose-400" strokeWidth={3} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-semibold truncate">
                      {p.id}. {p.name}
                    </div>
                    <div className="text-zinc-500 text-[11px]">
                      {p.untouched ? 'not opened' : `+${p.solved ? 1 : 0} · ${p.attempts} attempts`}
                    </div>
                  </div>
                  <div
                    className={`text-[11px] font-bold ${
                      p.solved ? 'text-emerald-400' : p.untouched ? 'text-zinc-600' : 'text-rose-400'
                    }`}
                  >
                    {p.solved ? `+${p.points}` : p.untouched ? '—' : p.penalty}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-zinc-800 mt-5 pt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Total solves</span>
                <span className="text-white font-bold">4 / 6</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Penalty time</span>
                <span className="text-white font-bold">2:14:08</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-zinc-800/50">
                <span className="text-zinc-500">Score</span>
                <span className="text-emerald-400 text-2xl font-extrabold">700</span>
              </div>
            </div>
          </div>

          {/* Right: Live ranking table */}
          <div className="col-span-9 bg-[#0E0E11]/90 border border-zinc-800/80 rounded-2xl p-5 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2">
                {TABS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 h-9 rounded-xl text-sm font-semibold border transition-all ${
                      activeTab === tab
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-[#0E0E16] border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 px-3 h-9 rounded-lg bg-[#0E0E16] border border-zinc-800 text-xs">
                <Filter className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-zinc-500">Filter:</span>
                <span className="text-white font-semibold">All divisions</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-3 px-3 py-2 text-[11px] font-bold tracking-widest text-zinc-500 border-b border-zinc-800">
              <div className="col-span-1">#</div>
              <div className="col-span-4">USER</div>
              <div className="col-span-3">A B C D E F</div>
              <div className="col-span-2">SCORE</div>
              <div className="col-span-2">PENALTY</div>
            </div>

            <div className="space-y-1.5 mt-2">
              {RANKINGS.map((r, i) => (
                <motion.div
                  key={r.rank}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`grid grid-cols-12 gap-3 px-3 py-3 items-center rounded-xl border transition-colors ${
                    r.isYou
                      ? 'bg-violet-600/15 border-violet-500/50'
                      : r.gold
                      ? 'bg-[#0E0E16] border-amber-500/30'
                      : 'bg-[#0E0E16] border-zinc-800'
                  }`}
                >
                  <div className={`col-span-1 text-xl font-extrabold ${r.gold ? 'text-amber-400' : r.isYou ? 'text-violet-300' : 'text-zinc-400'}`}>
                    {r.rank}
                  </div>
                  <div className="col-span-4 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${r.color} flex items-center justify-center text-white text-[11px] font-bold`}>
                      {r.initials}
                    </div>
                    <div>
                      <div className="text-white text-sm font-semibold">{r.name}</div>
                      <div className="text-zinc-500 text-[11px]">{r.handle}</div>
                    </div>
                  </div>
                  <div className="col-span-3 flex gap-1">
                    {PROBLEM_IDS.map((pid) => {
                      const solved = r.solves.includes(pid);
                      const failed = r.failed.includes(pid);
                      return <ProblemCell key={pid} id={pid} solved={solved} failed={failed} />;
                    })}
                  </div>
                  <div className={`col-span-2 text-lg font-extrabold ${r.gold ? 'text-amber-400' : 'text-white'}`}>
                    {r.score}
                  </div>
                  <div className="col-span-2 text-white text-sm font-semibold">{r.penalty}</div>
                </motion.div>
              ))}
            </div>

            <div className="text-zinc-500 text-xs mt-4 px-3">Showing 1–50 of 2,847 participants</div>
          </div>
        </div>
      </div>
    </div>
  );
}
