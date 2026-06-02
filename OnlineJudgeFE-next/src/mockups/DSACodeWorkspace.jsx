import React, { useState, useRef } from 'react';
import { Play, Send, RotateCcw, FileText, Info, ListTodo, CheckCircle2, TerminalSquare, AlertCircle, Settings, BookOpen, MessageSquare, ShieldAlert, Sparkles, SendHorizontal } from 'lucide-react';

export default function DSACodeWorkspace() {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(350); // width in pixels
  const [centerWidth, setCenterWidth] = useState(450); // width in pixels

  const [activePanel, setActivePanel] = useState('description'); // description | info | editorial | discussion | submissions | report
  const [activeConsoleTab, setActiveConsoleTab] = useState('console'); // console | testcase | nexus-ai | notes
  const [language, setLanguage] = useState('python3');
  const [code, setCode] = useState(`class MinStack:
    def __init__(self):
      self.stk1 = []
      self.stk2 = [float('inf')]

    def push(self, val: int) -> None:
      self.stk1.append(val)
      self.stk2.append(min(val, self.stk2[-1]))

    def pop(self) -> None:
      self.stk1.pop()
      self.stk2.pop()

    def top(self) -> int:
      return self.stk1[-1]

    def getMin(self) -> int:
      return self.stk2[-1]`);

  const [execStatus, setExecStatus] = useState('idle'); // idle | running | success | error
  const [notesText, setNotesText] = useState('// Write your notes for "Implement Min Stack" here...\n- Time Complexity: O(1) for all operations.\n- Space Complexity: O(N) to store values.');
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: 'Hello! I am Nexus AI. I can analyze your code, explain complexity, or suggest hints. What can I help you with?' }
  ]);

  const [testCases, setTestCases] = useState([
    { id: 1, name: 'Case 1', input: '["MinStack","push","push","push","getMin","pop","top","getMin"]\n[[],[-2],[0],[-3],[],[],[],[]]', expected: '[null,null,null,null,-3,null,0,-2]', passed: true },
    { id: 2, name: 'Case 2', input: '["MinStack","push","top","getMin"]\n[[],[5],[],[]]', expected: '[null,null,5,5]', passed: true }
  ]);

  const handleRun = () => {
    setExecStatus('running');
    setTimeout(() => {
      setExecStatus('success');
    }, 1500);
  };

  const handleReset = () => {
    setCode('# Resetting code...\n');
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
          text: `I noticed you are implementing a MinStack. In Python, appending and popping from lists are O(1) average time, which meets the problem criteria. Your current solution maintains a parallel stack self.stk2 of running minimums, which correctly resolves getMin() in O(1) time!` 
        }
      ]);
    }, 1000);
  };

  // Draggable Resizer 1 (Left to Center)
  const handleMouseDown1 = (e) => {
    e.preventDefault();
    const handleMouseMove1 = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = moveEvent.clientX - rect.left - 52; // subtract dock width
      
      let newLeftWidth = relativeX;
      if (newLeftWidth < 200) newLeftWidth = 200;
      if (newLeftWidth > 600) newLeftWidth = 600;
      
      setLeftWidth(newLeftWidth);
    };

    const handleMouseUp1 = () => {
      window.removeEventListener('mousemove', handleMouseMove1);
      window.removeEventListener('mouseup', handleMouseUp1);
    };

    window.addEventListener('mousemove', handleMouseMove1);
    window.addEventListener('mouseup', handleMouseUp1);
  };

  // Draggable Resizer 2 (Center to Right)
  const handleMouseDown2 = (e) => {
    e.preventDefault();
    const handleMouseMove2 = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = moveEvent.clientX - rect.left - 52; // subtract dock width
      
      let newCenterWidth = relativeX - leftWidth;
      if (newCenterWidth < 200) newCenterWidth = 200;
      
      // Ensure we leave at least 250px for the right panel
      const maxCenterWidth = rect.width - 52 - 12 - leftWidth - 250;
      if (newCenterWidth > maxCenterWidth) newCenterWidth = maxCenterWidth;
      
      setCenterWidth(newCenterWidth);
    };

    const handleMouseUp2 = () => {
      window.removeEventListener('mousemove', handleMouseMove2);
      window.removeEventListener('mouseup', handleMouseUp2);
    };

    window.addEventListener('mousemove', handleMouseMove2);
    window.addEventListener('mouseup', handleMouseUp2);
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
        style={{ width: `${leftWidth}px` }}
        className="h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 min-w-[200px]"
      >
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6 flex-shrink-0">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'Description'}
            {activePanel === 'info' && 'Information'}
            {activePanel === 'editorial' && 'Editorial Solution'}
            {activePanel === 'discussion' && 'Discussions (42)'}
            {activePanel === 'submissions' && 'Submissions'}
            {activePanel === 'report' && 'Report Question Issue'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20">
            Mid
          </span>
        </div>

        {/* Panel Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn">
              <h1 className="text-2xl font-bold tracking-tight">Implement Min Stack</h1>
              
              <div className="space-y-4 text-sm text-[#A1A1AA] leading-relaxed">
                <p>
                  Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.
                </p>
                <p className="font-semibold text-white">Implement the <code className="bg-[#1F1F23] text-[#06B6D4] px-1.5 py-0.5 rounded font-mono text-xs">MinStack</code> class:</p>
                <ul className="list-disc pl-5 space-y-2 text-[#A1A1AA]">
                  <li><code className="text-white font-semibold">MinStack()</code> initializes the stack object.</li>
                  <li><code className="text-white font-semibold">void push(int val)</code> pushes the element <code className="text-[#06B6D4]">val</code> onto the stack.</li>
                  <li><code className="text-white font-semibold">void pop()</code> removes the element on the top of the stack.</li>
                  <li><code className="text-white font-semibold">int top()</code> gets the top element of the stack.</li>
                  <li><code className="text-white font-semibold">int getMin()</code> retrieves the minimum element in the stack.</li>
                </ul>
                <p>You must implement a solution with <code className="bg-[#1F1F23] text-white px-1.5 py-0.5 rounded text-xs font-mono">O(1)</code> time complexity for each function.</p>
              </div>

              {/* Sample test cases */}
              <div className="space-y-3">
                <h3 className="font-bold text-white text-xs uppercase tracking-wider">Example 1:</h3>
                <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] font-mono text-xs space-y-2 text-[#A1A1AA] overflow-x-auto">
                  <p><span className="text-[#6366F1] font-semibold">Input:</span> <br />["MinStack","push","push","push","getMin","pop","top","getMin"]<br />[[],[-2],[0],[-3],[],[],[],[]]</p>
                  <p><span className="text-[#10B981] font-semibold">Output:</span> <br />[null,null,null,null,-3,null,0,-2]</p>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Grid Metrics styled exactly like ss1 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                  <span className="text-[#F59E0B] font-extrabold text-lg">Mid</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Success Rate</span>
                  <span className="text-white font-extrabold text-lg">82.6%</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Attempts</span>
                  <span className="text-white font-extrabold text-lg">23</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Accepted</span>
                  <span className="text-white font-extrabold text-lg">19</span>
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

              {/* Submission Statistics Donut Chart from ss1 */}
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Submission Statistics</span>
                  <span className="text-[#A1A1AA] font-mono">23 Total</span>
                </div>
                
                <div className="flex items-center justify-center py-2 relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="48"
                      stroke="#1F1F23"
                      strokeWidth="10"
                      fill="transparent"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="48"
                      stroke="#10B981"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray="301.6"
                      strokeDashoffset={301.6 - 249.1} // ~82.6%
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="48"
                      stroke="#F43F5E"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray="301.6"
                      strokeDashoffset={301.6 - 52.5} // ~17.4%
                      transform="rotate(297.4 64 64)"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-white">82.6%</span>
                    <span className="text-[9px] text-[#A1A1AA] uppercase">Pass</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4 text-[10px] font-mono">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                    <span className="text-white">AC: 19</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#F43F5E]" />
                    <span className="text-white">WA: 4</span>
                  </div>
                </div>
              </div>

              {/* Tags block styled exactly like ss2 */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default">
                    Step: Stack & Queue
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-rose-500/20 text-[#F43F5E] bg-rose-500/5 font-semibold text-xs transition-colors hover:bg-rose-500/10 cursor-default">
                    Topic: Learning
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-amber-500/20 text-[#F59E0B] bg-amber-500/5 font-semibold text-xs transition-colors hover:bg-amber-500/10 cursor-default">
                    Sub-topic: Implement Min Stack
                  </span>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'editorial' && (
            <div className="space-y-5 animate-fadeIn">
              <h2 className="text-base font-bold text-white">Algorithm Tutorial & Explanation</h2>
              <div className="space-y-4 text-xs text-[#A1A1AA] leading-relaxed">
                <p>
                  To design a stack that supports retrieving the minimum element in constant time, we can maintain two parallel stacks.
                </p>
                <div className="p-3.5 bg-[#070708] border border-[#1F1F23] rounded-xl font-mono text-[11px] text-[#A1A1AA] space-y-1">
                  <span className="text-[#6366F1] font-bold">Approach 1: Dual Stacks</span>
                  <p>Keep a main stack <code className="text-white bg-[#1F1F23] px-1 rounded">stk1</code> and an helper minimum tracking stack <code className="text-white bg-[#1F1F23] px-1 rounded">stk2</code>. Each push to stk1 triggers a push to stk2 of the running minimum.</p>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-sm font-bold text-white font-sans">Discussion & Comments</h2>
              
              <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-2">
                <div className="flex items-center justify-between text-[10px] text-[#A1A1AA]">
                  <span className="font-bold text-white">anant_pandey</span>
                  <span>10 mins ago</span>
                </div>
                <p className="text-[#F4F4F5] leading-relaxed">Excellent challenge. Recommending parallel helper arrays to avoid scanning O(N) lists every call!</p>
              </div>

              <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-2">
                <div className="flex items-center justify-between text-[10px] text-[#A1A1AA]">
                  <span className="font-bold text-white">code_guru</span>
                  <span>3 hours ago</span>
                </div>
                <p className="text-[#F4F4F5] leading-relaxed">My Python solution executed in 8ms using list.pop(). Highly recommend keeping space complexity considerations in mind.</p>
              </div>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs font-mono">
              <h2 className="text-sm font-bold text-white font-sans">History</h2>
              <div className="p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                <div>
                  <span className="text-[#10B981] font-bold block">Accepted</span>
                  <span className="text-[#A1A1AA] text-[10px]">Python3</span>
                </div>
                <span className="text-white font-bold">8 ms</span>
              </div>
            </div>
          )}

          {activePanel === 'report' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-sm font-bold text-[#F43F5E] font-sans">Report Question Issue</h2>
              <p className="text-[#A1A1AA] leading-relaxed">Let our moderators know if you found a formatting bug, compiler mismatch, or test case error.</p>
              
              <div className="space-y-3">
                <label className="text-[10px] text-[#A1A1AA] block uppercase">Select Category</label>
                <select className="w-full bg-[#1F1F23] border border-[#3A3A40] text-white p-2.5 rounded-lg text-xs outline-none">
                  <option>Compiler/Judge Issue</option>
                  <option>Incorrect Test Case Mappings</option>
                  <option>Broken Layout/Format</option>
                </select>
                <textarea 
                  placeholder="Provide details about the issue..."
                  className="w-full h-24 bg-transparent border border-[#3A3A40] rounded-lg p-2.5 outline-none resize-none text-white focus:border-[#6366F1]"
                />
                <button className="w-full py-2 bg-[#F43F5E] hover:bg-[#E11D48] text-white font-semibold rounded-lg transition-colors cursor-pointer text-center">
                  Submit Ticket
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── DRAGGABLE DIVIDER 1 ────────────────────────────────────────────── */}
      <div
        onMouseDown={handleMouseDown1}
        className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors duration-150 z-20"
      >
        <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
      </div>

      {/* ── PANEL 2: CODE EDITOR (Center) ──────────────────────────────────── */}
      <div 
        style={{ width: `${centerWidth}px` }}
        className="h-full flex flex-col bg-[#070708] flex-shrink-0 min-w-[250px]"
      >
        {/* Editor Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-[#1F1F23] text-white text-xs font-semibold px-2.5 py-1 rounded border border-[#3A3A40] outline-none cursor-pointer"
            >
              <option value="python3">Python3</option>
              <option value="cpp">C++17</option>
              <option value="java">Java 21</option>
              <option value="javascript">JavaScript</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleReset}
              className="p-1.5 text-[#A1A1AA] hover:text-white rounded hover:bg-[#1F1F23] transition-colors cursor-pointer"
              title="Reset Code"
            >
              <RotateCcw size={15} />
            </button>
            <button
              onClick={handleRun}
              disabled={execStatus === 'running'}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1F1F23] hover:bg-[#2D2D33] text-white border border-[#3A3A40] rounded transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Play size={11} className="fill-white" />
              Run
            </button>
            <button
              onClick={handleRun}
              disabled={execStatus === 'running'}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10 cursor-pointer"
            >
              <Send size={11} />
              Submit
            </button>
          </div>
        </div>

        {/* Editor Textarea with line numbers */}
        <div className="flex-1 flex bg-[#0E0E10] font-mono text-sm overflow-hidden">
          {/* Line Numbers Gutter */}
          <div className="py-4 pl-4 pr-2 text-right text-[#52525B] select-none border-r border-[#1F1F23]/30 bg-[#0B0B0C] flex flex-col font-mono text-xs w-12 gap-0.5">
            {Array.from({ length: 30 }, (_, i) => (
              <div key={i + 1} className="h-5 leading-5">{i + 1}</div>
            ))}
          </div>
          {/* Editor Text Area */}
          <div className="flex-1 p-4 overflow-y-auto">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-full bg-transparent text-[#D4D4D4] outline-none border-none resize-none font-mono focus:ring-0 p-0 leading-5"
              spellCheck="false"
            />
          </div>
        </div>
      </div>

      {/* ── DRAGGABLE DIVIDER 2 ────────────────────────────────────────────── */}
      <div
        onMouseDown={handleMouseDown2}
        className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors duration-150 z-20"
      >
        <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
      </div>

      {/* ── PANEL 3: CONSOLE & NEXUS AI (Right) ───────────────────────────── */}
      <div 
        className="flex-1 h-full flex flex-col bg-[#0B0B0C] min-w-[200px] overflow-hidden"
      >
        {/* Console Header / Tabs (4 Tabs) */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center px-4 pt-2 gap-2 flex-shrink-0 overflow-x-auto select-none">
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

        {/* Console / Tabs Content */}
        <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed max-w-full">
          {activeConsoleTab === 'console' && (
            <div className="h-full flex flex-col justify-center items-center font-mono">
              {execStatus === 'idle' && (
                <div className="text-center space-y-2">
                  <TerminalSquare size={24} className="mx-auto text-[#52525B]" />
                  <p className="text-[#52525B]">Run code to trigger execution logs.</p>
                </div>
              )}

              {execStatus === 'running' && (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-2 border-t-[#06B6D4] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                  <p className="text-[#A1A1AA]">Running test cases...</p>
                </div>
              )}

              {execStatus === 'success' && (
                <div className="w-full space-y-4 animate-fadeIn">
                  <div className="flex items-center gap-2 text-[#10B981] font-semibold text-sm">
                    <CheckCircle2 size={16} />
                    Accepted
                  </div>
                  <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2">
                    <p className="text-white font-bold">Runtime: <span className="text-[#06B6D4]">8 ms</span></p>
                    <p className="text-white font-bold">Memory: <span className="text-[#06B6D4]">14.2 MB</span></p>
                    <hr className="border-[#1F1F23]/80 my-2" />
                    <p className="text-[10px] text-[#52525B] uppercase block">stdout:</p>
                    <p className="text-[#10B981] text-[11px] leading-relaxed">MinStack initialized. Pushed -2, 0, -3. Minimum resolved: -3. Popped top. Top resolved: 0. Minimum resolved: -2.</p>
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
                    {/* Fixed crop issues by introducing whitespace-pre-wrap, break-all, and overflow scroll on code containers */}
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
              {/* AI Chat Window */}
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

              {/* Chat Input form */}
              <form onSubmit={handleSendAi} className="border border-[#1F1F23] bg-[#070708] rounded-xl flex items-center p-2 mt-auto">
                <input
                  type="text"
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  placeholder="Ask AI for complexity checks or hints..."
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
  );
}
