import React, { useState } from 'react';
import { Terminal, Cpu, Database, CheckCircle2, AlertCircle, Play, RotateCcw, Send, Settings, ArrowRight, FileText, ListTodo } from 'lucide-react';

export default function OSWorkspace() {
  const [activePanel, setActivePanel] = useState('description'); // description | memory | scheduler | submissions
  const [execStatus, setExecStatus] = useState('idle'); // idle | running | success
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState([
    { type: 'system', text: 'NexusOS Kernel v1.08 Initialized.' },
    { type: 'system', text: 'Virtual Address space configured. Page table limits: 4 Frames.' }
  ]);

  // Page replacement frame simulation
  const [pages, setPages] = useState([
    { frame: 0, page: 7, age: 3, status: 'allocated' },
    { frame: 1, page: 0, age: 1, status: 'allocated' },
    { frame: 2, page: 1, age: 2, status: 'allocated' },
    { frame: 3, page: 2, age: 0, status: 'allocated' }
  ]);

  // CPU scheduler process simulator
  const [processes, setProcesses] = useState([
    { pid: 'P1', burst: 8, arrival: 0, priority: 2, status: 'running' },
    { pid: 'P2', burst: 4, arrival: 1, priority: 1, status: 'waiting' },
    { pid: 'P3', burst: 9, arrival: 2, priority: 3, status: 'waiting' }
  ]);

  const handleRunSimulation = () => {
    setExecStatus('running');
    setTerminalLogs(prev => [...prev, { type: 'user', text: 'run lru_simulation --sequence 7,0,1,2,0,3,0,4' }]);
    
    setTimeout(() => {
      setExecStatus('success');
      setTerminalLogs(prev => [
        ...prev,
        { type: 'success', text: 'LRU Algorithm complete. Page Faults: 6. Hits: 2.' },
        { type: 'success', text: 'Page Frames updated. Current mappings: [3, 0, 4, 2]' }
      ]);
      setPages([
        { frame: 0, page: 3, age: 0, status: 'allocated' },
        { frame: 1, page: 0, age: 1, status: 'allocated' },
        { frame: 2, page: 4, age: 2, status: 'allocated' },
        { frame: 3, page: 2, age: 3, status: 'allocated' }
      ]);
    }, 1500);
  };

  const handleSendTerminal = (e) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;
    setTerminalLogs(prev => [...prev, { type: 'user', text: terminalInput }]);
    const cmd = terminalInput.trim().toLowerCase();
    setTerminalInput('');

    setTimeout(() => {
      if (cmd === 'help') {
        setTerminalLogs(prev => [
          ...prev,
          { type: 'system', text: 'Available commands: help | pstable | show_memory | run' }
        ]);
      } else if (cmd === 'pstable') {
        setTerminalLogs(prev => [
          ...prev,
          { type: 'system', text: 'PID\tBurst\tArrival\tState\nP1\t8\t0\tRUNNING\nP2\t4\t1\tREADY\nP3\t9\t2\tREADY' }
        ]);
      } else {
        setTerminalLogs(prev => [
          ...prev,
          { type: 'error', text: `Command not found: ${cmd}. Type "help" for a list of commands.` }
        ]);
      }
    }, 400);
  };

  return (
    <div className="flex h-screen w-screen bg-[#030303] text-[#F4F4F5] font-sans overflow-hidden">
      {/* ── FAR LEFT: SIGNATURE VERTICAL DOCK ───────────────────────────────── */}
      <div className="w-[52px] bg-[#09090B] border-r border-[#1F1F23]/80 flex flex-col items-center py-4 gap-4 flex-shrink-0">
        <button
          onClick={() => setActivePanel('description')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'description'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Problem Requirements"
        >
          <FileText size={18} />
        </button>

        <button
          onClick={() => setActivePanel('memory')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'memory'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="RAM Memory Mapping"
        >
          <Database size={18} />
        </button>

        <button
          onClick={() => setActivePanel('scheduler')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'scheduler'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="CPU Process Queue"
        >
          <Cpu size={18} />
        </button>

        <button
          onClick={() => setActivePanel('submissions')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'submissions'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Simulation History"
        >
          <ListTodo size={18} />
        </button>

        <div className="flex-1" />
        
        <div className="w-8 h-8 rounded-full bg-[#1F1F23] flex items-center justify-center text-xs font-bold text-white border border-[#3A3A40]">
          NC
        </div>
      </div>

      {/* ── LEFT PANE: DESCRIPTION & INSTRUCTIONS ────────────────────────── */}
      <div className="w-[32%] h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 animate-fadeIn">
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'OS Internals Lab'}
            {activePanel === 'memory' && 'RAM Memory Frames'}
            {activePanel === 'scheduler' && 'CPU Process Queue'}
            {activePanel === 'submissions' && 'Submissions Log'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#F43F5E]/10 text-[#F43F5E] border border-[#F43F5E]/20">
            Systems
          </span>
        </div>

        {/* Tab Content Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn">
              <h1 className="text-xl font-bold tracking-tight">LRU Page Replacement</h1>
              <div className="space-y-4 text-xs text-[#A1A1AA] leading-relaxed">
                <p>
                  In operating systems, page replacement algorithms decide which memory page to page out when a new page needs to be allocated.
                </p>
                <p className="font-semibold text-white">Algorithm Constraint Rules:</p>
                <ul className="list-disc pl-4 space-y-2">
                  <li>Keep track of references in sequence.</li>
                  <li>When frame overflow occurs, select the page that has not been referenced for the longest time duration.</li>
                  <li>Output total page faults and final frame arrays.</li>
                </ul>
              </div>

              <div className="p-4 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-3 font-mono text-xs">
                <span className="text-[10px] uppercase font-bold text-[#06B6D4] tracking-wider block">Test Scenario Input sequence</span>
                <div className="bg-[#0E0E10] p-2 rounded text-white flex justify-between">
                  <span>Sequence</span>
                  <span className="text-[#10B981]">7, 0, 1, 2, 0, 3, 0, 4</span>
                </div>
                <div className="bg-[#0E0E10] p-2 rounded text-white flex justify-between">
                  <span>Frame Slots</span>
                  <span className="text-[#6366F1]">4</span>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'memory' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between text-xs pb-2">
                <span className="text-[#A1A1AA]">Physical Memory Frame Mapping (LRU Cache)</span>
                <span className="text-[#10B981] font-semibold font-mono">4KB Pages</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {pages.map((p) => (
                  <div key={p.frame} className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] text-center space-y-2">
                    <span className="text-[9px] uppercase font-bold text-[#A1A1AA]">Frame {p.frame}</span>
                    <div className="text-3xl font-extrabold text-[#06B6D4] font-mono">{p.page}</div>
                    <span className="text-[9px] text-[#A1A1AA] block">Age: {p.age}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePanel === 'scheduler' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between text-xs pb-2">
                <span className="text-[#A1A1AA]">Active PCB Task Control Blocks</span>
                <span className="text-[#6366F1] font-semibold font-mono">Quantum: 2ms</span>
              </div>

              <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] text-xs font-mono">
                <div className="grid grid-cols-4 bg-[#0B0B0C] border-b border-[#1F1F23] p-2.5 font-bold text-white">
                  <div>PID</div>
                  <div>Burst</div>
                  <div>Arrival</div>
                  <div>Status</div>
                </div>
                <div className="divide-y divide-[#1F1F23]/80">
                  {processes.map((proc) => (
                    <div key={proc.pid} className="grid grid-cols-4 p-2.5">
                      <div className="text-white font-bold">{proc.pid}</div>
                      <div className="text-[#06B6D4]">{proc.burst}ms</div>
                      <div>{proc.arrival}</div>
                      <div className={proc.status === 'running' ? 'text-[#10B981] font-semibold' : 'text-[#A1A1AA]'}>
                        {proc.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-lg font-bold text-white font-sans">Simulations History</h2>
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                <div>
                  <span className="text-[#10B981] font-bold block text-sm">Success</span>
                  <span className="text-[#A1A1AA]">1 hour ago</span>
                </div>
                <span className="text-white font-bold text-sm">Page Faults: 6</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── RIGHT PANE: VISUALIZATIONS & TERMINAL INTERACTION ──────────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#070708]">
        {/* Active Visualization Screen */}
        <div className="h-[55%] flex flex-col border-b border-[#1F1F23] bg-[#050506]">
          <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11]">
            <span className="text-xs font-semibold text-white uppercase tracking-wider">Simulation Sandbox Display</span>
            <button
              onClick={handleRunSimulation}
              disabled={execStatus === 'running'}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10"
            >
              <Play size={12} />
              Run Simulation
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-8 relative">
            {execStatus === 'running' && (
              <div className="absolute inset-0 bg-[#030303]/70 z-20 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-t-[#6366F1] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                <p className="text-xs font-semibold text-[#A1A1AA] tracking-wider uppercase">Executing replacement algorithms...</p>
              </div>
            )}

            <div className="w-full max-w-lg space-y-6">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#A1A1AA]">Physical Memory Frame Mapping (LRU Cache representation)</span>
                <span className="text-[#10B981] font-semibold font-mono">Page Size: 4KB</span>
              </div>

              <div className="grid grid-cols-4 gap-4">
                {pages.map((p) => (
                  <div
                    key={p.frame}
                    className="p-4 rounded-xl border border-[#1F1F23] bg-[#0F0F11] text-center space-y-2 flex flex-col justify-between"
                  >
                    <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Frame {p.frame}</span>
                    <div className="text-3xl font-extrabold text-[#06B6D4] font-mono">{p.page}</div>
                    <span className="text-[9px] text-[#A1A1AA] block">Age Weight: {p.age}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Embedded OS Terminal Simulation */}
        <div className="flex-1 flex flex-col min-h-0 bg-[#0E0E10]">
          <div className="px-6 py-2.5 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center justify-between text-xs font-mono text-[#A1A1AA]">
            <span>NEXUS OS TERMINAL CONSOLE</span>
            <span>tty1</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-2 leading-relaxed">
            {terminalLogs.map((log, index) => (
              <div
                key={index}
                className={
                  log.type === 'user'
                    ? 'text-white'
                    : log.type === 'success'
                    ? 'text-[#10B981]'
                    : log.type === 'error'
                    ? 'text-[#F43F5E]'
                    : 'text-[#A1A1AA]'
                }
              >
                {log.type === 'user' ? '$ ' : '>>> '}{log.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSendTerminal} className="border-t border-[#1F1F23] bg-[#0B0B0C] flex items-center px-4 py-2 font-mono text-xs">
            <span className="text-[#6366F1] font-bold mr-2">$</span>
            <input
              type="text"
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              placeholder='Type OS commands here... (try "help" or "pstable")'
              className="flex-1 bg-transparent text-white border-none outline-none focus:ring-0 p-0 placeholder-[#52525B]"
            />
          </form>
        </div>
      </div>
    </div>
  );
}
