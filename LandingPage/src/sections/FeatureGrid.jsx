import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const InteractiveEvalUI = () => {
  const [testCases, setTestCases] = useState([
    { id: 1, status: "pending", time: "..." },
    { id: 2, status: "pending", time: "..." },
    { id: 3, status: "pending", time: "..." },
    { id: 4, status: "pending", time: "..." },
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTestCases(prev => prev.map((tc, i) => i === 0 ? { ...tc, status: "passed", time: "12ms" } : tc));
    }, 1000);
    const timer2 = setTimeout(() => {
      setTestCases(prev => prev.map((tc, i) => i === 1 ? { ...tc, status: "passed", time: "08ms" } : tc));
    }, 1800);
    const timer3 = setTimeout(() => {
      setTestCases(prev => prev.map((tc, i) => i === 2 ? { ...tc, status: "passed", time: "10ms" } : tc));
    }, 2400);
    const timer4 = setTimeout(() => {
      setTestCases(prev => prev.map((tc, i) => i === 3 ? { ...tc, status: "passed", time: "15ms" } : tc));
    }, 3200);

    return () => {
      clearTimeout(timer); clearTimeout(timer2); clearTimeout(timer3); clearTimeout(timer4);
    };
  }, []);

  return (
    <div className="w-full h-full bg-[#1e1e1e] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col font-mono text-xs">
      <div className="bg-[#252525] px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="flex gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
        </div>
        <span className="text-white/40 text-[10px] tracking-widest uppercase">Verdict Runner</span>
      </div>
      <div className="p-6 space-y-4 flex-grow">
        <div className="flex justify-between items-end mb-4">
          <div>
            <div className="text-white/40 mb-1">SUBMISSION ID</div>
            <div className="text-terracotta-brand">#NX-88291</div>
          </div>
          <div className="text-right">
            <div className="text-white/40 mb-1">STATUS</div>
            <div className="text-green-500 animate-pulse">EVALUATING</div>
          </div>
        </div>
        <div className="space-y-2">
          {testCases.map((tc) => (
            <motion.div 
              key={tc.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between bg-white/[0.03] p-3 rounded-lg border border-white/5"
            >
              <div className="flex items-center gap-3">
                <span className="text-white/30">TEST CASE {tc.id}</span>
                {tc.status === "passed" && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-green-500 text-[10px] font-bold">✓ PASSED</motion.span>
                )}
              </div>
              <span className="text-white/40">{tc.time}</span>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="p-4 bg-[#1a1a1a] border-t border-white/5 flex justify-between items-center">
        <div className="flex gap-4">
          <span className="text-white/20">MEM: 12.4MB</span>
          <span className="text-white/20">TIME: 45ms</span>
        </div>
        <div className="text-green-500/80 font-bold">AC</div>
      </div>
    </div>
  );
};

const InteractiveEditorUI = () => {
  const codeLines = [
    "def solve(n, k):",
    "    dp = [0] * (n + 1)",
    "    dp[0] = 1",
    "    # Core logic...",
    "    for i in range(1, n + 1):",
    "        for j in range(max(0, i-k), i):",
    "            dp[i] += dp[j]",
    "    return dp[n]"
  ];

  return (
    <div className="w-full h-full bg-[#0d0d0d] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col font-mono text-[11px] lg:text-sm">
      <div className="bg-[#1a1a1a] px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-terracotta-brand font-bold italic">NexusCode</span>
          <span className="text-white/20 text-[10px]">solution.py</span>
        </div>
        <div className="flex gap-3">
          <div className="w-2.5 h-2.5 rounded hover:bg-green-500/40 bg-white/5 transition-colors" />
          <div className="w-2.5 h-2.5 rounded hover:bg-terracotta-brand/40 bg-white/5 transition-colors" />
        </div>
      </div>
      <div className="flex-grow flex">
        <div className="w-12 bg-[#151515] text-white/10 flex flex-col items-center py-6 gap-2 select-none border-r border-white/5">
          {codeLines.map((_, i) => <span key={i}>{i+1}</span>)}
        </div>
        <div className="p-6 text-white/70 leading-[1.8] flex-grow">
          {codeLines.map((line, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: 5 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * i }}
              className="hover:bg-white/[0.02] cursor-text"
            >
              <span className="text-terracotta-brand/60">{line.startsWith("    ") ? "    " : ""}</span>
              {line.trim().startsWith("#") ? <span className="text-white/20 italic">{line.trim()}</span> : line.trim()}
            </motion.div>
          ))}
          <motion.div 
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="inline-block w-2 h-4 bg-terracotta-brand align-middle ml-1"
          />
        </div>
      </div>
    </div>
  );
};

const InteractiveProfileUI = () => {
  return (
    <div className="w-full h-full bg-parchment rounded-2xl border border-border-cream overflow-hidden shadow-2xl flex flex-col font-sans">
      <div className="p-8 border-b border-border-cream flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-warm-sand border-4 border-white shadow-sm flex items-center justify-center text-4xl overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-terracotta-brand/20 to-transparent" />
            👤
          </div>
          <div>
            <h4 className="font-serif text-2xl text-anthropic-near-black">NexusExplorer</h4>
            <div className="flex gap-3 mt-2">
              <span className="px-3 py-1 bg-terracotta-brand/10 text-terracotta-brand text-[10px] font-bold rounded-full tracking-widest uppercase">Rank: Master</span>
              <span className="px-3 py-1 bg-olive-gray/10 text-olive-gray text-[10px] font-bold rounded-full tracking-widest uppercase">LVL 42</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-olive-gray uppercase tracking-widest">Global Rank</div>
          <div className="text-3xl font-serif text-terracotta-brand">#122</div>
        </div>
      </div>
      <div className="p-8 flex-grow">
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="text-center p-4 bg-white/60 rounded-2xl border border-border-cream shadow-sm">
            <div className="text-2xl font-serif text-anthropic-near-black leading-none mb-1">840</div>
            <div className="text-[10px] text-olive-gray uppercase tracking-widest">Solved</div>
          </div>
          <div className="text-center p-4 bg-white/60 rounded-2xl border border-border-cream shadow-sm">
            <div className="text-2xl font-serif text-anthropic-near-black leading-none mb-1">12</div>
            <div className="text-[10px] text-olive-gray uppercase tracking-widest">Badges</div>
          </div>
          <div className="text-center p-4 bg-white/60 rounded-2xl border border-border-cream shadow-sm">
            <div className="text-2xl font-serif text-anthropic-near-black leading-none mb-1">21</div>
            <div className="text-[10px] text-olive-gray uppercase tracking-widest">Streak</div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="text-[10px] text-olive-gray uppercase tracking-widest mb-2 font-bold">Recent Achievements</div>
          <div className="flex gap-4">
            {[1, 2, 3, 4].map(i => (
              <motion.div 
                key={i} 
                whileHover={{ y: -4, scale: 1.1 }}
                className="w-12 h-12 rounded-xl bg-white border border-border-cream shadow-sm flex items-center justify-center text-xl cursor-default"
              >
                {["🏆", "🔥", "📜", "💻"][i-1]}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureGrid = () => {
  const features = [
    {
      title: "Autonomous Evaluation",
      description: "Run code submissions in isolated, secure Docker containers. Automatically grade against hidden test cases without any manual intervention.",
      InteractiveUI: <InteractiveEvalUI />,
      accent: "lightning"
    },
    {
      title: "Algorithmic Challenges",
      description: "Access an extensive library of programming problems across data structures, algorithms, and system design tailored for all skill levels.",
      InteractiveUI: <InteractiveEditorUI />,
      accent: "code"
    },
    {
      title: "Gamified Learning",
      description: "Levels, XP, and achievement badges keep students motivated. Transform the rigorous practice of coding into an engaging journey of growth.",
      InteractiveUI: <InteractiveProfileUI />,
      accent: "gaming"
    }
  ];

  return (
    <section id="platform" className="w-full py-32 px-6 lg:px-8 bg-parchment border-t border-border-cream relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-32 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-xs font-sans tracking-[0.2em] uppercase text-terracotta-brand mb-4 block">Core Capabilities</span>
            <h2 className="font-serif text-4xl md:text-6xl text-anthropic-near-black mb-6 leading-tight">A Complete Academic Ecosystem</h2>
            <p className="font-sans text-xl text-olive-gray max-w-2xl mx-auto leading-relaxed">
              Everything you need to master competitive programming, track student progress, and conduct secure evaluations in one unified platform.
            </p>
          </motion.div>
        </div>

        <div className="space-y-48 lg:space-y-64">
          {features.map((feature, index) => (
            <div key={index} className={`flex flex-col ${index % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"} items-center gap-16 lg:gap-32`}>
              <motion.div 
                initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8 }}
                className="w-full lg:w-1/2"
              >
                <div className="max-w-xl">
                  <div className="flex items-center gap-4 mb-6">
                    <span className="font-serif text-terracotta-brand text-xl">/ 0{index + 1}</span>
                    <h3 className="font-serif text-4xl lg:text-5xl text-anthropic-near-black leading-tight">{feature.title}</h3>
                  </div>
                  <p className="font-sans text-xl text-olive-gray leading-relaxed mb-10">{feature.description}</p>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1 }}
                className="w-full lg:w-1/2"
              >
                <div className="w-full aspect-video rounded-[32px] overflow-hidden flex items-center justify-center p-4 lg:p-8 bg-ivory/50 border border-border-cream shadow-whisper relative group">
                  <div className="w-full h-full transform group-hover:scale-[1.02] transition-transform duration-700">
                    {feature.InteractiveUI}
                  </div>
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureGrid;
