import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Shield, Cpu, Zap, Activity, ChevronDown, Terminal as TerminalIcon, Code2, Share2, Settings, BarChart3 } from 'lucide-react';
import axios from 'axios';
import CodeEditor from './components/CodeEditor';
import Terminal from './components/Terminal';
import { LANGUAGES } from './config/languages';
import gsap from 'gsap';

const App = () => {
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(selectedLang.defaultCode);
  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [results, setResults] = useState(null);
  const terminalRef = useRef(null);

  const runCode = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setShowStats(false);
    
    terminalRef.current?.clear();
    terminalRef.current?.writeln('\x1b[38;5;208m[NexusCode] Initializing Sandbox...\x1b[0m');
    
    try {
      const response = await axios.post(import.meta.env.VITE_API_URL + '/run_code', {
        language_config: selectedLang.config,
        src: code,
        input_data: input,
        max_cpu_time: 2000, // Hard limit of 2 seconds
        max_memory: 256 * 1024 * 1024 // 256MB limit
      }, {
        headers: {
          'X-Judge-Server-Token': import.meta.env.VITE_JUDGE_TOKEN
        }
      });

      const data = response.data;
      
      if (data.err) {
        terminalRef.current?.writeln(`\x1b[31m[ENGINE ERROR] ${data.data}\x1b[0m`);
      } else {
        const res = data.data;
        setResults(res);
        setShowStats(true);

        const RESULT_MAP = {
          0: { label: 'SUCCESS', color: '\x1b[32m' },
          1: { label: 'TIME LIMIT EXCEEDED', color: '\x1b[31m' },
          2: { label: 'TIME LIMIT EXCEEDED', color: '\x1b[31m' },
          3: { label: 'MEMORY LIMIT EXCEEDED', color: '\x1b[31m' },
          4: { label: 'RUNTIME ERROR', color: '\x1b[31m' },
          5: { label: 'SYSTEM ERROR', color: '\x1b[38;5;196m' }
        };

        const status = RESULT_MAP[res.result] || { label: 'FAILED', color: '\x1b[31m' };
        
        terminalRef.current?.writeln(`${status.color}[${status.label}] Execution finished.\x1b[0m`);
        terminalRef.current?.writeln(`\x1b[38;5;208m[STATS] Time: ${res.cpu_time}ms | Memory: ${(res.memory / 1024 / 1024).toFixed(2)}MB\x1b[0m`);
        terminalRef.current?.writeln('-----------------------------------');
        
        // Only show first 1000 characters if output is massive to prevent browser lag
        const displayOutput = res.output?.length > 10000 
          ? res.output.substring(0, 10000) + "\n... (output truncated for performance)"
          : res.output;
          
        terminalRef.current?.writeln(displayOutput || '(No output)');
      }
    } catch (err) {
      terminalRef.current?.writeln(`\x1b[31m[NETWORK ERROR] ${err.message}\x1b[0m`);
    } finally {
      setIsRunning(false);
    }
  };

  const [latency, setLatency] = useState(null);
  const [engineStatus, setEngineStatus] = useState('Checking...');

  useEffect(() => {
    const pingEngine = async () => {
      const start = Date.now();
      try {
        await axios.get(import.meta.env.VITE_API_URL + '/ping', {
          headers: {
            'X-Judge-Server-Token': import.meta.env.VITE_JUDGE_TOKEN
          }
        });
        setLatency(Date.now() - start);
        setEngineStatus('Operational');
      } catch (err) {
        setEngineStatus('Offline');
        setLatency(null);
      }
    };

    pingEngine();
    const interval = setInterval(pingEngine, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-[#050505] text-ivory selection:bg-terracotta/30 overflow-hidden">
      {/* Premium Header */}
      <header className="h-16 flex items-center justify-between px-8 border-b border-white/5 bg-black/40 backdrop-blur-xl z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-terracotta rounded-lg flex items-center justify-center rotate-12 glow-shadow">
              <Code2 size={20} className="text-ivory -rotate-12" />
            </div>
            <h1 className="font-serif text-xl tracking-tight font-bold">Nexus<span className="text-terracotta">Compiler</span></h1>
          </div>

          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                onClick={() => {
                  setSelectedLang(lang);
                  setCode(lang.defaultCode);
                }}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all duration-300 ${
                  selectedLang.id === lang.id 
                    ? 'bg-terracotta text-ivory shadow-lg shadow-terracotta/20 scale-105 z-10' 
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                {lang.name === 'C++' && <Code2 size={12} />}
                {lang.name === 'Python 3' && <TerminalIcon size={12} />}
                {lang.name === 'Java' && <Cpu size={12} />}
                {lang.name === 'JavaScript' && <Zap size={12} />}
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-4 py-2 text-xs font-mono text-white/40 hover:text-white transition-colors">
            <Share2 size={14} /> Share
          </button>
          <div className="h-4 w-px bg-white/10" />
          <button 
            onClick={runCode}
            disabled={isRunning}
            className={`flex items-center gap-3 px-8 py-2.5 rounded-full font-bold text-sm transition-all ${isRunning ? 'bg-white/10 text-white/20' : 'bg-ivory text-black hover:bg-terracotta hover:text-white glow-shadow active:scale-95'}`}
          >
            {isRunning ? (
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
            {isRunning ? 'EXECUTING...' : 'RUN CODE'}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Pane: Editor */}
        <div className="flex-1 relative border-r border-white/5 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/20">
              <Zap size={12} className="text-terracotta" /> Active Source: {selectedLang.config.compile?.src_name || 'main.cpp'}
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor language={selectedLang.monaco} value={code} onChange={setCode} />
          </div>
        </div>

        {/* Right Pane: Input/Output */}
        <div className="w-[450px] p-4 flex flex-col gap-4 bg-black/20">
          {/* Benchmarking Widget */}
          <AnimatePresence>
            {showStats && results && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 glass rounded-2xl border-l-4 border-l-terracotta overflow-hidden relative"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <BarChart3 size={80} />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-terracotta text-[10px] font-mono uppercase tracking-widest font-bold mb-4">
                    <Activity size={14} /> Performance Benchmark
                  </div>
                  <div className="flex items-end justify-between mb-6">
                    <div>
                      <div className="text-3xl font-serif font-bold text-ivory mb-1">{results.cpu_time}ms</div>
                      <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Execution Time</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-serif text-ivory/60">{(results.memory / 1024 / 1024).toFixed(2)}MB</div>
                      <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Memory Usage</div>
                    </div>
                  </div>
                  
                  {/* Speed Visualizer */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono text-white/40 uppercase">
                      <span>Speed vs Codeforces</span>
                      <span className="text-terracotta">Elite Range</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (1000 / (results.cpu_time + 1)) * 50)}%` }}
                        className="h-full bg-gradient-to-r from-terracotta to-orange-400"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 flex flex-col gap-4 min-h-0">
            {/* Input Panel */}
            <div className="h-[200px] flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/20 px-2">
                <TerminalIcon size={12} /> Standard Input
              </div>
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-black/40 border border-white/5 rounded-2xl p-4 font-mono text-sm text-silver outline-none focus:border-terracotta/30 transition-colors resize-none"
                placeholder="Type input here..."
              />
            </div>

            {/* Terminal Panel */}
            <div className="flex-1 flex flex-col gap-2 min-h-0">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/20 px-2">
                <Activity size={12} /> Execution Output
              </div>
              <div className="flex-1 min-h-0">
                <Terminal onReady={(term) => terminalRef.current = term} />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Status */}
      <footer className="h-8 flex items-center justify-between px-8 border-t border-white/5 bg-black/40 text-[10px] font-mono text-white/20 uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${engineStatus === 'Operational' ? 'bg-green-500 status-pulse' : 'bg-red-500'}`} /> 
            Engine: {engineStatus}
          </span>
          {latency !== null && <span>Latency: {latency}ms</span>}
        </div>
        <div className="flex items-center gap-4">
          <span>Sandbox: Isolate Core v1</span>
          <span className="text-white/40">NexusCode.codes © 2026</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
