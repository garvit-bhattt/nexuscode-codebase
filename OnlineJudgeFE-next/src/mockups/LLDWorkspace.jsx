import React, { useState, useRef } from 'react';
import { Columns, Eye, HelpCircle, Code, ShieldAlert, Cpu, Sparkles, Plus, RotateCcw, Send, Settings, CheckCircle2, AlertTriangle, GitCommit, FileSpreadsheet, FileText, ListTodo, BookOpen, MessageSquare, Info, SendHorizontal, TerminalSquare } from 'lucide-react';

export default function LLDWorkspace() {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(35); // percentage of width minus dock

  const [activePanel, setActivePanel] = useState('description'); // description | info | components | solid-check | testcases | nexus-ai | notes | editorial | discussion | submissions | report
  const [selectedClass, setSelectedClass] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisRun, setAnalysisRun] = useState(false);

  const [notesText, setNotesText] = useState('// LLD Notes: Parking Lot Design Patterns\n- Use Singleton Pattern for ParkingLot instance.\n- Factory Pattern for Vehicle instantiation based on type.\n- Strategy Pattern for parking fee calculation algorithms.');
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: 'Hello! I am Nexus AI. I can check your UML class diagrams for SOLID principles violation, verify code mappings, or suggest design patterns. How can I help you?' }
  ]);

  // Simulated UML Classes
  const [classes, setClasses] = useState([
    {
      id: 'c1',
      name: 'ParkingLot',
      type: 'class',
      fields: ['- levels: List<Level>', '- name: String'],
      methods: ['+ parkVehicle(v: Vehicle): bool', '+ unparkVehicle(v: Vehicle): bool']
    },
    {
      id: 'c2',
      name: 'Level',
      type: 'class',
      fields: ['- floorNumber: int', '- spots: List<ParkingSpot>'],
      methods: ['+ getAvailableSpots(): int']
    },
    {
      id: 'c3',
      name: 'ParkingSpot',
      type: 'class',
      fields: ['- spotId: String', '- isFree: bool', '- vehicleType: VehicleType'],
      methods: ['+ assignVehicle(v: Vehicle): void', '+ removeVehicle(): void']
    },
    {
      id: 'c4',
      name: 'Vehicle',
      type: 'abstract',
      fields: ['# licensePlate: String', '# type: VehicleType'],
      methods: ['+ getLicensePlate(): String']
    }
  ]);

  const [testCases, setTestCases] = useState([
    {
      id: 1,
      name: 'Case 1: LSP (Liskov Substitution Principle)',
      input: 'Class models:\n- Abstract: Vehicle\n- Subclasses: Car, Motorcycle, Bus\n- Subclass override signature match: Checked',
      expected: 'Validation result:\n- LSP Compliance: Passed\n- Type polymorphism checks: Success',
      passed: true
    },
    {
      id: 2,
      name: 'Case 2: DIP (Dependency Inversion Principle)',
      input: 'Dependency Map:\n- Level depends on list of interfaces/abstract ParkingSpot\n- Concrete spot bindings: Loose',
      expected: 'Validation result:\n- DIP Compliance: Passed\n- Decoupled abstraction metrics: Excellent',
      passed: true
    }
  ]);

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisRun(true);
      setActivePanel('solid-check');
    }, 1500);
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
          text: `In your Parking Lot design, referencing List<ParkingSpot> inside Level rather than concrete implementation arrays correctly enforces the Dependency Inversion Principle. I recommend using a Factory pattern to construct vehicles cleanly based on VehicleType enum!` 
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
            title="Problem Requirements"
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
            title="UML Diagram Tools"
          >
            <Plus size={18} />
          </button>

          <button
            onClick={() => setActivePanel('solid-check')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'solid-check'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="SOLID Principles Audit"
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
              {activePanel === 'description' && 'OOP Challenge'}
              {activePanel === 'components' && 'UML Tools'}
              {activePanel === 'solid-check' && 'SOLID Diagnostics'}
              {activePanel === 'testcases' && 'Design Testcases'}
              {activePanel === 'nexus-ai' && 'Nexus AI Mentor'}
              {activePanel === 'notes' && 'Design Notes'}
              {activePanel === 'info' && 'Information'}
              {activePanel === 'editorial' && 'Editorial Solution'}
              {activePanel === 'discussion' && 'Discussions (8)'}
              {activePanel === 'submissions' && 'Submissions Log'}
              {activePanel === 'report' && 'Report Question Issue'}
            </span>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 flex-shrink-0">
              LLD Design
            </span>
          </div>

          {/* Tab Content Panel */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-0">
            {activePanel === 'description' && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h1 className="text-lg font-bold text-white">Design a Parking Lot</h1>
                  <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
                    Construct an object-oriented system that manages multi-level parking spaces supporting different vehicle types.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#06B6D4] tracking-wider block">Use Cases:</span>
                  <ul className="text-xs text-[#A1A1AA] space-y-2 list-disc pl-4 leading-relaxed">
                    <li>Parking lot has multiple floors/levels.</li>
                    <li>Supports Motorcycles, Cars, and Buses.</li>
                    <li>Auto-find closest available slot for vehicle type.</li>
                    <li>Compute parking fees based on ticket timestamp.</li>
                  </ul>
                </div>
              </div>
            )}

            {activePanel === 'components' && (
              <div className="space-y-3 animate-fadeIn">
                <p className="text-xs text-[#A1A1AA] pb-1">Select class models to place on diagram grid:</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                    <Plus size={12} className="text-[#06B6D4]" />
                    Class Node
                  </button>
                  <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                    <Plus size={12} className="text-[#6366F1]" />
                    Interface
                  </button>
                  <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                    <Plus size={12} />
                    Enum type
                  </button>
                  <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                    <GitCommit size={12} />
                    Relation
                  </button>
                </div>
              </div>
            )}

            {activePanel === 'info' && (
              <div className="space-y-6 animate-fadeIn">
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                    <span className="text-white font-extrabold text-lg text-yellow-500">Mid</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Success Rate</span>
                    <span className="text-white font-extrabold text-lg">65.4%</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Attempts</span>
                    <span className="text-white font-extrabold text-lg">52</span>
                  </div>
                  <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                    <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Accepted</span>
                    <span className="text-white font-extrabold text-lg">34</span>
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
                    <span className="text-[#A1A1AA] font-mono">52 Total</span>
                  </div>
                  <div className="flex items-center justify-center py-2 relative">
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle cx="64" cy="64" r="48" stroke="#1F1F23" strokeWidth="10" fill="transparent" />
                      <circle cx="64" cy="64" r="48" stroke="#10B981" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 197.2} /> {/* ~65.4% */}
                      <circle cx="64" cy="64" r="48" stroke="#F43F5E" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 104.4} transform="rotate(235.4 64 64)" /> {/* ~34.6% */}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-bold text-white">65.4%</span>
                      <span className="text-[9px] text-[#A1A1AA] uppercase">Pass</span>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default">
                      Step: Low-Level Design
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-rose-500/20 text-[#F43F5E] bg-rose-500/5 font-semibold text-xs transition-colors hover:bg-rose-500/10 cursor-default">
                      Topic: UML Diagrams
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-amber-500/20 text-[#F59E0B] bg-amber-500/5 font-semibold text-xs transition-colors hover:bg-amber-500/10 cursor-default">
                      Sub-topic: SOLID Design Rules
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'solid-check' && (
              <div className="space-y-4 animate-fadeIn font-mono text-xs">
                <div className="flex justify-between items-center border-b border-[#1F1F23] pb-2 flex-shrink-0 font-sans">
                  <span className="font-bold text-white">SOLID Compilation Diagnostics</span>
                </div>
                {!analysisRun ? (
                  <div className="text-xs text-[#A1A1AA] italic border border-[#1F1F23] rounded p-3 bg-[#070708] font-sans">
                    No validation run has completed yet. Validate your diagram structures to discover decoupling issues.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-[#F59E0B]/5 border border-[#F59E0B]/20 space-y-1.5 animate-fadeIn">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] font-sans">
                        <AlertTriangle size={14} />
                        Liskov Substitution Risk
                      </div>
                      <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                        Class <code className="text-white bg-[#1F1F23] px-1 font-mono">Vehicle</code> is abstract, but subclasses like <code className="text-white bg-[#1F1F23] px-1 font-mono">Car</code> may overwrite functions. Check state consistency.
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-[#10B981]/5 border border-[#10B981]/15 space-y-1.5 animate-fadeIn">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10B981] font-sans">
                        <CheckCircle2 size={14} />
                        Dependency Inversion Met
                      </div>
                      <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                        Excellent use of polymorphism in referencing <code className="text-white bg-[#1F1F23] px-1 font-mono">List&lt;ParkingSpot&gt;</code> in <code className="text-white bg-[#1F1F23] px-1 font-mono">Level</code>.
                      </p>
                    </div>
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
                        <span className="text-[10px] text-[#52525B] uppercase block">UML Input</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-white mt-1 leading-normal max-w-full">{tc.input}</pre>
                      </div>
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Expected Diagnostics</span>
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
                    placeholder="Ask AI for SOLID checks or LLD hints..."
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
                <h2 className="text-sm font-bold text-white font-sans">LLD Editorial Explanation</h2>
                <p>When designing UML class hierarchies, make sure subclasses can substitute abstract core classes cleanly. In parking lot configurations, represent spots via abstractions (ParkingSpot class) to fulfill DIP criteria.</p>
              </div>
            )}

            {activePanel === 'discussion' && (
              <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
                <h2 className="text-sm font-bold text-white">Discussions</h2>
                <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-lg">
                  <span className="font-bold text-white block">class_creator · 3 days ago</span>
                  <p className="mt-1">I structured parking slots with specific decorators to calculate variable rates cleanly. Recommended!</p>
                </div>
              </div>
            )}

            {activePanel === 'submissions' && (
              <div className="space-y-4 animate-fadeIn text-xs font-mono">
                <h2 className="text-sm font-bold text-white font-sans">Submissions</h2>
                <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                  <div>
                    <span className="text-[#10B981] font-bold block">Approved</span>
                    <span className="text-[#A1A1AA] text-[10px]">UML Parking</span>
                  </div>
                  <span className="text-white font-bold">100% Match</span>
                </div>
              </div>
            )}

            {activePanel === 'report' && (
              <div className="space-y-4 animate-fadeIn text-xs">
                <h2 className="text-sm font-bold text-[#F43F5E] font-sans">Report LLD Question Issue</h2>
                <textarea 
                  placeholder="Describe your issue..."
                  className="w-full h-24 bg-transparent border border-[#3A3A40] rounded-lg p-2.5 outline-none text-white text-xs resize-none focus:border-[#6366F1]"
                />
                <button className="w-full py-2 bg-[#F43F5E] text-white font-semibold rounded-lg cursor-pointer">Submit Report</button>
              </div>
            )}
          </div>
        </div>

        {/* Component Parameter Inspector (Bottom sticky of Left panel) */}
        <div className="p-6 border-t border-[#1F1F23] bg-[#070708] space-y-3 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
            <Settings size={14} className="text-[#06B6D4]" />
            Class Parameters
          </div>
          {selectedClass ? (
            <div className="space-y-3 text-xs animate-fadeIn">
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Name</span>
                <span className="text-white font-mono text-sm font-semibold">{selectedClass.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase pb-1">Fields ({selectedClass.fields.length})</span>
                <div className="bg-[#0E0E10] border border-[#1F1F23] p-2 rounded font-mono text-[10px] text-white space-y-1">
                  {selectedClass.fields.map((f, i) => <div key={i}>{f}</div>)}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase pb-1">Methods ({selectedClass.methods.length})</span>
                <div className="bg-[#0E0E10] border border-[#1F1F23] p-2 rounded font-mono text-[10px] text-white space-y-1">
                  {selectedClass.methods.map((m, i) => <div key={i}>{m}</div>)}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#A1A1AA] italic">Click a class card on the canvas grid to inspect attributes.</p>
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

      {/* ── PANEL 2: DIAGRAM CANVAS (Right, full width flex-grow) ──────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#050506] relative overflow-hidden">
        <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11] z-10 flex-shrink-0">
          <span className="text-xs font-semibold text-white uppercase tracking-wider">UML Diagram Canvas</span>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1F1F23] hover:bg-[#2D2D33] text-white border border-[#3A3A40] rounded transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Eye size={12} />
              Validate
            </button>
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10 cursor-pointer"
            >
              <Send size={12} />
              Submit
            </button>
          </div>
        </div>

        {/* Canvas Area with grid dots */}
        <div className="flex-1 relative overflow-auto p-6 grid grid-cols-2 gap-6" style={{ backgroundImage: 'radial-gradient(#1F1F23 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
          {isAnalyzing && (
            <div className="absolute inset-0 bg-[#030303]/80 z-20 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-t-[#6366F1] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <p className="text-xs font-semibold text-[#A1A1AA] tracking-wider uppercase">Running OOP analysis and checking constraints...</p>
            </div>
          )}

          {/* Render classes */}
          {classes.map((cls) => (
            <div
              key={cls.id}
              onClick={() => setSelectedClass(cls)}
              className={`rounded-lg border bg-[#0F0F11] overflow-hidden cursor-pointer h-40 transition-all hover:scale-[1.01] ${
                selectedClass?.id === cls.id ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
              }`}
            >
              {/* Header */}
              <div className="px-4 py-2 border-b border-[#1F1F23] bg-[#0B0B0C] flex justify-between items-center">
                <span className="font-mono text-xs font-bold text-white">{cls.name}</span>
                <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                  cls.type === 'abstract' ? 'bg-[#6366F1]/10 text-[#6366F1]' : 'bg-[#06B6D4]/10 text-[#06B6D4]'
                }`}>
                  {cls.type}
                </span>
              </div>
              {/* Fields */}
              <div className="p-3 border-b border-[#1F1F23]/80 space-y-1 font-mono text-[10px] text-[#A1A1AA]">
                {cls.fields.map((f, i) => <div key={i}>{f}</div>)}
              </div>
              {/* Methods */}
              <div className="p-3 space-y-1 font-mono text-[10px] text-white">
                {cls.methods.map((m, i) => <div key={i}>{m}</div>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
