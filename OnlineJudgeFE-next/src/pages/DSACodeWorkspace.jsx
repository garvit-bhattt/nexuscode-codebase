import React, { useState, useRef, useEffect } from 'react';
import { Play, Send, RotateCcw, FileText, Info, ListTodo, CheckCircle2, TerminalSquare, AlertCircle, BookOpen, MessageSquare, ShieldAlert, Sparkles, SendHorizontal } from 'lucide-react';
import useWorkspaceStore from '../store/useWorkspaceStore';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import CodeEditor from '../components/ui/CodeEditor';
import Input from '../components/ui/Input';

const STATIC_FALLBACK_PROBLEM = {
  title: "Implement Min Stack",
  description: `<p>Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.</p>
  <p class="font-semibold text-white">Implement the <code class="bg-[#1F1F23] text-[#06B6D4] px-1.5 py-0.5 rounded font-mono text-xs">MinStack</code> class:</p>
  <ul class="list-disc pl-5 space-y-2 text-[#A1A1AA] mt-2">
    <li><code class="text-white font-semibold">MinStack()</code> initializes the stack object.</li>
    <li><code class="text-white font-semibold">void push(int val)</code> pushes the element <code class="text-[#06B6D4]">val</code> onto the stack.</li>
    <li><code class="text-white font-semibold">void pop()</code> removes the element on the top of the stack.</li>
    <li><code class="text-white font-semibold">int top()</code> gets the top element of the stack.</li>
    <li><code class="text-white font-semibold">int getMin()</code> retrieves the minimum element in the stack.</li>
  </ul>
  <p class="mt-2">You must implement a solution with <code class="bg-[#1F1F23] text-white px-1.5 py-0.5 rounded text-xs font-mono">O(1)</code> time complexity for each function.</p>`,
  difficulty: "Medium",
  time_limit: 2000,
  memory_limit: 256,
  samples: [
    { input: '["MinStack","push","push","push","getMin","pop","top","getMin"]\n[[],[-2],[0],[-3],[],[],[],[]]', output: '[null,null,null,null,-3,null,0,-2]' }
  ],
  tags: ["Stack & Queue", "Learning", "Implement Min Stack"]
};

export default function DSACodeWorkspace({ problemId: propProblemId }) {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(380);
  const [centerWidth, setCenterWidth] = useState(480);

  const [activePanel, setActivePanel] = useState('description'); // description | info | editorial | discussion | submissions | report
  const [activeConsoleTab, setActiveConsoleTab] = useState('console'); // console | testcase | nexus-ai | notes

  // Store connection hooks
  const loadProblem = useWorkspaceStore((state) => state.loadProblem);
  const activeProblem = useWorkspaceStore((state) => state.activeProblem);
  const storeLoading = useWorkspaceStore((state) => state.loading);
  const sourceCode = useWorkspaceStore((state) => state.sourceCode);
  const setSourceCode = useWorkspaceStore((state) => state.setSourceCode);
  const selectedLanguage = useWorkspaceStore((state) => state.selectedLanguage);
  const setLanguage = useWorkspaceStore((state) => state.setLanguage);
  const submitSolution = useWorkspaceStore((state) => state.submitSolution);
  const gradingStatus = useWorkspaceStore((state) => state.gradingStatus);
  const gradingResult = useWorkspaceStore((state) => state.gradingResult);
  const submissionDetails = useWorkspaceStore((state) => state.submissionDetails);
  const storeError = useWorkspaceStore((state) => state.error);

  const [problemId, setProblemId] = useState(propProblemId || null);

  // Local state fallbacks for offline demo
  const [localCode, setLocalCode] = useState(`class MinStack:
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
  const [localLanguage, setLocalLanguage] = useState('python3');
  const [localGrading, setLocalGrading] = useState('idle'); // idle | running | success

  const getProblemIdFromHash = () => {
    const hash = window.location.hash;
    const match = hash.match(/\?id=([^&]+)/);
    return match ? match[1] : null;
  };

  useEffect(() => {
    if (propProblemId) {
      setProblemId(propProblemId);
      const isAlreadyLoaded = activeProblem && (
        String(activeProblem.id) === String(propProblemId) || 
        String(activeProblem._id) === String(propProblemId)
      );
      if (!isAlreadyLoaded && !storeLoading) {
        loadProblem(propProblemId);
      }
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

  // UI helpers
  const currentProblem = activeProblem || STATIC_FALLBACK_PROBLEM;
  const isOnline = !!activeProblem;

  const currentCode = isOnline ? sourceCode : localCode;
  const handleCodeChange = (code) => {
    if (isOnline) setSourceCode(code);
    else setLocalCode(code);
  };

  const currentLang = isOnline ? selectedLanguage : localLanguage;
  const handleLangChange = (lang) => {
    if (isOnline) setLanguage(lang);
    else setLocalLanguage(lang);
  };

  const handleRunSubmit = async () => {
    if (isOnline) {
      setActiveConsoleTab('console');
      try {
        await submitSolution();
      } catch (err) {
        alert(`Evaluation Request Failed: ${err.message}`);
      }
    } else {
      setLocalGrading('running');
      setActiveConsoleTab('console');
      setTimeout(() => {
        setLocalGrading('success');
      }, 1500);
    }
  };

  const handleReset = () => {
    const defaultTemplate = '// Resetting code template...\n';
    if (isOnline) setSourceCode(defaultTemplate);
    else setLocalCode(defaultTemplate);
  };

  // Draggable panels sizing handlers
  const handleMouseDown1 = (e) => {
    e.preventDefault();
    const handleMouseMove1 = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = moveEvent.clientX - rect.left - 52;
      let newLeftWidth = Math.max(200, Math.min(relativeX, 600));
      setLeftWidth(newLeftWidth);
    };
    const handleMouseUp1 = () => {
      window.removeEventListener('mousemove', handleMouseMove1);
      window.removeEventListener('mouseup', handleMouseUp1);
    };
    window.addEventListener('mousemove', handleMouseMove1);
    window.addEventListener('mouseup', handleMouseUp1);
  };

  const handleMouseDown2 = (e) => {
    e.preventDefault();
    const handleMouseMove2 = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = moveEvent.clientX - rect.left - 52;
      let newCenterWidth = relativeX - leftWidth;
      const maxCenterWidth = rect.width - 52 - 12 - leftWidth - 250;
      newCenterWidth = Math.max(200, Math.min(newCenterWidth, maxCenterWidth));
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
          {[
            { id: 'description', icon: FileText, title: 'Problem Description' },
            { id: 'info', icon: Info, title: 'Problem Statistics' },
            { id: 'editorial', icon: BookOpen, title: 'Editorial Solutions' },
            { id: 'discussion', icon: MessageSquare, title: 'Discussion Comments' },
            { id: 'submissions', icon: ListTodo, title: 'Submissions Log' }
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
      </div>

      {/* ── PANEL 1: REQUIREMENTS & STATS (Left) ──────────────────────── */}
      <div 
        style={{ width: `${leftWidth}px` }}
        className="h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 min-w-[200px]"
      >
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6 flex-shrink-0">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'Description'}
            {activePanel === 'info' && 'Information'}
            {activePanel === 'editorial' && 'Editorial Solution'}
            {activePanel === 'discussion' && 'Discussions'}
            {activePanel === 'submissions' && 'Submissions'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20">
            {currentProblem.difficulty}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn">
              <h1 className="text-2xl font-bold tracking-tight">{currentProblem.title}</h1>
              
              <div 
                className="space-y-4 text-sm text-[#A1A1AA] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: currentProblem.description }}
              />

              {currentProblem.samples && currentProblem.samples.map((sample, idx) => (
                <div key={idx} className="space-y-3">
                  <h3 className="font-bold text-white text-xs uppercase tracking-wider">Example {idx + 1}:</h3>
                  <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] font-mono text-xs space-y-2 text-[#A1A1AA] overflow-x-auto">
                    <p><span className="text-[#6366F1] font-semibold">Input:</span> <br />{sample.input}</p>
                    <p><span className="text-[#10B981] font-semibold">Output:</span> <br />{sample.output}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                  <span className="text-[#F59E0B] font-extrabold text-lg">{currentProblem.difficulty}</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                  <span className="text-white font-extrabold text-lg">{currentProblem.time_limit}ms</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1 col-span-2">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Memory Limit</span>
                  <span className="text-white font-extrabold text-lg">{currentProblem.memory_limit}MB</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {currentProblem.tags?.map((tag, idx) => (
                    <span 
                      key={idx} 
                      className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Fallback descriptions for dummy tabs */}
          {activePanel === 'editorial' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">Algorithm Explanation</h2>
              <p>To implement this in O(1) time complexity, maintain an auxiliary minimum stack in sync with the primary stack. At each push, append the running minimum to the auxiliary stack.</p>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">Forum Comments</h2>
              <p>No discussion threads have been created for this challenge yet. Be the first to start a thread!</p>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs font-mono text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white font-sans">History</h2>
              <p className="text-zinc-650">No submissions found in this session.</p>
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

      {/* ── PANEL 2: MONACO EDITOR (Center) ──────────────────────────────────── */}
      <div 
        style={{ width: `${centerWidth}px` }}
        className="h-full flex flex-col bg-[#070708] flex-shrink-0 min-w-[250px]"
      >
        <div className="h-12 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <select
              value={currentLang}
              onChange={(e) => handleLangChange(e.target.value)}
              className="bg-[#1F1F23] text-white text-xs font-semibold px-2.5 py-1 rounded border border-[#3A3A40] outline-none cursor-pointer"
            >
              <option value="python3">Python3</option>
              <option value="cpp">C++17</option>
              <option value="java">Java 21</option>
              <option value="javascript">JavaScript</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              onClick={handleReset}
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              title="Reset Code"
            />
            <Button
              onClick={handleRunSubmit}
              disabled={isOnline ? gradingStatus === 'compiling' || gradingStatus === 'running' : localGrading === 'running'}
              variant="secondary"
              size="sm"
              icon={Play}
            >
              Run
            </Button>
            <Button
              onClick={handleRunSubmit}
              disabled={isOnline ? gradingStatus === 'compiling' || gradingStatus === 'running' : localGrading === 'running'}
              variant="primary"
              size="sm"
              icon={Send}
            >
              Submit
            </Button>
          </div>
        </div>

        <div className="flex-1 flex bg-[#0E0E10] font-mono text-sm overflow-hidden">
          <CodeEditor
            value={currentCode}
            onChange={handleCodeChange}
            language={currentLang}
            disabled={isOnline ? gradingStatus === 'compiling' || gradingStatus === 'running' : localGrading === 'running'}
          />
        </div>
      </div>

      {/* ── DRAGGABLE DIVIDER 2 ────────────────────────────────────────────── */}
      <div
        onMouseDown={handleMouseDown2}
        className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors duration-150 z-20"
      >
        <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
      </div>

      {/* ── PANEL 3: CONSOLE & DIAGNOSTICS (Right) ────────────────────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#0B0B0C] min-w-[200px] overflow-hidden">
        <div className="h-12 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center px-4 pt-2 gap-2 flex-shrink-0 overflow-x-auto select-none">
          {[
            { id: 'console', icon: TerminalSquare, label: 'Console' },
            { id: 'testcase', icon: CheckCircle2, label: 'Testcases' },
            { id: 'nexus-ai', icon: Sparkles, label: 'Nexus AI' }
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

        <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed">
          {activeConsoleTab === 'console' && (
            <div className="h-full flex flex-col justify-center items-center">
              {((isOnline && gradingStatus === 'idle') || (!isOnline && localGrading === 'idle')) && (
                <div className="text-center space-y-2">
                  <TerminalSquare size={24} className="mx-auto text-[#52525B]" />
                  <p className="text-[#52525B]">Run code to trigger execution logs.</p>
                </div>
              )}

              {((isOnline && (gradingStatus === 'compiling' || gradingStatus === 'running')) || (!isOnline && localGrading === 'running')) && (
                <Loader 
                  title={isOnline && gradingStatus === 'compiling' ? "Compiling Code" : "Executing Test Cases"}
                  subtitle="Synchronizing thread channels..."
                />
              )}

              {isOnline && gradingStatus === 'finished' && (
                <div className="w-full space-y-4 animate-fadeIn">
                  <div className={`flex items-center gap-2 font-semibold text-sm ${gradingResult === 'Accepted' ? 'text-[#10B981]' : 'text-rose-500'}`}>
                    <CheckCircle2 size={16} />
                    {gradingResult}
                  </div>
                  {submissionDetails && (
                    <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2 text-[#A1A1AA]">
                      <p className="text-white font-bold">Runtime: <span className="text-[#06B6D4]">{submissionDetails.time_cost} ms</span></p>
                      <p className="text-white font-bold">Memory: <span className="text-[#06B6D4]">{Math.round(submissionDetails.memory_cost / 1024 / 102.4) / 10} MB</span></p>
                      {submissionDetails.statistic_info?.err_info && (
                        <pre className="bg-zinc-950 p-2 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] overflow-auto max-w-full">
                          {submissionDetails.statistic_info.err_info}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}

              {!isOnline && localGrading === 'success' && (
                <div className="w-full space-y-4 animate-fadeIn">
                  <div className="flex items-center gap-2 text-[#10B981] font-semibold text-sm">
                    <CheckCircle2 size={16} />
                    Accepted
                  </div>
                  <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2">
                    <p className="text-white font-bold">Runtime: <span className="text-[#06B6D4]">8 ms</span></p>
                    <p className="text-white font-bold">Memory: <span className="text-[#06B6D4]">14.2 MB</span></p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeConsoleTab === 'testcase' && (
            <div className="space-y-4 animate-fadeIn">
              {currentProblem.samples?.map((sample, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2">
                  <span className="font-semibold text-white font-sans">Sample Case {idx + 1}</span>
                  <div className="space-y-2 pt-1">
                    <div>
                      <span className="text-[10px] text-[#52525B] uppercase block">Input</span>
                      <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all mt-1 text-white">{sample.input}</pre>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#52525B] uppercase block">Expected</span>
                      <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all mt-1 text-[#10B981]">{sample.output}</pre>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeConsoleTab === 'nexus-ai' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA] block font-mono">✦ Nexus AI</span>
              <p>Hello! I am Nexus AI. Let me know if you would like me to analyze your runtime parameters, explain algorithmic options, or suggest optimization patterns.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
