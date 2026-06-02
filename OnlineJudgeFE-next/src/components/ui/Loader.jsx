import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Cpu } from 'lucide-react';

export default function Loader({
  title = "Evaluating Code",
  subtitle = "Contacting judge compilation sandbox..."
}) {
  const [logIndex, setLogIndex] = useState(0);
  const logs = [
    "Spinning up Docker sandbox instance...",
    "Injecting source buffer code template...",
    "Invoking compiler engine (gcc/g++)...",
    "Running test cases against outputs...",
    "Verifying stack memory maps & TLE bounds...",
    "Retrieving evaluation telemetry details..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setLogIndex((prev) => (prev < logs.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto p-6 bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-3xl backdrop-blur-md flex flex-col items-center text-center space-y-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />
      
      {/* Concentric Loader Animation */}
      <div className="relative w-24 h-24 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border-2 border-dashed border-orange-500/30 rounded-full"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 border border-dashed border-orange-500/10 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-[#F97316]/30 flex items-center justify-center text-[#F97316]"
        >
          <Cpu size={20} className="animate-pulse" />
        </motion.div>
      </div>

      <div className="space-y-1">
        <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-400">{title}</h4>
        <p className="text-[10px] text-zinc-500">{subtitle}</p>
      </div>

      {/* Compiler Log Output Console */}
      <div className="w-full bg-zinc-950/80 border border-zinc-900 rounded-2xl p-3.5 flex flex-col gap-1.5 items-start text-left font-mono text-[9px] text-zinc-400 relative">
        <div className="flex items-center gap-1.5 text-zinc-500 pb-1 border-b border-zinc-900 w-full mb-1">
          <Terminal size={10} className="text-[#F97316]" />
          <span>CONSOLE LOGS</span>
        </div>
        <AnimatePresence mode="popLayout">
          {logs.slice(0, logIndex + 1).map((log, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-1.5"
            >
              <span className="text-[#F97316] select-none">&gt;</span>
              <span>{log}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
