import React, { useState, useRef } from 'react';
import { Play, Send, RotateCcw, Database, FileText, CheckCircle2, ChevronRight, Terminal, Info, ListTodo, BookOpen, MessageSquare, ShieldAlert, Sparkles, SendHorizontal, TerminalSquare } from 'lucide-react';

export default function SQLWorkspace() {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(35); // percentage of width minus dock

  const [activePanel, setActivePanel] = useState('description'); // description | info | editorial | discussion | submissions | report
  const [activeConsoleTab, setActiveConsoleTab] = useState('console'); // console | testcase | nexus-ai | notes
  const [query, setQuery] = useState('-- Write your SQL query here\nSELECT machine_id, ROUND(AVG(timestamp), 3) AS processing_time\nFROM Activity\nGROUP BY machine_id;');
  const [isExecuting, setIsExecuting] = useState(false);
  const [execStatus, setExecStatus] = useState('idle'); // idle | running | success | error
  const [results, setResults] = useState(null);

  const [notesText, setNotesText] = useState('-- Write your notes for SQL Average Process Time here...\n- Use GROUP BY machine_id.\n- Calculate running sum or AVG by subtracting starts from ends.\n- Round results using ROUND(..., 3).');
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: 'Hello! I am Nexus AI. I can analyze your SQL queries, optimize indices, or suggest joins. How can I help you today?' }
  ]);

  const [testCases, setTestCases] = useState([
    {
      id: 1,
      name: 'Case 1',
      input: 'Activity table:\n+------------+------------+---------------+-----------+\n| machine_id | process_id | activity_type | timestamp |\n+------------+------------+---------------+-----------+\n| 0          | 0          | start         | 0.712     |\n| 0          | 0          | end           | 1.520     |\n| 0          | 1          | start         | 3.140     |\n| 0          | 1          | end           | 4.120     |\n| 1          | 0          | start         | 0.550     |\n| 1          | 0          | end           | 1.550     |\n+------------+------------+---------------+-----------+',
      expected: '+------------+-----------------+\n| machine_id | processing_time |\n+------------+-----------------+\n| 0          | 0.894           |\n| 1          | 1.000           |\n+------------+-----------------+',
      passed: true
    },
    {
      id: 2,
      name: 'Case 2',
      input: 'Activity table:\n+------------+------------+---------------+-----------+\n| machine_id | process_id | activity_type | timestamp |\n+------------+------------+---------------+-----------+\n| 2          | 0          | start         | 1.000     |\n| 2          | 0          | end           | 2.500     |\n+------------+------------+---------------+-----------+',
      expected: '+------------+-----------------+\n| machine_id | processing_time |\n+------------+-----------------+\n| 2          | 1.500           |\n+------------+-----------------+',
      passed: true
    }
  ]);

  // Simulated Execution Database
  const sampleData = [
    { machine_id: 0, processing_time: 0.894 },
    { machine_id: 1, processing_time: 1.000 }
  ];

  const handleRunQuery = () => {
    setIsExecuting(true);
    setExecStatus('running');
    setTimeout(() => {
      setIsExecuting(false);
      setExecStatus('success');
      setResults(sampleData);
    }, 1200);
  };

  const handleReset = () => {
    setQuery('-- Write your SQL query here\n');
    setResults(null);
    setExecStatus('idle');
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
          text: `Your query aggregates matching start/end events from the Activity table. Grouping by machine_id and taking the AVG of ends minus starts is the most performant O(N) approach. Make sure to round using ROUND(..., 3) to satisfy decimal requirements!` 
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
            title="Problem Description"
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
            title="Problem Statistics"
          >
            <Info size={18} />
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

      {/* ── PANEL 1: DESCRIPTION & TABS CONTENT (Left) ──────────────────────── */}
      <div 
        style={{ width: `${leftWidth}%` }}
        className="h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 min-w-[200px]"
      >
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6 flex-shrink-0">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'Description'}
            {activePanel === 'info' && 'Information'}
            {activePanel === 'editorial' && 'Editorial Solution'}
            {activePanel === 'discussion' && 'Discussions (18)'}
            {activePanel === 'submissions' && 'Submissions'}
            {activePanel === 'report' && 'Report Question Issue'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20">
            Easy
          </span>
        </div>

        {/* Panel Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn">
              <h1 className="text-2xl font-bold tracking-tight">Average Process Time</h1>
              
              <div className="space-y-4 text-sm text-[#A1A1AA] leading-relaxed">
                <p>
                  Table: <code className="bg-[#1F1F23] text-[#06B6D4] px-1.5 py-0.5 rounded font-mono text-xs">Activity</code>
                </p>

                {/* Schema display */}
                <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] font-mono text-xs">
                  <div className="grid grid-cols-2 bg-[#0F0F11] border-b border-[#1F1F23] p-2 font-bold text-white">
                    <div>Column Name</div>
                    <div>Type</div>
                  </div>
                  <div className="divide-y divide-[#1F1F23]">
                    <div className="grid grid-cols-2 p-2">
                      <div className="text-[#06B6D4]">machine_id</div>
                      <div>int</div>
                    </div>
                    <div className="grid grid-cols-2 p-2">
                      <div className="text-[#06B6D4]">process_id</div>
                      <div>int</div>
                    </div>
                    <div className="grid grid-cols-2 p-2">
                      <div>activity_type</div>
                      <div className="text-[#6366F1]">enum</div>
                    </div>
                    <div className="grid grid-cols-2 p-2">
                      <div>timestamp</div>
                      <div>float</div>
                    </div>
                  </div>
                </div>

                <p>
                  The table shows website activities for different manufacturing machines.
                  <br />
                  <code className="text-[#F4F4F5] bg-[#1F1F23] px-1.5 py-0.5 rounded font-mono text-xs">(machine_id, process_id, activity_type)</code> is the primary key of this table.
                </p>
                <p>
                  <code className="text-[#06B6D4]">activity_type</code> is an ENUM representing <code className="text-white">('start', 'end')</code>.
                </p>
                <p>
                  Write a query to resolve the average processing time of each machine, rounded to 3 decimals.
                </p>
              </div>
            </div>
          )}

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                  <span className="text-[#10B981] font-extrabold text-lg">Easy</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Success Rate</span>
                  <span className="text-white font-extrabold text-lg">82.4%</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Attempts</span>
                  <span className="text-white font-extrabold text-lg">34</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Accepted</span>
                  <span className="text-white font-extrabold text-lg">28</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                  <span className="text-white font-extrabold text-lg">1500ms</span>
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
                  <span className="text-[#A1A1AA] font-mono">34 Total</span>
                </div>
                
                <div className="flex items-center justify-center py-2 relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="48" stroke="#1F1F23" strokeWidth="10" fill="transparent" />
                    <circle
                      cx="64"
                      cy="64"
                      r="48"
                      stroke="#10B981"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray="301.6"
                      strokeDashoffset={301.6 - 248.5} // ~82.4%
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="48"
                      stroke="#F43F5E"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray="301.6"
                      strokeDashoffset={301.6 - 53.1} // ~17.6%
                      transform="rotate(296.6 64 64)"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-white">82.4%</span>
                    <span className="text-[9px] text-[#A1A1AA] uppercase">Pass</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4 text-[10px] font-mono">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                    <span className="text-white">AC: 28</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#F43F5E]" />
                    <span className="text-white">WA: 6</span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default">
                    Step: Relational Databases
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-rose-500/20 text-[#F43F5E] bg-rose-500/5 font-semibold text-xs transition-colors hover:bg-rose-500/10 cursor-default">
                    Topic: Aggregation & Grouping
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-amber-500/20 text-[#F59E0B] bg-amber-500/5 font-semibold text-xs transition-colors hover:bg-amber-500/10 cursor-default">
                    Sub-topic: Process Times
                  </span>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'editorial' && (
            <div className="space-y-5 animate-fadeIn">
              <h2 className="text-base font-bold text-white">SQL Editorial Solution</h2>
              <div className="space-y-4 text-xs text-[#A1A1AA] leading-relaxed">
                <p>
                  Use <code className="text-white bg-[#1F1F23] px-1 rounded">AVG()</code> grouped by machine_id to calculate runtime. Since timestamps represent both start and end, we can subtract start from end.
                </p>
              </div>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-sm font-bold text-white font-sans">Comments</h2>
              <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-2">
                <div className="flex items-center justify-between text-[10px] text-[#A1A1AA]">
                  <span className="font-bold text-white">john_db</span>
                  <span>2 hours ago</span>
                </div>
                <p className="text-[#F4F4F5]">Make sure you round the answer to 3 decimal places using ROUND()!</p>
              </div>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs font-mono">
              <h2 className="text-sm font-bold text-white font-sans">Submissions</h2>
              <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                <div>
                  <span className="text-[#10B981] font-bold block">Accepted</span>
                  <span className="text-[#A1A1AA] text-[10px]">PostgreSQL</span>
                </div>
                <span className="text-white font-bold">12 ms</span>
              </div>
            </div>
          )}

          {activePanel === 'report' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-sm font-bold text-[#F43F5E] font-sans">Report Question Issue</h2>
              <textarea 
                placeholder="Provide details about the issue..."
                className="w-full h-24 bg-transparent border border-[#3A3A40] rounded-lg p-2.5 outline-none resize-none text-white text-xs focus:border-[#6366F1]"
              />
              <button className="w-full py-2 bg-[#F43F5E] hover:bg-[#E11D48] text-white font-semibold rounded-lg transition-colors cursor-pointer text-center">
                Submit Ticket
              </button>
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

      {/* ── PANEL 2: RIGHT PANEL (Editor & Tabs split vertically) ──────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#070708] overflow-hidden">
        
        {/* Top: SQL Query Editor (60% height) */}
        <div className="h-[55%] flex flex-col border-b border-[#1F1F23] overflow-hidden flex-shrink-0">
          <div className="h-12 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center justify-between px-6 flex-shrink-0">
            <span className="text-xs font-semibold text-white tracking-wider uppercase">SQL QUERY EDITOR</span>

            <div className="flex items-center gap-2">
              <button 
                onClick={handleReset}
                className="p-1.5 text-[#A1A1AA] hover:text-white rounded hover:bg-[#1F1F23] transition-colors cursor-pointer"
                title="Reset Query"
              >
                <RotateCcw size={15} />
              </button>
              <button
                onClick={handleRunQuery}
                disabled={isExecuting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1F1F23] hover:bg-[#2D2D33] text-white border border-[#3A3A40] rounded transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <Play size={11} className="fill-white" />
                Run
              </button>
              <button
                onClick={handleRunQuery}
                disabled={isExecuting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10 cursor-pointer"
              >
                <Send size={11} />
                Submit
              </button>
            </div>
          </div>

          <div className="flex-1 flex bg-[#0E0E10] font-mono text-sm overflow-hidden">
            <div className="py-4 pl-4 pr-2 text-right text-[#52525B] select-none border-r border-[#1F1F23]/30 bg-[#0B0B0C] flex flex-col font-mono text-xs w-12 gap-0.5">
              {Array.from({ length: 15 }, (_, i) => (
                <div key={i + 1} className="h-5 leading-5">{i + 1}</div>
              ))}
            </div>
            <div className="flex-1 p-4 overflow-y-auto">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-full bg-transparent text-[#D4D4D4] outline-none border-none resize-none font-mono focus:ring-0 p-0 leading-5"
                spellCheck="false"
              />
            </div>
          </div>
        </div>

        {/* Bottom: Tabs Area (Console, Testcase, Nexus AI, Notes) */}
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
              Console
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
              Testcases ({testCases.length})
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

          {/* Tab contents */}
          <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed max-w-full">
            {activeConsoleTab === 'console' && (
              <div className="h-full flex flex-col justify-center items-center font-mono">
                {execStatus === 'idle' && (
                  <div className="text-center space-y-2">
                    <TerminalSquare size={24} className="mx-auto text-[#52525B]" />
                    <p className="text-[#52525B]">Run your query to inspect the database response table.</p>
                  </div>
                )}

                {execStatus === 'running' && (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-5 h-5 rounded-full border-2 border-t-[#06B6D4] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    <p className="text-[#A1A1AA]">Running database query...</p>
                  </div>
                )}

                {execStatus === 'success' && results && (
                  <div className="w-full space-y-4 animate-fadeIn">
                    <div className="flex items-center gap-2 text-[#10B981] font-semibold text-sm">
                      <CheckCircle2 size={16} />
                      Query Executed Successfully (Runtime: 12ms)
                    </div>
                    <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] font-mono text-xs">
                      <div className="grid grid-cols-2 bg-[#0F0F11] border-b border-[#1F1F23] p-3 text-white font-bold">
                        <div>machine_id</div>
                        <div>processing_time</div>
                      </div>
                      <div className="divide-y divide-[#1F1F23]">
                        {results.map((row) => (
                          <div key={row.machine_id} className="grid grid-cols-2 p-3 hover:bg-[#131317]">
                            <div className="text-white">{row.machine_id}</div>
                            <div className="text-[#10B981]">{row.processing_time}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeConsoleTab === 'testcase' && (
              <div className="space-y-4 animate-fadeIn max-w-full">
                {testCases.map((tc) => (
                  <div key={tc.id} className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2 max-w-full">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white font-sans">{tc.name}</span>
                      <span className="text-[#10B981] flex items-center gap-1 font-bold">
                        <CheckCircle2 size={12} />
                        Pass
                      </span>
                    </div>
                    <div className="space-y-2 pt-1 max-w-full">
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Input</span>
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
                    placeholder="Ask AI for optimization tips..."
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
