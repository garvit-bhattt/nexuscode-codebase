import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Flame, ChevronDown, Play, Send, Terminal, Sparkles, Code2, CheckCircle2, AlertTriangle, BookOpen, MessageSquare, SendHorizontal, Save, Heart, ShieldAlert, LogOut } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

// Sample problem templates
const CODE_TEMPLATES = {
  cpp: `#include <vector>\n#include <stack>\n\nclass MinStack {\npublic:\n    MinStack() {\n        // Initialize stack cores\n    }\n    \n    void push(int val) {\n        st.push(val);\n        if (minSt.empty() || val <= minSt.top()) {\n            minSt.push(val);\n        }\n    }\n    \n    void pop() {\n        if (st.top() == minSt.top()) {\n            minSt.pop();\n        }\n        st.pop();\n    }\n    \n    int top() {\n        return st.top();\n    }\n    \n    int getMin() {\n        return minSt.top();\n    }\nprivate:\n    std::stack<int> st;\n    std::stack<int> minSt;\n};`,
  python: `class MinStack:\n    def __init__(self):\n        self.stack = []\n        self.min_stack = []\n\n    def push(self, val: int) -> None:\n        self.stack.append(val)\n        if not self.min_stack or val <= self.min_stack[-1]:\n            self.min_stack.append(val)\n\n    def pop(self) -> None:\n        if self.stack.pop() == self.min_stack[-1]:\n            self.min_stack.pop()\n\n    def top(self) -> int:\n        return self.stack[-1]\n\n    def getMin(self) -> int:\n        return self.min_stack[-1]`,
  java: `import java.util.Stack;\n\nclass MinStack {\n    private Stack<Integer> stack = new Stack<>();\n    private Stack<Integer> minStack = new Stack<>();\n\n    public void push(int val) {\n        stack.push(val);\n        if (minStack.isEmpty() || val <= minStack.peek()) {\n            minStack.push(val);\n        }\n    }\n\n    public void pop() {\n        if (stack.pop().equals(minStack.peek())) {\n            minStack.pop();\n        }\n    }\n\n    public int top() {\n        return stack.peek();\n    }\n\n    public int getMin() {\n        return minStack.peek();\n    }\n}`
};

export default function UnifiedWorkspace() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [lang, setLang] = useState('cpp');
  const [code, setCode] = useState(CODE_TEMPLATES.cpp);
  const [activeConsoleTab, setActiveConsoleTab] = useState('testcase'); // testcase | nexus-ai | notes
  const [execStatus, setExecStatus] = useState('idle'); // idle | running | success | grading | accepted
  const [gradingProgress, setGradingProgress] = useState(0);
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: "Hey! I'm Nexus AI. Paste your code or ask any questions about time complexity or edge cases." }
  ]);
  const [notesText, setNotesText] = useState("// Write your scratch notes and system layouts here...\n\n- Time Complexity: O(1) for all operations\n- Space Complexity: O(N) auxiliary space");
  const [mousePos, setMousePos] = useState({ x: 600, y: 400 });
  const containerRef = useRef(null);

  // Sync template on language change
  useEffect(() => {
    setCode(CODE_TEMPLATES[lang]);
  }, [lang]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const runCodeSimulation = () => {
    setExecStatus('running');
    setActiveConsoleTab('testcase');
    setTimeout(() => {
      setExecStatus('success');
    }, 1500);
  };

  const submitCodeSimulation = () => {
    setExecStatus('grading');
    setGradingProgress(0);
    setActiveConsoleTab('testcase');
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 20;
      setGradingProgress(currentProgress);
      if (currentProgress >= 100) {
        clearInterval(interval);
        setExecStatus('accepted');
      }
    }, 400);
  };

  const handleSendAi = (e) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;

    const userText = aiMessage;
    setAiChat(prev => [...prev, { sender: 'user', text: userText }]);
    setAiMessage('');

    setTimeout(() => {
      setAiChat(prev => [...prev, { 
        sender: 'ai', 
        text: `Based on your MinStack code, the time complexity for all operations is O(1) because you maintain a companion minimum stack. Your space complexity is O(N) to store elements.` 
      }]);
    }, 1000);
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col overflow-hidden relative font-sans select-none"
    >
      {/* Background grids and grain noise */}
      <div className="absolute inset-0 bg-grid opacity-[0.04] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-noise opacity-[0.05] pointer-events-none z-0" />

      {/* Ambient background nebulae */}
      <motion.div 
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -30, 40, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] w-[550px] h-[550px] rounded-full bg-rose-950/20 blur-[130px] pointer-events-none z-0" 
      />
      <motion.div 
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 40, -40, 0],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-15%] right-[-15%] w-[650px] h-[650px] rounded-full bg-emerald-950/25 blur-[140px] pointer-events-none z-0" 
      />

      {/* Mouse spotlight glow */}
      <div 
        className="absolute pointer-events-none rounded-full bg-radial-gradient from-[#F97316]/5 via-transparent to-transparent blur-[125px] transition-all duration-200 z-0"
        style={{
          width: '650px',
          height: '650px',
          left: `${mousePos.x - 325}px`,
          top: `${mousePos.y - 325}px`,
        }}
      />

      {/* ==================== 1. FIXED TOP NAVBAR ==================== */}
      <header className="h-[52px] bg-[#09090B]/90 border-b border-zinc-800/80 flex items-center justify-between px-6 z-50 flex-shrink-0 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-[#EA580C] to-[#F97316] flex items-center justify-center text-white text-xs font-black shadow-lg shadow-orange-500/10">
              N
            </div>
            <span className="text-sm font-black text-white tracking-tight">NexusCode</span>
          </div>

          <div className="h-4 w-[1px] bg-zinc-800" />

          {/* Quick Problem selector / Nav */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-400">Min Stack</span>
            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded border border-orange-500/20 bg-orange-500/10 text-[#F97316] font-mono font-bold">
              Medium
            </span>
          </div>
        </div>

        {/* Logged in state info */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/5 border border-orange-500/10 text-[#F97316] text-[10px] font-black font-mono">
                <Flame size={12} className="fill-[#F97316]" />
                <span>12 DAYS</span>
              </div>
              <div className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-lg border border-zinc-800 bg-zinc-900/30 text-xs font-bold">
                <div className="w-5 h-5 rounded bg-[#F97316] flex items-center justify-center text-[10px] font-black text-white">
                  {user?.username ? user.username.slice(0, 2).toUpperCase() : 'AP'}
                </div>
                <span className="text-zinc-200">{user?.username || 'anant_pandey'}</span>
              </div>
              <button 
                onClick={async () => {
                  await logout();
                  window.history.pushState(null, '', '/login');
                }}
                className="text-xs font-bold text-zinc-400 hover:text-rose-400 transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Sign Out"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => window.history.pushState(null, '', '/login')}
                className="text-xs font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Sign In
              </button>
              <button 
                onClick={() => window.history.pushState(null, '', '/register')}
                className="px-3.5 py-1.5 rounded-lg bg-[#F97316] hover:bg-orange-600 text-xs font-bold text-white transition-all shadow-lg shadow-orange-500/10 cursor-pointer"
              >
                Register
              </button>
            </>
          )}
        </div>
      </header>

      {/* ==================== 2. MAIN 3-PANEL LAYOUT GRID ==================== */}
      <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden z-10 relative">
        
        {/* ──── PANEL A: PROBLEM METADATA (Left 3 cols) ──── */}
        <div className="lg:col-span-3 bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-2xl p-5 flex flex-col justify-between backdrop-blur-md overflow-hidden">
          <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Title & Info */}
            <div className="space-y-1">
              <h2 className="text-lg font-black text-white tracking-tight">155. Min Stack</h2>
              <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
                <span>Acceptance: <strong className="text-zinc-300">53.2%</strong></span>
                <span>•</span>
                <span>Max Time Limit: 2.0s</span>
              </div>
            </div>

            {/* Description Text */}
            <div className="text-xs text-zinc-400 leading-relaxed space-y-3 font-normal">
              <p>
                Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.
              </p>
              <p className="font-semibold text-zinc-200">Implement the MinStack class:</p>
              <ul className="list-disc pl-4 space-y-1.5">
                <li><code className="text-[11px] font-mono text-orange-400 bg-zinc-900 px-1 py-0.5 rounded">MinStack()</code> initializes the stack object.</li>
                <li><code className="text-[11px] font-mono text-orange-400 bg-zinc-900 px-1 py-0.5 rounded">void push(int val)</code> pushes the element val onto the stack.</li>
                <li><code className="text-[11px] font-mono text-orange-400 bg-zinc-900 px-1 py-0.5 rounded">void pop()</code> removes the element on the top of the stack.</li>
                <li><code className="text-[11px] font-mono text-orange-400 bg-zinc-900 px-1 py-0.5 rounded">int top()</code> gets the top element of the stack.</li>
                <li><code className="text-[11px] font-mono text-orange-400 bg-zinc-900 px-1 py-0.5 rounded">int getMin()</code> retrieves the minimum element in the stack.</li>
              </ul>
              <p>You must implement a solution with <code className="text-[11px] font-mono text-[#F97316]">O(1)</code> time complexity for each function.</p>
            </div>

            {/* Editorial / Discussion Tabs */}
            <div className="flex gap-2 pt-2 border-t border-zinc-900 mt-2">
              <button className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-zinc-800/80 bg-zinc-900/20 hover:bg-zinc-900/60 text-xs font-semibold text-zinc-300 transition-colors">
                <BookOpen size={12} />
                <span>Editorial</span>
              </button>
              <button className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-zinc-800/80 bg-zinc-900/20 hover:bg-zinc-900/60 text-xs font-semibold text-zinc-300 transition-colors">
                <MessageSquare size={12} />
                <span>Discussions</span>
              </button>
            </div>

          </div>

          {/* Bottom Left Report Button */}
          <button className="mt-4 border-t border-zinc-900/60 pt-4 w-full flex items-center gap-2 text-zinc-600 hover:text-rose-500 transition-colors text-[10px] uppercase font-mono font-bold text-left">
            <ShieldAlert size={12} />
            <span>Report problem error</span>
          </button>
        </div>

        {/* ──── PANEL B: CODE EDITOR (Center 5 cols) ──── */}
        <div className="lg:col-span-5 bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-2xl flex flex-col justify-between overflow-hidden backdrop-blur-md">
          {/* Header toolbar */}
          <div className="h-[48px] border-b border-zinc-900 flex items-center justify-between px-4 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Code2 size={14} className="text-[#F97316]" />
              <span className="text-xs font-bold text-white font-mono">Workspace Code</span>
            </div>

            {/* Language Selection */}
            <div className="flex items-center gap-1 border border-zinc-800 bg-zinc-900/40 rounded-lg px-2 py-1 cursor-pointer">
              <select 
                value={lang} 
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent text-xs font-mono font-bold text-zinc-300 outline-none cursor-pointer border-none p-0 focus:ring-0"
              >
                <option value="cpp" className="bg-[#0F0F12]">C++ (G++ 17)</option>
                <option value="python" className="bg-[#0F0F12]">Python (3.10)</option>
                <option value="java" className="bg-[#0F0F12]">Java (OpenJDK 17)</option>
              </select>
            </div>
          </div>

          {/* Editor Body */}
          <div className="flex-1 w-full p-4 overflow-hidden bg-[#070709] border-b border-zinc-900 relative">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-full bg-transparent text-xs font-mono text-[#E4E4E7] leading-relaxed resize-none outline-none border-none p-0 focus:ring-0 custom-scrollbar whitespace-pre"
              spellCheck="false"
            />
          </div>

          {/* Actions toolbar */}
          <div className="h-[52px] bg-[#09090B]/60 flex items-center justify-between px-4 flex-shrink-0">
            <button 
              onClick={runCodeSimulation}
              disabled={execStatus === 'running' || execStatus === 'grading'}
              className="flex items-center gap-1.5 py-2 px-4 border border-zinc-800 bg-zinc-900/20 hover:bg-zinc-900/60 disabled:opacity-40 text-xs font-bold text-zinc-300 rounded-xl transition-all cursor-pointer"
            >
              <Play size={12} className="fill-zinc-300" />
              <span>Run Code</span>
            </button>

            <button 
              onClick={submitCodeSimulation}
              disabled={execStatus === 'running' || execStatus === 'grading'}
              className="flex items-center gap-1.5 py-2 px-5 bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/10 disabled:opacity-40 text-xs font-bold text-white rounded-xl transition-all cursor-pointer shadow-md"
            >
              <Send size={12} />
              <span>Submit Code</span>
            </button>
          </div>
        </div>

        {/* ──── PANEL C: CONSOLE DIAGNOSTICS & TELEMETRY (Right 4 cols) ──── */}
        <div className="lg:col-span-4 bg-[#0B0B0D]/95 border border-zinc-800/80 rounded-2xl flex flex-col justify-between overflow-hidden backdrop-blur-md">
          {/* Tab Selector */}
          <div className="h-[48px] border-b border-zinc-900 flex items-center px-2 gap-1 flex-shrink-0">
            {[
              { id: 'testcase', label: 'Test Cases', icon: Terminal },
              { id: 'nexus-ai', label: 'Nexus AI', icon: Sparkles },
              { id: 'notes', label: 'Personal Notes', icon: Save },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveConsoleTab(tab.id)}
                className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                  activeConsoleTab === tab.id
                    ? 'bg-zinc-800/70 text-white'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <tab.icon size={12} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Console Output Panel */}
          <div className="flex-1 w-full p-5 overflow-y-auto custom-scrollbar bg-[#070709]/80">
            
            {/* ──── TEST CASES TAB ──── */}
            {activeConsoleTab === 'testcase' && (
              <div className="h-full flex flex-col justify-between">
                
                {/* IDLE STATE */}
                {execStatus === 'idle' && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800/80 flex items-center justify-center text-zinc-500">
                      <Terminal size={18} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-white">Execution Console</h4>
                      <p className="text-[10px] text-zinc-500 max-w-[200px] mx-auto leading-relaxed">
                        Click Run Code to compile your logic and evaluate sample inputs.
                      </p>
                    </div>
                  </div>
                )}

                {/* RUNNING STATE */}
                {execStatus === 'running' && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
                    <div className="w-8 h-8 rounded-full border-2 border-t-[#F97316] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    <p className="text-[10px] font-mono text-zinc-400">Compiling logic onto virtual sandbox...</p>
                  </div>
                )}

                {/* RUN CODE SUCCESS RESULT */}
                {execStatus === 'success' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                      <CheckCircle2 size={14} className="fill-emerald-400/5" />
                      <span>Code Run Successful (Time: 12ms)</span>
                    </div>
                    <div className="space-y-2 border border-zinc-900 bg-[#0A0A0C]/50 rounded-xl p-3.5 font-mono text-[10px] leading-relaxed">
                      <div>
                        <span className="text-zinc-500 block">Input Sequence</span>
                        <pre className="text-zinc-200 bg-zinc-900/60 p-1.5 rounded border border-zinc-900 mt-1">["MinStack", "push", "push", "getMin", "pop", "top", "getMin"]\n[[], [-2], [0], [], [], [], []]</pre>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Your Output</span>
                        <pre className="text-emerald-400 bg-zinc-900/60 p-1.5 rounded border border-zinc-900 mt-1">[null, null, null, -2, null, 0, -2]</pre>
                      </div>
                    </div>
                  </div>
                )}

                {/* GRADING IN PROGRESS */}
                {execStatus === 'grading' && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                    <div className="w-8 h-8 rounded-full border-2 border-t-[#F97316] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    <div className="space-y-1.5 w-full max-w-[200px]">
                      <p className="text-[10px] font-mono text-zinc-400">Evaluating: {gradingProgress}%</p>
                      <div className="w-full bg-[#18181B] h-1 rounded-full overflow-hidden">
                        <div className="h-full bg-[#F97316] transition-all duration-300" style={{ width: `${gradingProgress}%` }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* ACCEPTED RESULT PANEL */}
                {execStatus === 'accepted' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                      <CheckCircle2 size={14} className="fill-emerald-400/5" />
                      <span>Accepted</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border border-zinc-850 bg-[#0A0A0C] rounded-xl p-4">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-zinc-500 block font-mono">Runtime</span>
                        <span className="text-base font-black text-white font-mono">12 ms</span>
                        <span className="text-[8px] text-emerald-400 block mt-0.5">Beats 94.2% of users</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-bold text-zinc-500 block font-mono">Memory</span>
                        <span className="text-base font-black text-white font-mono">16.1 MB</span>
                        <span className="text-[8px] text-emerald-400 block mt-0.5">Beats 88.5% of users</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => setExecStatus('idle')}
                      className="w-full py-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-850 transition-colors rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 hover:text-white"
                    >
                      Reset Console
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* ──── NEXUS AI ASSISTANT TAB ──── */}
            {activeConsoleTab === 'nexus-ai' && (
              <div className="h-full flex flex-col justify-between min-h-[250px]">
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {aiChat.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.sender === 'ai' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`p-3 rounded-2xl text-[11px] leading-relaxed max-w-[85%] border ${
                        msg.sender === 'ai'
                          ? 'bg-[#0F0F12] border-zinc-850 text-zinc-200'
                          : 'bg-[#F97316]/5 border-[#F97316]/20 text-white'
                      }`}>
                        <span className="text-[8px] font-mono uppercase font-bold text-zinc-500 block pb-1">
                          {msg.sender === 'ai' ? '✦ Nexus AI' : '★ You'}
                        </span>
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Prompt message form */}
                <form onSubmit={handleSendAi} className="border border-zinc-800 bg-[#0E0E10] rounded-xl flex items-center p-1.5 mt-4 flex-shrink-0">
                  <input
                    type="text"
                    value={aiMessage}
                    onChange={(e) => setAiMessage(e.target.value)}
                    placeholder="Ask AI for complexity diagnostics..."
                    className="flex-1 bg-transparent text-[11px] text-white outline-none border-none focus:ring-0 p-1 placeholder-zinc-600"
                  />
                  <button type="submit" className="p-1.5 bg-[#EA580C] text-white rounded-lg hover:bg-[#F97316] cursor-pointer transition-colors flex items-center justify-center">
                    <SendHorizontal size={12} />
                  </button>
                </form>
              </div>
            )}

            {/* ──── PERSONAL SCRATCH NOTES TAB ──── */}
            {activeConsoleTab === 'notes' && (
              <div className="h-full flex flex-col space-y-3 min-h-[250px]">
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="uppercase text-zinc-500 font-bold">Notes Editor</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 size={10} /> Saved
                  </span>
                </div>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  className="flex-1 w-full bg-[#0E0E10] border border-zinc-850 rounded-xl p-3.5 outline-none resize-none font-mono text-[11px] text-zinc-300 focus:border-[#F97316] leading-relaxed"
                  spellCheck="false"
                />
              </div>
            )}

          </div>
        </div>

      </div>

      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(249, 115, 22, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249, 115, 22, 0.04) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .bg-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }
        .custom-scrollbar::-webkit-scrollbar {
          height: 4px;
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #18181C;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #2D2D35;
        }
      `}</style>
    </div>
  );
}
