import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Cpu, Database, CheckCircle2, AlertCircle, Play, RotateCcw, Send, Settings, ArrowRight, FileText, ListTodo, BookOpen, MessageSquare, ShieldAlert, Sparkles, SendHorizontal, TerminalSquare, Info, Home } from 'lucide-react';
import useWorkspaceStore from '../store/useWorkspaceStore';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import CodeEditor from '../components/ui/CodeEditor';
import Input from '../components/ui/Input';

const STATIC_FALLBACK_OS_PROBLEM = {
  title: "LRU Page Replacement Simulation",
  description: `<p>In operating systems, page replacement algorithms decide which memory page to page out when a new page needs to be allocated.</p>
  <p class="font-semibold text-white mt-2">Algorithm Constraint Rules:</p>
  <ul class="list-disc pl-5 space-y-2 text-[#A1A1AA] mt-2">
    <li>Keep track of references in sequence.</li>
    <li>When frame overflow occurs, select the page that has not been referenced for the longest time duration (LRU).</li>
    <li>Output total page faults and final frame arrays.</li>
  </ul>`,
  difficulty: "Hard",
  time_limit: 2000,
  memory_limit: 256,
  tags: ["Systems", "Operating Systems", "Memory Management"]
};

export default function OSWorkspace({ problemId: propProblemId }) {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(380);

  const [activePanel, setActivePanel] = useState('description'); // description | info | memory | scheduler | editorial | discussion | submissions | report
  const [activeConsoleTab, setActiveConsoleTab] = useState('console'); // console | testcase | nexus-ai | notes

  // Store integration hooks
  const loadProblem = useWorkspaceStore((state) => state.loadProblem);
  const activeProblem = useWorkspaceStore((state) => state.activeProblem);
  const storeLoading = useWorkspaceStore((state) => state.loading);

  const [problemId, setProblemId] = useState(propProblemId || null);

  // Local state fallbacks for offline simulation
  const [execStatus, setExecStatus] = useState('idle'); // idle | running | success
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState([
    { type: 'system', text: 'NexusOS Kernel v1.08 Initialized.' },
    { type: 'system', text: 'Virtual Address space configured. Page table limits: 4 Frames.' }
  ]);

  const [notesText, setNotesText] = useState('// OS Internals Notes: LRU Replacement\n- LRU replaces the page that has not been referenced for the longest duration.\n- Page fault occurs when requested page is not in physical frames.\n- Time complexity: O(N * F) where F is frames count.');
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: 'Hello! I am Nexus AI. I can debug kernel schedules, trace virtual address mappings, and explain CPU scheduler logic. Ask me anything!' }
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

  const [testCases, setTestCases] = useState([
    {
      id: 1,
      name: 'Case 1: Basic LRU Allocation',
      input: 'Page request stream: 7, 0, 1, 2\nFrame slots: 4\nInitial state: Empty',
      expected: 'Validation output:\n- Total Page Faults: 4\n- Final Frame Mappings: [7, 0, 1, 2]\n- Status: Success',
      passed: true
    },
    {
      id: 2,
      name: 'Case 2: LRU Replacement & Page Eviction',
      input: 'Page request stream: 7, 0, 1, 2, 0, 3, 0, 4\nFrame slots: 4\nEvicted elements checklist: [7, 1]',
      expected: 'Validation output:\n- Total Page Faults: 6\n- Page Hits: 2\n- Final Frame Mappings: [3, 0, 4, 2]',
      passed: true
    }
  ]);

  const getProblemIdFromHash = () => {
    const hash = window.location.hash;
    const match = hash.match(/\?id=([^&]+)/);
    return match ? match[1] : null;
  };

  useEffect(() => {
    if (propProblemId) {
      setProblemId(propProblemId);
    } else {
      const pid = getProblemIdFromHash();
      setProblemId(pid);
      if (pid) {
        const isAlreadyLoaded = activeProblem && (
          String(activeProblem.id) === String(pid) || 
          String(activeProblem._id) === String(pid)
        );
        if (!isAlreadyLoaded && !storeLoading) {
          loadProblem(pid);
        }
      }
    }
  }, [propProblemId, activeProblem, storeLoading]);

  const handleBackToLobby = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const contestId = urlParams.get('contestId');
    if (contestId) {
      window.history.pushState(null, '', `/contest/${contestId}/lobby`);
    } else {
      window.history.pushState(null, '', '/problem');
    }
  };

  const isOnline = !!activeProblem;
  const currentProblem = activeProblem || STATIC_FALLBACK_OS_PROBLEM;

  const handleRunSimulation = () => {
    setExecStatus('running');
    setTerminalLogs(prev => [...prev, { type: 'user', text: 'run lru_simulation --sequence 7,0,1,2,0,3,0,4' }]);
    
    setTimeout(() => {
      setExecStatus('success');
      setActiveConsoleTab('console');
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

  const handleSendAi = (e) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;
    const userMsg = aiMessage.trim();
    setAiChat(prev => [...prev, { sender: 'user', text: userMsg }]);
    setAiMessage('');

    setTimeout(() => {
      setAiChat(prev => [
        ...prev,
        { 
          sender: 'ai', 
          text: `In Least Recently Used (LRU) page replacement, we track references sequentially. In your current sequence (7,0,1,2,0,3,0,4) with 4 slots, when '3' is requested, the frames are [7,0,1,2]. The page '7' has been unreferenced longest, so it is evicted, making the frames [3,0,1,2]. Correct implementation!` 
        }
      ]);
    }, 1000);
  };

  // Draggable Resizer (Left Panel Width in pixels)
  const handleMouseDown = (e) => {
    e.preventDefault();
    const handleMouseMove = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = moveEvent.clientX - rect.left - 52;
      let newLeftWidth = Math.max(200, Math.min(relativeX, 600));
      setLeftWidth(newLeftWidth);
    };
    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  if (storeLoading) {
    return (
      <div className="h-full w-full bg-[#030303] flex items-center justify-center">
        <Loader title="Loading OS Workspace" subtitle="Contacting micro-kernel virtual machine..." />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex h-full w-full bg-[#030303] text-[#F4F4F5] font-sans overflow-hidden">
      {/* ── FAR LEFT: SIGNATURE VERTICAL DOCK ───────────────────────────────── */}
      <div className="w-[52px] bg-[#09090B] border-r border-[#1F1F23]/80 flex flex-col items-center py-4 gap-4 flex-shrink-0 z-30 justify-between h-full">
        <div className="flex flex-col items-center gap-4 w-full">
          {[
            { id: 'description', icon: FileText, title: 'Problem Requirements' },
            { id: 'info', icon: Info, title: 'System Statistics' },
            { id: 'memory', icon: Database, title: 'RAM Memory Mapping' },
            { id: 'scheduler', icon: Cpu, title: 'CPU Process Queue' },
            { id: 'editorial', icon: BookOpen, title: 'Editorial Solutions' },
            { id: 'discussion', icon: MessageSquare, title: 'Discussion Comments' },
            { id: 'submissions', icon: ListTodo, title: 'Simulation History' }
          ].map((dock) => (
            <button
              key={dock.id}
              onClick={() => setActivePanel(dock.id)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
                activePanel === dock.id
                  ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                  : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
              }`}
              title={dock.title}
            >
              <dock.icon size={18} />
            </button>
          ))}
        </div>
        <div className="flex flex-col items-center gap-4 w-full">
          <button
            onClick={() => setActivePanel('report')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'report'
                ? 'bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/40'
                : 'text-[#A1A1AA] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]'
            }`}
            title="Report Issue"
          >
            <ShieldAlert size={18} />
          </button>
          <button
            onClick={handleBackToLobby}
            className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white"
            title="Return to Problems Lobby"
          >
            <Home size={18} />
          </button>
        </div>
      </div>

      {/* ── PANEL 1: REQUIREMENTS & DATA TABLES (Left) ─────────────────────── */}
      <div 
        style={{ width: `${leftWidth}px` }}
        className="h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 min-w-[200px]"
      >
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6 flex-shrink-0">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'OS Internals Lab'}
            {activePanel === 'info' && 'Information'}
            {activePanel === 'memory' && 'RAM Memory Frames'}
            {activePanel === 'scheduler' && 'CPU Process Queue'}
            {activePanel === 'editorial' && 'Editorial Solution'}
            {activePanel === 'discussion' && 'Discussions'}
            {activePanel === 'submissions' && 'Submissions Log'}
            {activePanel === 'report' && 'Report Question Issue'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#F43F5E]/10 text-[#F43F5E] border border-[#F43F5E]/20">
            Systems
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn text-left">
              <h1 className="text-xl font-bold tracking-tight text-white">{currentProblem.title}</h1>
              <div 
                className="space-y-4 text-xs text-[#A1A1AA] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: currentProblem.description }}
              />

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

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                  <span className="text-[#F43F5E] font-extrabold text-lg">{currentProblem.difficulty}</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                  <span className="text-white font-extrabold text-lg">{currentProblem.time_limit}ms</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Success Rate</span>
                  <span className="text-white font-extrabold text-lg">78.2%</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Memory Limit</span>
                  <span className="text-white font-extrabold text-lg">{currentProblem.memory_limit}MB</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default">
                    Step: Kernel Architect
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-rose-500/20 text-[#F43F5E] bg-rose-500/5 font-semibold text-xs transition-colors hover:bg-rose-500/10 cursor-default">
                    Topic: Operating Systems
                  </span>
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
                <div className="divide-y divide-[#1F1F23]/80 text-left">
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

          {activePanel === 'editorial' && (
            <div className="space-y-4 animate-fadeIn text-xs leading-relaxed text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white font-sans">OS Editorial Explanation</h2>
              <p>LRU page replacement evicts page frames based on historical usage timestamp weight. Track age increments after each array request load.</p>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">Discussions</h2>
              <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-lg">
                <span className="font-bold text-white block">kernel_dev · 4 days ago</span>
                <p className="mt-1 text-left">LRU performs better than FIFO but incurs higher tracking overhead due to stack metadata.</p>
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

          {activePanel === 'report' && (
            <div className="space-y-4 animate-fadeIn text-xs text-left">
              <h2 className="text-sm font-bold text-[#F43F5E] font-sans">Report OS Lab Question Issue</h2>
              <textarea 
                placeholder="Describe your issue..."
                className="w-full h-24 bg-transparent border border-[#3A3A40] rounded-lg p-2.5 outline-none text-white text-xs resize-none focus:border-[#6366F1]"
              />
              <Button variant="secondary" size="md" className="w-full bg-[#F43F5E]/10 hover:bg-[#F43F5E]/20 text-[#F43F5E] border-[#F43F5E]/30">Submit Report</Button>
            </div>
          )}
        </div>
      </div>

      {/* ── DRAGGABLE DIVIDER 1 ────────────────────────────────────────────── */}
      <div
        onMouseDown={handleMouseDown}
        className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors duration-150 z-20"
      >
        <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
      </div>

      {/* ── PANEL 2: RIGHT PANEL (Sandbox & Tabs split vertically) ──────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#070708] overflow-hidden">
        
        {/* Top: Simulation Sandbox display (55%) */}
        <div className="h-[55%] flex flex-col border-b border-[#1F1F23] bg-[#050506] flex-shrink-0 overflow-hidden relative">
          <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11] z-10 flex-shrink-0">
            <span className="text-xs font-semibold text-white uppercase tracking-wider">Simulation Sandbox Display</span>
            <Button
              onClick={handleRunSimulation}
              disabled={execStatus === 'running'}
              variant="primary"
              size="sm"
              icon={Play}
            >
              Run Simulation
            </Button>
          </div>

          <div className="flex-1 flex items-center justify-center p-8 relative">
            {execStatus === 'running' && (
              <div className="absolute inset-0 bg-[#030303]/80 z-20 flex items-center justify-center">
                <Loader 
                  title="Executing Replacement Algorithms" 
                  subtitle="Contacting virtualization kernel..." 
                />
              </div>
            )}

            <div className="w-full max-w-lg space-y-6 select-none">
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

        {/* Bottom: Tabs Area (Console/Terminal, Testcases, Nexus AI, Notes) */}
        <div className="flex-1 min-h-0 flex flex-col bg-[#0B0B0C] overflow-hidden">
          {/* Header tabs */}
          <div className="h-11 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center px-4 pt-1 gap-2 flex-shrink-0 overflow-x-auto select-none">
            {[
              { id: 'console', icon: TerminalSquare, label: 'Terminal Console' },
              { id: 'testcase', icon: CheckCircle2, label: `Testcases (${testCases.length})` },
              { id: 'nexus-ai', icon: Sparkles, label: 'Nexus AI' },
              { id: 'notes', icon: FileText, label: 'Notes' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveConsoleTab(tab.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                  activeConsoleTab === tab.id
                    ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                    : 'border-transparent text-[#A1A1AA] hover:text-white'
                }`}
              >
                <tab.icon size={13} className={tab.id === 'nexus-ai' ? 'text-[#06B6D4]' : ''} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab contents */}
          <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed max-w-full flex flex-col min-h-0 justify-between">
            {activeConsoleTab === 'console' && (
              <div className="flex-1 flex flex-col justify-between min-h-0 bg-[#0E0E10] border border-[#1F1F23] rounded-xl overflow-hidden text-left">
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
                    placeholder='OS commands... (try "help" or "pstable")'
                    className="flex-1 bg-transparent text-white border-none outline-none focus:ring-0 p-0 placeholder-[#52525B]"
                  />
                </form>
              </div>
            )}

            {activeConsoleTab === 'testcase' && (
              <div className="space-y-4 animate-fadeIn max-w-full w-full text-left">
                {testCases.map((tc) => (
                  <div key={tc.id} className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2 max-w-full">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white font-sans text-xs">{tc.name}</span>
                      <span className="text-[#10B981] flex items-center gap-1 font-bold">
                        <CheckCircle2 size={12} />
                        Pass
                      </span>
                    </div>
                    <div className="space-y-2 pt-1 max-w-full">
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Input Stream</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-white mt-1 leading-normal max-w-full">{tc.input}</pre>
                      </div>
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Expected Outputs</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-[#10B981] mt-1 leading-normal max-w-full">{tc.expected}</pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeConsoleTab === 'nexus-ai' && (
              <div className="flex flex-col h-full space-y-4 animate-fadeIn max-w-full w-full text-left">
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {aiChat.map((chat, idx) => (
                    <div key={idx} className={`flex ${chat.sender === 'ai' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`p-3 rounded-xl text-xs max-w-[85%] leading-relaxed border ${
                        chat.sender === 'ai' 
                          ? 'bg-[#0F0F11] border-[#1F1F23] text-white' 
                          : 'bg-[#6366F1]/10 border-[#6366F1]/30 text-white'
                      }`}>
                        <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA] block pb-0.5 font-mono">
                          {chat.sender === 'ai' ? '✦ Nexus AI' : '★ You'}
                        </span>
                        <p>{chat.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendAi} className="border border-[#1F1F23] bg-[#070708] rounded-xl flex items-center p-2 mt-auto">
                  <input
                    type="text"
                    value={aiMessage}
                    onChange={(e) => setAiMessage(e.target.value)}
                    placeholder="Ask AI for OS concepts or command tips..."
                    className="flex-1 bg-transparent text-white outline-none border-none focus:ring-0 p-1 text-xs placeholder-[#52525B]"
                  />
                  <button type="submit" className="p-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5254D8] cursor-pointer">
                    <SendHorizontal size={12} />
                  </button>
                </form>
              </div>
            )}

            {activeConsoleTab === 'notes' && (
              <div className="h-full flex flex-col space-y-3 animate-fadeIn w-full text-left">
                <div className="flex justify-between items-center text-[10px] select-none">
                  <span className="uppercase text-[#52525B] font-bold">Notes Editor</span>
                  <span className="text-[#10B981] flex items-center gap-1 font-semibold">
                    <CheckCircle2 size={10} /> Saved
                  </span>
                </div>
                <div className="flex-1 w-full bg-[#0E0E10] border border-[#1F1F23] rounded-xl overflow-hidden">
                  <CodeEditor
                    value={notesText}
                    onChange={setNotesText}
                    language="markdown"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
