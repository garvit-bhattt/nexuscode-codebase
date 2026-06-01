import React, { useState, useRef } from 'react';
import { Mic, MicOff, Volume2, Play, Square, MessageSquare, Award, Sparkles, RefreshCw, CheckCircle2, AlertCircle, ChevronRight, Sliders, ChevronDown, FileText, Info, ListTodo, BookOpen, ShieldAlert, SendHorizontal, TerminalSquare } from 'lucide-react';

export default function VivaWorkspace() {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(35); // percentage of width minus dock

  const [activePanel, setActivePanel] = useState('description'); // description | info | assessment | editorial | discussion | submissions | report
  const [activeConsoleTab, setActiveConsoleTab] = useState('console'); // console | testcase | nexus-ai | notes

  const [sessionState, setSessionState] = useState('idle'); // idle | listening | processing | speaking | completed
  const [transcript, setTranscript] = useState([
    { role: 'ai', text: 'Welcome to your system design oral evaluation. Can you explain the difference between a SQL and NoSQL database, and when you would prefer one over the other?', time: '09:00 AM' }
  ]);
  const [userSpeech, setUserSpeech] = useState('');
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [currentScore, setCurrentScore] = useState({
    accuracy: 88,
    fluency: 92,
    structure: 85,
    overall: 88
  });

  const [notesText, setNotesText] = useState('// Viva Oral Prep Notes\n- SQL: Structured, ACID compliant, vertical scaling.\n- NoSQL: Schema-less, eventual consistency (BASE), horizontal scaling.\n- Keywords: ACID, sharding, CAP Theorem.');
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: 'Hello! I am Nexus AI. I can run mock interviews, rate your speaking fluency, and evaluate your architectural concepts. Try answering the prompt!' }
  ]);

  const [testCases, setTestCases] = useState([
    {
      id: 1,
      name: 'Case 1: Technical Concept Coverage',
      input: 'Audio transcription keyword checks:\n- Spoken terms: ACID, sharding, horizontal scaling',
      expected: 'Rubric assessment:\n- Concept accuracy: 88%\n- Terminology matching: Passed',
      passed: true
    },
    {
      id: 2,
      name: 'Case 2: Speaking Fluency & Pace',
      input: 'Audio pace analysis:\n- Word count: 120 words/min\n- Silence pauses: None detected',
      expected: 'Rubric assessment:\n- Fluency score: 92%\n- Pace calibration: Normal',
      passed: true
    }
  ]);

  const handleStartListening = () => {
    setSessionState('listening');
    setUserSpeech('');
    let speechText = "I would choose a SQL database when data integrity and ACID compliance are critical, for example in financial transactions. NoSQL is better when we need high write scalability, flexible schemas, and horizontal scaling like in real-time user feeds.";
    let currentIndex = 0;
    
    const interval = setInterval(() => {
      currentIndex += 8;
      setUserSpeech(prev => prev + speechText.slice(currentIndex - 8, currentIndex));
      if (currentIndex >= speechText.length) {
        clearInterval(interval);
        setSessionState('processing');
        setTimeout(() => {
          setTranscript(prev => [
            ...prev,
            { role: 'user', text: speechText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
            { role: 'ai', text: 'Excellent distinction. Follow-up: how would you handle schema updates in a production SQL database with zero downtime?', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
          ]);
          setSessionState('idle');
          setConfidenceScore(94);
          setActiveConsoleTab('console');
        }, 1500);
      }
    }, 150);
  };

  const handleStopListening = () => {
    setSessionState('idle');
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
          text: `Good point! Caching at database gateway checkpoints reduces unnecessary read hops. When talking about sharding, make sure to reference hash-based partitioning to distribute keys evenly. That shows deep technical maturity!` 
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
        <div className="flex flex-col items-center gap-4 w-full">
          <button
            onClick={() => setActivePanel('description')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'description'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Viva Context"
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
            onClick={() => setActivePanel('assessment')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'assessment'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Live Assessment"
          >
            <Award size={18} />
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

      {/* ── PANEL 1: CONTEXT & RUBRIC REQUIREMENTS (Left) ──────────────────── */}
      <div 
        style={{ width: `${leftWidth}%` }}
        className="h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 min-w-[200px]"
      >
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6 flex-shrink-0">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'Viva Context'}
            {activePanel === 'info' && 'Information'}
            {activePanel === 'assessment' && 'Live Evaluation Rubric'}
            {activePanel === 'editorial' && 'Editorial Solution'}
            {activePanel === 'discussion' && 'Discussions (8)'}
            {activePanel === 'submissions' && 'Submissions Log'}
            {activePanel === 'report' && 'Report Question Issue'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#8B5CF6]/10 text-[#8B5CF6] border border-[#8B5CF6]/20">
            Oral
          </span>
        </div>

        {/* Panel Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn text-xs leading-relaxed">
              <h1 className="text-xl font-bold tracking-tight text-white font-sans">System Architecture Oral Evaluation</h1>
              <div className="space-y-4 text-[#A1A1AA]">
                <p>
                  Explain the fundamental distinctions between SQL relational architectures and NoSQL non-relational distributed databases.
                </p>
                <p className="font-semibold text-white">Recommended Discussion Scope:</p>
                <ul className="list-disc pl-4 space-y-2">
                  <li>Discuss ACID transaction guarantees vs BASE eventual consistency design models.</li>
                  <li>Compare vertical compute scaling with horizontal storage cluster partitioning.</li>
                  <li>Explain constraints when matching CAP Theorem parameters.</li>
                </ul>
              </div>
            </div>
          )}

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                  <span className="text-[#8B5CF6] font-extrabold text-lg">Hard</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Success Rate</span>
                  <span className="text-white font-extrabold text-lg">88.2%</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Attempts</span>
                  <span className="text-white font-extrabold text-lg">17</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Accepted</span>
                  <span className="text-white font-extrabold text-lg">15</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                  <span className="text-white font-extrabold text-lg">180s</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Accuracy Threshold</span>
                  <span className="text-white font-extrabold text-lg">80%</span>
                </div>
              </div>

              {/* Donut Chart SVG */}
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Submission Statistics</span>
                  <span className="text-[#A1A1AA] font-mono">17 Total</span>
                </div>
                <div className="flex items-center justify-center py-2 relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="48" stroke="#1F1F23" strokeWidth="10" fill="transparent" />
                    <circle cx="64" cy="64" r="48" stroke="#10B981" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 266.0} /> {/* ~88.2% */}
                    <circle cx="64" cy="64" r="48" stroke="#F43F5E" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 35.6} transform="rotate(319.2 64 64)" /> {/* ~11.8% */}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-white">88.2%</span>
                    <span className="text-[9px] text-[#A1A1AA] uppercase">Pass</span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default">
                    Step: Viva Voce
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-rose-500/20 text-[#F43F5E] bg-rose-500/5 font-semibold text-xs transition-colors hover:bg-rose-500/10 cursor-default">
                    Topic: Databases
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-amber-500/20 text-[#F59E0B] bg-amber-500/5 font-semibold text-xs transition-colors hover:bg-amber-500/10 cursor-default">
                    Sub-topic: SQL vs NoSQL
                  </span>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'assessment' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-1">
                  <span className="text-[10px] text-[#A1A1AA] uppercase">Accuracy</span>
                  <div className="text-2xl font-bold text-white">{currentScore.accuracy}%</div>
                  <div className="w-full bg-[#1F1F23] h-1 rounded-full overflow-hidden">
                    <div className="bg-[#6366F1] h-full" style={{ width: `${currentScore.accuracy}%` }} />
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-1">
                  <span className="text-[10px] text-[#A1A1AA] uppercase">Fluency</span>
                  <div className="text-2xl font-bold text-white">{currentScore.fluency}%</div>
                  <div className="w-full bg-[#1F1F23] h-1 rounded-full overflow-hidden">
                    <div className="bg-[#06B6D4] h-full" style={{ width: `${currentScore.fluency}%` }} />
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-1">
                  <span className="text-[10px] text-[#A1A1AA] uppercase">Structure</span>
                  <div className="text-2xl font-bold text-white">{currentScore.structure}%</div>
                  <div className="w-full bg-[#1F1F23] h-1 rounded-full overflow-hidden">
                    <div className="bg-[#10B981] h-full" style={{ width: `${currentScore.structure}%` }} />
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-1">
                  <span className="text-[10px] text-[#A1A1AA] uppercase">Overall Score</span>
                  <div className="text-2xl font-bold text-[#EAB308]">{currentScore.overall}%</div>
                  <div className="w-full bg-[#1F1F23] h-1 rounded-full overflow-hidden">
                    <div className="bg-[#EAB308] h-full" style={{ width: `${currentScore.overall}%` }} />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#10B981]/5 border border-[#10B981]/10 space-y-2">
                <h4 className="text-xs font-semibold text-[#10B981] flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  Strong Concepts Voiced
                </h4>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Excellent focus on ACID compliance constraints. Good reference to write scalability benefits of document schemas.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#F59E0B]/5 border border-[#F59E0B]/10 space-y-2">
                <h4 className="text-xs font-semibold text-[#F59E0B] flex items-center gap-1.5">
                  <AlertCircle size={14} />
                  Improvement Areas
                </h4>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Mention index structures (e.g. B-Trees vs LSM-Trees) to make your explanation of indexing depth even stronger.
                </p>
              </div>
            </div>
          )}

          {activePanel === 'editorial' && (
            <div className="space-y-4 animate-fadeIn text-xs leading-relaxed text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white font-sans">Viva Editorial Explanation</h2>
              <p>State DB differences clearly. SQL databases are highly structured, enforcing ACID rules on relational schemas. NoSQL solutions relax ACID to allow flexible scale models.</p>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-[#A1A1AA] text-xs">
              <h2 className="text-sm font-bold text-white">Discussions</h2>
              <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-lg">
                <span className="font-bold text-white block">voice_coder · 5 days ago</span>
                <p className="mt-1">Make sure you speak slowly. The AI speech processor is highly sensitive to technical keywords.</p>
              </div>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-lg font-bold text-white font-sans font-semibold">Viva Records</h2>
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                <div>
                  <span className="text-[#10B981] font-bold block text-sm">Pass</span>
                  <span className="text-[#A1A1AA]">Yesterday</span>
                </div>
                <span className="text-white font-bold text-sm">Overall: 88%</span>
              </div>
            </div>
          )}

          {activePanel === 'report' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-sm font-bold text-[#F43F5E] font-sans">Report Viva Evaluation Issue</h2>
              <textarea 
                placeholder="Describe your issue..."
                className="w-full h-24 bg-transparent border border-[#3A3A40] rounded-lg p-2.5 outline-none text-white text-xs resize-none focus:border-[#6366F1]"
              />
              <button className="w-full py-2 bg-[#F43F5E] text-white font-semibold rounded-lg cursor-pointer">Submit Report</button>
            </div>
          )}
        </div>
      </div>

      {/* ── DRAGGABLE DIVIDER ────────────────────────────────────────────── */}
      <div
        onMouseDown={handleMouseDown}
        className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors duration-150 z-20"
      >
        <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
      </div>

      {/* ── PANEL 2: RIGHT PANEL (Oral Playground & Session Transcript split vertically) ── */}
      <div className="flex-1 h-full flex flex-col bg-[#070708] overflow-hidden">
        
        {/* Top: Oral Playground Mic (55%) */}
        <div className="h-[55%] flex flex-col border-b border-[#1F1F23] bg-[#0E0E10] flex-shrink-0 overflow-hidden relative justify-center items-center p-8 text-center">
          <div className="absolute top-4 left-6 flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#06B6D4] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#06B6D4]"></span>
            </span>
            <span className="text-[10px] font-semibold text-[#A1A1AA] tracking-wider uppercase">Live Session Active</span>
          </div>

          <div className="absolute top-4 right-6">
            <div className="flex items-center gap-1.5 bg-[#1F1F23] border border-[#3A3A40] rounded-full px-2.5 py-0.5 text-[10px] text-white">
              <Volume2 size={11} className="text-[#6366F1]" />
              AI Voice
            </div>
          </div>

          {/* Interactive Voice Waveform */}
          <div className="w-full flex items-center justify-center gap-1 h-20 my-6">
            {[...Array(20)].map((_, i) => {
              let h = 8;
              if (sessionState === 'listening') {
                h = 10 + Math.random() * 60;
              } else if (sessionState === 'processing') {
                h = 12 + Math.abs(Math.sin(i * 0.8)) * 12;
              } else if (sessionState === 'idle') {
                h = 10 + Math.sin(i * 0.3) * 8;
              }
              return (
                <div
                  key={i}
                  style={{ height: `${h}px` }}
                  className={`w-[5px] rounded-full transition-all duration-150 ${
                    sessionState === 'listening' 
                      ? 'bg-gradient-to-t from-[#06B6D4] to-[#6366F1]' 
                      : sessionState === 'processing' 
                      ? 'bg-[#6366F1]' 
                      : 'bg-[#1F1F23]'
                  }`}
                />
              );
            })}
          </div>

          {/* Voice Action Controls */}
          <div className="flex flex-col items-center gap-3">
            {sessionState === 'idle' && (
              <button
                onClick={handleStartListening}
                className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#06B6D4] text-white hover:scale-105 active:scale-95 shadow-lg shadow-[#6366F1]/20 transition-all cursor-pointer"
              >
                <Mic size={20} className="animate-pulse" />
              </button>
            )}

            {sessionState === 'listening' && (
              <button
                onClick={handleStopListening}
                className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-[#F43F5E] to-[#EAB308] text-white hover:scale-105 active:scale-95 shadow-lg shadow-[#F43F5E]/20 transition-all cursor-pointer"
              >
                <MicOff size={20} />
              </button>
            )}

            {sessionState === 'processing' && (
              <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#1F1F23] border border-[#3A3A40]">
                <div className="w-5 h-5 border-2 border-t-[#06B6D4] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
              </div>
            )}

            <span className="text-[10px] font-semibold tracking-wider text-[#A1A1AA] uppercase">
              {sessionState === 'idle' && 'Click Mic to Answer Question'}
              {sessionState === 'listening' && 'Listening... Speak Now'}
              {sessionState === 'processing' && 'AI Evaluating Oral Response...'}
            </span>
          </div>
        </div>

        {/* Bottom: Tabs Area (Transcript, Rubric Cases, Nexus AI, Notes) */}
        <div className="flex-1 min-h-0 flex flex-col bg-[#0B0B0C] overflow-hidden">
          {/* Header tabs */}
          <div className="h-11 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center px-4 pt-1 gap-2 flex-shrink-0 overflow-x-auto select-none">
            <button
              onClick={() => setActiveConsoleTab('console')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'console'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <TerminalSquare size={13} />
              Session Transcript
            </button>
            <button
              onClick={() => setActiveConsoleTab('testcase')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'testcase'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <CheckCircle2 size={13} />
              Rubric Cases ({testCases.length})
            </button>
            <button
              onClick={() => setActiveConsoleTab('nexus-ai')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'nexus-ai'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Sparkles size={13} className="text-[#06B6D4]" />
              Nexus AI
            </button>
            <button
              onClick={() => setActiveConsoleTab('notes')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'notes'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <FileText size={13} />
              Notes
            </button>
          </div>

          {/* Console / Tabs Content */}
          <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed max-w-full">
            {activeConsoleTab === 'console' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center text-[10px] pb-1">
                  <span className="uppercase text-[#52525B] font-bold">Interactive Oral Session Log</span>
                  {confidenceScore > 0 && (
                    <span className="text-[#10B981] font-semibold flex items-center gap-1">
                      <CheckCircle2 size={10} /> Last Speech Confidence: {confidenceScore}%
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {transcript.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'ai' ? 'justify-start' : 'justify-end'} animate-fadeIn`}>
                      <div className={`p-3 rounded-xl text-xs max-w-[85%] leading-relaxed border ${
                        msg.role === 'ai'
                          ? 'bg-[#0F0F11] border-[#1F1F23] text-white'
                          : 'bg-[#6366F1]/10 border-[#6366F1]/30 text-white'
                      }`}>
                        <div className="flex items-center justify-between pb-1 text-[9px] text-[#A1A1AA] font-mono">
                          <span className="font-bold uppercase tracking-wider">
                            {msg.role === 'ai' ? '✦ Nexus AI Evaluation' : '★ You (Speak)'}
                          </span>
                          <span>{msg.time}</span>
                        </div>
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  ))}

                  {sessionState === 'listening' && userSpeech && (
                    <div className="flex justify-end animate-pulse">
                      <div className="p-3 rounded-xl text-xs max-w-[85%] leading-relaxed border bg-[#06B6D4]/5 border-[#06B6D4]/30 text-[#06B6D4]">
                        <span className="text-[9px] uppercase font-bold tracking-wider block pb-1 font-mono">★ Streaming Audio Input</span>
                        <p>{userSpeech}...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeConsoleTab === 'testcase' && (
              <div className="space-y-4 animate-fadeIn max-w-full">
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
                        <span className="text-[10px] text-[#52525B] uppercase block">Audio Input Scenario</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-white mt-1 leading-normal max-w-full">{tc.input}</pre>
                      </div>
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Expected Rubric Diagnostics</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-[#10B981] mt-1 leading-normal max-w-full">{tc.expected}</pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeConsoleTab === 'nexus-ai' && (
              <div className="flex flex-col h-full space-y-4 animate-fadeIn max-w-full">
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
                    placeholder="Ask AI for mock questions..."
                    className="flex-1 bg-transparent text-white outline-none border-none focus:ring-0 p-1 text-xs placeholder-[#52525B]"
                  />
                  <button type="submit" className="p-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5254D8] cursor-pointer">
                    <SendHorizontal size={12} />
                  </button>
                </form>
              </div>
            )}

            {activeConsoleTab === 'notes' && (
              <div className="h-full flex flex-col space-y-3 animate-fadeIn">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="uppercase text-[#52525B] font-bold">Notes Editor</span>
                  <span className="text-[#10B981] flex items-center gap-1 font-semibold">
                    <CheckCircle2 size={10} /> Saved to cloud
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
          </div>
        </div>
      </div>
    </div>
  );
}
