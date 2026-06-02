import React, { useState, useRef } from 'react';
import { Layers, Network, Database, ShieldAlert, Cpu, Sparkles, Plus, RotateCcw, Send, Settings, CheckCircle2, AlertTriangle, ArrowRight, FileText, ListTodo, BookOpen, MessageSquare, Info, SendHorizontal, TerminalSquare, Play } from 'lucide-react';

export default function HLDWorkspace() {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(35); // percentage of width minus dock

  const [activePanel, setActivePanel] = useState('description'); // description | info | components | diagnostics | testcases | nexus-ai | notes | editorial | discussion | submissions | report
  const [selectedNode, setSelectedNode] = useState(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticsRun, setDiagnosticsRun] = useState(false);

  const [notesText, setNotesText] = useState('// System Design Notes: TinyURL Architecture\n- Caching: Use Redis to cache popular short URL mapping rules.\n- Database sharding: Partition database based on hash of short URL key.\n- Key Generation Service: Pre-generate unique base62 keys.');
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: 'Hello! I am Nexus AI. I can analyze your system architecture diagram, evaluate bottlenecks, and audit throughput capacity. Ask me anything!' }
  ]);

  // Nodes in our current system canvas
  const [nodes, setNodes] = useState([
    { id: '1', type: 'client', label: 'Mobile/Web Clients', status: 'active', desc: 'React/Swift Frontend apps' },
    { id: '2', type: 'lb', label: 'Nginx Load Balancer', status: 'active', desc: 'SSL Termination & Round Robin forwarding' },
    { id: '3', type: 'gateway', label: 'Auth & Gateway Service', status: 'active', desc: 'Session validation, rate limiter' },
    { id: '4', type: 'cache', label: 'Redis Cache Layer', status: 'active', desc: 'In-memory stores, URL maps' },
    { id: '5', type: 'db', label: 'PostgreSQL Database', status: 'warning', desc: 'Single point of failure (No replica found)' },
    { id: '6', type: 'queue', label: 'Kafka Analytics Stream', status: 'active', desc: 'Ingestion of click stream metrics' }
  ]);

  const toolboxItems = [
    { type: 'client', label: 'Client / App Core', icon: Cpu },
    { type: 'lb', label: 'Load Balancer', icon: Network },
    { type: 'cache', label: 'Memory Cache', icon: Layers },
    { type: 'db', label: 'Database Storage', icon: Database },
    { type: 'queue', label: 'Message Broker', icon: Sparkles }
  ];

  const [testCases, setTestCases] = useState([
    {
      id: 1,
      name: 'Case 1: Load Capacity (10M DAU)',
      input: 'Load Simulation metrics:\n- Daily Active Users: 10,000,000\n- Average Write Ops: 100/sec\n- Average Read Ops: 10,000/sec',
      expected: 'System Diagnostics check:\n- Bottleneck check: Passed\n- Caching Strategy: Hit rate >= 80% expected\n- Status: Target capacity met',
      passed: true
    },
    {
      id: 2,
      name: 'Case 2: Availability & SPOF Check',
      input: 'Database configuration:\n- PostgreSQL Master: 1\n- PostgreSQL Replicas: 0\n- High Availability Setup: Disabled',
      expected: 'Risk assessment:\n- Single Point of Failure: Detected on DB Master Node\n- Availability: Warning, fails redundancy check',
      passed: true
    }
  ]);

  const handleRunDiagnostics = () => {
    setIsDiagnosing(true);
    setTimeout(() => {
      setIsDiagnosing(false);
      setDiagnosticsRun(true);
      setActivePanel('diagnostics');
    }, 1500);
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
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
          text: `Analyzing TinyURL caching. Since URL redirections are read-heavy (100:1 read-to-write ratio), keeping mappings in Redis reduces DB load significantly. Without Redis, 10,000 read queries/sec would overwhelm a single DB Master instance. Great progress!` 
        }
      ]);
    }, 1000);
  };

  // Draggable Resizer (Left Panel Width)
  const handleMouseDown = (e) => {
    e.preventDefault();
    const handleMouseMove = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const containerW = rect.width - 52; // subtract dock width
      const relativeX = moveEvent.clientX - rect.left - 52;
      let newLeftPercentage = (relativeX / containerW) * 100;
      
      if (newLeftPercentage < 15) newLeftPercentage = 15;
      if (newLeftPercentage > 60) newLeftPercentage = 60;
      
      setLeftWidth(newLeftPercentage);
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div ref={containerRef} className="flex h-full w-full bg-[#030303] text-[#F4F4F5] font-sans overflow-hidden">
      {/* ── FAR LEFT: SIGNATURE VERTICAL DOCK ───────────────────────────────── */}
      <div className="w-[52px] bg-[#09090B] border-r border-[#1F1F23]/80 flex flex-col items-center py-4 gap-4 flex-shrink-0 z-30 justify-between h-full">
        <div className="flex flex-col items-center gap-3.5 w-full">
          <button
            onClick={() => setActivePanel('description')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'description'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Requirements & Target"
          >
            <FileText size={18} />
          </button>

          <button
            onClick={() => setActivePanel('info')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'info'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="System Statistics"
          >
            <Info size={18} />
          </button>

          <button
            onClick={() => setActivePanel('components')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'components'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Architectural Toolbox"
          >
            <Layers size={18} />
          </button>

          <button
            onClick={() => setActivePanel('diagnostics')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'diagnostics'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="AI Diagnostics Console"
          >
            <TerminalSquare size={18} />
          </button>

          <button
            onClick={() => setActivePanel('testcases')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'testcases'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Design Testcases"
          >
            <CheckCircle2 size={18} />
          </button>

          <button
            onClick={() => setActivePanel('nexus-ai')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'nexus-ai'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Nexus AI Mentor"
          >
            <Sparkles size={18} className="text-[#06B6D4]" />
          </button>

          <button
            onClick={() => setActivePanel('notes')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'notes'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Design Notes"
          >
            <FileText size={18} className="text-amber-500" />
          </button>

          <button
            onClick={() => setActivePanel('editorial')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'editorial'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Editorial Solutions"
          >
            <BookOpen size={18} />
          </button>

          <button
            onClick={() => setActivePanel('discussion')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'discussion'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Discussion Comments"
          >
            <MessageSquare size={18} />
          </button>

          <button
            onClick={() => setActivePanel('submissions')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'submissions'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Submissions Log"
          >
            <ListTodo size={18} />
          </button>
        </div>

        {/* Bottom Report icon button */}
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
      </div>

      {/* ── PANEL 1: REQUIREMENTS & DATA TABLES (Left) ─────────────────────── */}
      <div 
        style={{ width: `${leftWidth}%` }}
        className="h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 min-w-[200px] justify-between overflow-hidden"
      >
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          {/* Panel Header */}
          <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6 flex-shrink-0">
            <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
              {activePanel === 'description' && 'Requirements & Target'}
              {activePanel === 'components' && 'HLD Components'}
              {activePanel === 'diagnostics' && 'AI Diagnostics'}
              {activePanel === 'testcases' && 'Design Testcases'}
              {activePanel === 'nexus-ai' && 'Nexus AI Mentor'}
              {activePanel === 'notes' && 'Design Notes'}
              {activePanel === 'info' && 'Information'}
              {activePanel === 'editorial' && 'Editorial Solution'}
              {activePanel === 'discussion' && 'Discussions (12)'}
              {activePanel === 'submissions' && 'Submissions Log'}
              {activePanel === 'report' && 'Report Question Issue'}
            </span>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20 flex-shrink-0">
              Mid
            </span>
          </div>

          {/* Tab Content Panel */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-0">
            {activePanel === 'description' && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Problem: TinyURL Design</h3>
                  <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">Build an API service that maps long URLs to short aliases.</p>
                </div>

                <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-3">
                  <h4 className="text-xs font-semibold text-[#06B6D4] uppercase tracking-wider">Design Target</h4>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Construct a highly-available, write-scalable URL shortener system scaling to **10 Million active requests daily**.
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-[#06B6D4]">Scale Constraints:</h4>
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex justify-between border-b border-[#1F1F23] pb-1.5">
                      <span className="text-[#A1A1AA]">Write Ops</span>
                      <span className="text-white font-semibold">100 / sec</span>
                    </div>
                    <div className="flex justify-between border-b border-[#1F1F23] pb-1.5">
                      <span className="text-[#A1A1AA]">Read Ops</span>
                      <span className="text-white font-semibold">10,000 / sec</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'components' && (
              <div className="space-y-3 animate-fadeIn">
                <p className="text-xs text-[#A1A1AA] pb-2">Add components onto your design grid:</p>
                {toolboxItems.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg border border-[#1F1F23] bg-[#070708] hover:border-[#6366F1]/50 hover:bg-[#0F0F11] cursor-grab transition-all group animate-fadeIn"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded bg-[#1F1F23] text-[#06B6D4] group-hover:text-white transition-colors">
                          <Icon size={16} />
                        </div>
                        <span className="text-xs font-medium text-white">{item.label}</span>
                      </div>
                      <button className="text-[#52525B] hover:text-[#6366F1] transition-colors">
                        <Plus size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {activePanel === 'info' && (
              <div className="space-y-6 animate-fadeIn">
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                    <span className="text-[#F59E0B] font-extrabold text-lg">Mid</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Success Rate</span>
                    <span className="text-white font-extrabold text-lg">72.5%</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Attempts</span>
                    <span className="text-white font-extrabold text-lg">40</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Accepted</span>
                    <span className="text-white font-extrabold text-lg">29</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                    <span className="text-white font-extrabold text-lg">2000ms</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Memory Limit</span>
                    <span className="text-white font-extrabold text-lg">256MB</span>
                  </div>
                </div>

                {/* Donut Chart SVG */}
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Submission Statistics</span>
                    <span className="text-[#A1A1AA] font-mono">40 Total</span>
                  </div>
                  <div className="flex items-center justify-center py-2 relative">
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle cx="64" cy="64" r="48" stroke="#1F1F23" strokeWidth="10" fill="transparent" />
                      <circle cx="64" cy="64" r="48" stroke="#10B981" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 218.6} /> {/* ~72.5% */}
                      <circle cx="64" cy="64" r="48" stroke="#F43F5E" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 83.0} transform="rotate(261 64 64)" /> {/* ~27.5% */}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-bold text-white">72.5%</span>
                      <span className="text-[9px] text-[#A1A1AA] uppercase">Pass</span>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default">
                      Step: System Architect
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-rose-500/20 text-[#F43F5E] bg-rose-500/5 font-semibold text-xs transition-colors hover:bg-rose-500/10 cursor-default">
                      Topic: High-Level Design
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-amber-500/20 text-[#F59E0B] bg-amber-500/5 font-semibold text-xs transition-colors hover:bg-amber-500/10 cursor-default">
                      Sub-topic: Scaling & Availability
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'diagnostics' && (
              <div className="space-y-4 animate-fadeIn font-mono text-xs">
                <div className="flex items-center justify-between border-b border-[#1F1F23] pb-2 flex-shrink-0">
                  <span className="font-bold text-white">AI Diagnostics Logs</span>
                  {diagnosticsRun && <span className="text-[#F59E0B]">Audit Warning: 74/100</span>}
                </div>
                {!diagnosticsRun ? (
                  <div className="text-center space-y-3 py-10 font-sans text-xs text-[#52525B]">
                    <ShieldAlert size={36} className="mx-auto text-[#52525B]" />
                    <p>Run diagnostics to audit database replication and pipeline scaling constraints.</p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-3 leading-relaxed">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F43F5E] font-sans">
                      <AlertTriangle size={14} />
                      SPOF: PostgreSQL (Database)
                    </div>
                    <p className="text-[#A1A1AA]">
                      Your relational database layer has no configured master-replica replication. If database server goes offline, writing short URL aliases fails completely.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activePanel === 'testcases' && (
              <div className="space-y-4 animate-fadeIn font-mono text-xs w-full">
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
                        <span className="text-[10px] text-[#52525B] uppercase block">Input Scenario</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-white mt-1 leading-normal max-w-full">{tc.input}</pre>
                      </div>
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Expected Output</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-[#10B981] mt-1 leading-normal max-w-full">{tc.expected}</pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activePanel === 'nexus-ai' && (
              <div className="flex flex-col h-[400px] space-y-4 animate-fadeIn max-w-full">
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
                    placeholder="Ask AI for design tips..."
                    className="flex-1 bg-transparent text-white outline-none border-none focus:ring-0 p-1 text-xs placeholder-[#52525B]"
                  />
                  <button type="submit" className="p-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5254D8] cursor-pointer">
                    <SendHorizontal size={12} />
                  </button>
                </form>
              </div>
            )}

            {activePanel === 'notes' && (
              <div className="h-[300px] flex flex-col space-y-3 animate-fadeIn">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="uppercase text-[#52525B] font-bold">Notes Editor</span>
                  <span className="text-[#10B981] flex items-center gap-1 font-semibold">
                    <CheckCircle2 size={10} /> Saved
                  </span>
                </div>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  className="flex-1 w-full bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-4 outline-none resize-none font-mono text-xs text-[#D4D4D4] focus:border-[#6366F1] leading-relaxed"
                  spellCheck="false"
                />
              </div>
            )}

            {activePanel === 'editorial' && (
              <div className="space-y-4 animate-fadeIn text-xs leading-relaxed text-[#A1A1AA]">
                <h2 className="text-sm font-bold text-white font-sans font-semibold">HLD Editorial Explanation</h2>
                <p>To scale a TinyURL system to 10M DAU, we must avoid single points of failure. Add a master-slave DB set, cache mappings upstream inside Nginx to offload read hits, and process analytics asynchronously using a message queue like Kafka.</p>
              </div>
            )}

            {activePanel === 'discussion' && (
              <div className="space-y-4 animate-fadeIn text-xs">
                <h2 className="text-sm font-bold text-white font-sans font-semibold">Discussion</h2>
                <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708]">
                  <span className="font-bold block text-white text-[10px]">arch_lord · Yesterday</span>
                  <p className="text-white mt-1">Excellent scenario. Don't forget that a single PostgreSQL master is a bottleneck for writes!</p>
                </div>
              </div>
            )}

            {activePanel === 'submissions' && (
              <div className="space-y-4 animate-fadeIn text-xs font-mono">
                <h2 className="text-sm font-bold text-white font-sans">Submissions</h2>
                <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                  <div>
                    <span className="text-[#10B981] font-bold block">Approved</span>
                    <span className="text-[#A1A1AA] text-[10px]">TinyURL Grid</span>
                  </div>
                  <span className="text-white font-bold">74/100</span>
                </div>
              </div>
            )}

            {activePanel === 'report' && (
              <div className="space-y-4 animate-fadeIn text-xs">
                <h2 className="text-sm font-bold text-[#F43F5E] font-sans">Report HLD Question Issue</h2>
                <textarea 
                  placeholder="Describe your issue..."
                  className="w-full h-24 bg-transparent border border-[#3A3A40] rounded-lg p-2.5 outline-none text-white text-xs resize-none focus:border-[#6366F1]"
                />
                <button className="w-full py-2 bg-[#F43F5E] text-white font-semibold rounded-lg cursor-pointer">Submit Report</button>
              </div>
            )}
          </div>
        </div>

        {/* Node Inspector Sheet (Sticky at bottom of left panel) */}
        <div className="p-6 border-t border-[#1F1F23] bg-[#070708] space-y-3 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
            <Settings size={14} className="text-[#6366F1]" />
            Component Inspector
          </div>
          {selectedNode ? (
            <div className="space-y-2 text-xs animate-fadeIn">
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Selected Node</span>
                <span className="text-[#06B6D4] font-semibold">{selectedNode.label}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Description</span>
                <span className="text-white leading-relaxed">{selectedNode.desc}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Status</span>
                <span className={`font-semibold ${selectedNode.status === 'active' ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                  {selectedNode.status === 'active' ? 'Online' : 'Warning'}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#A1A1AA] italic">Click any node on the canvas grid to inspect its configurations.</p>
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

      {/* ── PANEL 2: CANVAS GRID (Right, full width flex-grow) ────────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#050506] relative overflow-hidden">
        {/* Grid Canvas Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11] z-10 flex-shrink-0">
          <span className="text-xs font-semibold text-white tracking-wider uppercase">System Architecture Canvas</span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDiagnosticsRun(false);
                setSelectedNode(null);
              }}
              className="p-1.5 text-[#A1A1AA] hover:text-white rounded hover:bg-[#1F1F23] transition-colors cursor-pointer"
              title="Clear Canvas"
            >
              <RotateCcw size={15} />
            </button>
            <button
              onClick={handleRunDiagnostics}
              disabled={isDiagnosing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1F1F23] hover:bg-[#2D2D33] text-white border border-[#3A3A40] rounded transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Play size={11} className="fill-white" />
              Analyze
            </button>
            <button
              onClick={handleRunDiagnostics}
              disabled={isDiagnosing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10 cursor-pointer"
            >
              <Send size={11} />
              Validate
            </button>
          </div>
        </div>

        {/* Canvas Visual Area with Dot Grid */}
        <div className="flex-1 relative overflow-auto p-8" style={{ backgroundImage: 'radial-gradient(#1F1F23 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
          
          {isDiagnosing && (
            <div className="absolute inset-0 bg-[#030303]/70 z-20 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-t-[#6366F1] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <p className="text-sm font-semibold text-[#A1A1AA] tracking-wider uppercase">Tracing data flows & SPOF checks...</p>
            </div>
          )}

          {/* Connected Schema flow nodes */}
          <div className="flex flex-col items-center gap-8 w-full max-w-lg mx-auto pt-4">
            {/* Layer 1: Client Node */}
            <div
              onClick={() => handleNodeClick(nodes[0])}
              className={`p-4 rounded-xl border w-64 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                selectedNode?.id === '1' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-[#06B6D4] tracking-wider">Client Layer</span>
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              </div>
              <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[0].label}</h3>
              <p className="text-[11px] text-[#A1A1AA] mt-1 line-clamp-1">{nodes[0].desc}</p>
            </div>

            <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />

            {/* Layer 2: Load Balancer */}
            <div
              onClick={() => handleNodeClick(nodes[1])}
              className={`p-4 rounded-xl border w-64 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                selectedNode?.id === '2' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-[#6366F1] tracking-wider">Load Balancer</span>
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              </div>
              <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[1].label}</h3>
              <p className="text-[11px] text-[#A1A1AA] mt-1 line-clamp-1">{nodes[1].desc}</p>
            </div>

            <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />

            {/* Layer 3: Gateway Split Layout */}
            <div className="flex items-center justify-between gap-12 w-full max-w-xl">
              {/* Left gateway path */}
              <div
                onClick={() => handleNodeClick(nodes[2])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '3' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#06B6D4] tracking-wider">Api Gateway</span>
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5 text-ellipsis overflow-hidden whitespace-nowrap">{nodes[2].label}</h3>
              </div>

              {/* Right queue/analytics path */}
              <div
                onClick={() => handleNodeClick(nodes[5])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '6' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#EAB308] tracking-wider">Broker Stream</span>
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5 text-ellipsis overflow-hidden whitespace-nowrap">{nodes[5].label}</h3>
              </div>
            </div>

            <div className="flex justify-between w-full max-w-xl px-20">
              <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />
              <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />
            </div>

            {/* Layer 4: Storage Layers (Cache & DB) */}
            <div className="flex items-center justify-between gap-12 w-full max-w-xl">
              {/* Cache Layer */}
              <div
                onClick={() => handleNodeClick(nodes[3])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '4' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#6366F1] tracking-wider">Fast Cache</span>
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[3].label}</h3>
              </div>

              {/* Database Layer with Warning border */}
              <div
                onClick={() => handleNodeClick(nodes[4])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '5'
                    ? 'border-[#F59E0B] shadow-lg shadow-[#F59E0B]/5'
                    : 'border-[#F59E0B]/40 hover:border-[#F59E0B]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#F59E0B] tracking-wider">Relational DB</span>
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[4].label}</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
