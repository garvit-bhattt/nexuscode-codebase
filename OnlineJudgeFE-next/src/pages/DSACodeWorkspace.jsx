import React, { useState, useRef, useEffect } from 'react';
import { Play, Send, RotateCcw, FileText, Info, ListTodo, CheckCircle2, TerminalSquare, AlertCircle, BookOpen, MessageSquare, ShieldAlert, Sparkles, SendHorizontal, Home, Clock, Cpu, Bug, ServerCrash, XCircle } from 'lucide-react';
import useWorkspaceStore from '../store/useWorkspaceStore';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import CodeEditor from '../components/ui/CodeEditor';
import Input from '../components/ui/Input';
import api from '../utils/api';

const getStatusConfig = (result) => {
  switch (result) {
    case 0:
      return {
        label: 'Accepted',
        colorClass: 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20',
        textColor: 'text-[#10B981]',
        icon: CheckCircle2
      };
    case -1:
      return {
        label: 'Wrong Answer',
        colorClass: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        textColor: 'text-rose-500',
        icon: XCircle
      };
    case -2:
      return {
        label: 'Compile Error',
        colorClass: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        textColor: 'text-amber-500',
        icon: AlertCircle
      };
    case 1:
    case 2:
      return {
        label: 'Time Limit Exceeded',
        colorClass: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
        textColor: 'text-orange-500',
        icon: Clock
      };
    case 3:
      return {
        label: 'Memory Limit Exceeded',
        colorClass: 'bg-orange-400/10 text-orange-400 border-orange-400/20',
        textColor: 'text-orange-400',
        icon: Cpu
      };
    case 4:
      return {
        label: 'Runtime Error',
        colorClass: 'bg-red-500/10 text-red-500 border-red-500/20',
        textColor: 'text-red-500',
        icon: Bug
      };
    case 5:
      return {
        label: 'System Error',
        colorClass: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
        textColor: 'text-zinc-400',
        icon: ServerCrash
      };
    case 6:
      return {
        label: 'Pending',
        colorClass: 'bg-zinc-800/10 text-zinc-500 border-zinc-800/20',
        textColor: 'text-zinc-500',
        icon: Info
      };
    case 7:
      return {
        label: 'Judging',
        colorClass: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        textColor: 'text-blue-500',
        icon: Sparkles
      };
    case 8:
      return {
        label: 'Partially Accepted',
        colorClass: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        textColor: 'text-emerald-500',
        icon: CheckCircle2
      };
    default:
      return {
        label: 'Failed',
        colorClass: 'bg-red-500/10 text-red-400 border-red-500/20',
        textColor: 'text-red-400',
        icon: XCircle
      };
  }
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
  const resetCode = useWorkspaceStore((state) => state.resetCode);
  const submitSolution = useWorkspaceStore((state) => state.submitSolution);
  const gradingStatus = useWorkspaceStore((state) => state.gradingStatus);
  const gradingResult = useWorkspaceStore((state) => state.gradingResult);
  const submissionDetails = useWorkspaceStore((state) => state.submissionDetails);
  const storeError = useWorkspaceStore((state) => state.error);

  const [problemId, setProblemId] = useState(propProblemId || null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const fetchSubmissionsHistory = async () => {
    if (!activeProblem) return;
    setLoadingSubmissions(true);
    try {
      const data = await api.getSubmissionList(0, 10, {
        problem_id: activeProblem._id,
        myself: '1'
      });
      setSubmissions(data.results || []);
    } catch (err) {
      console.error("Failed to fetch submissions history:", err);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  useEffect(() => {
    if (activePanel === 'submissions' && activeProblem) {
      fetchSubmissionsHistory();
    }
  }, [activePanel, activeProblem]);

  useEffect(() => {
    if (gradingStatus === 'finished') {
      fetchSubmissionsHistory();
    }
  }, [gradingStatus]);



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

  const handleCodeChange = (code) => setSourceCode(code);
  const handleLangChange = (lang) => setLanguage(lang);

  const handleRunSubmit = async () => {
    setActiveConsoleTab('console');
    try {
      await submitSolution();
    } catch (err) {
      alert(`Evaluation Request Failed: ${err.message}`);
    }
  };

  const handleReset = () => {
    resetCode();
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

  // Show loading state while problem is being fetched
  if (!activeProblem && storeLoading) {
    return (
      <div ref={containerRef} className="flex h-full w-full bg-[#030303] text-[#F4F4F5] font-sans items-center justify-center">
        <Loader title="Loading Problem" subtitle="Fetching problem data..." />
      </div>
    );
  }

  // Show error state if no problem is loaded and not loading
  if (!activeProblem && !storeLoading) {
    return (
      <div ref={containerRef} className="flex h-full w-full bg-[#030303] text-[#F4F4F5] font-sans items-center justify-center">
        <div className="text-center space-y-3">
          <AlertCircle size={32} className="mx-auto text-rose-500" />
          <p className="text-sm text-[#A1A1AA]">Problem not found. Please select a problem from the lobby.</p>
          <button
            onClick={() => window.history.pushState(null, '', '/problem')}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#6366F1] text-white hover:bg-[#4F46E5] transition-colors"
          >
            Go to Lobby
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex h-full w-full bg-[#030303] text-[#F4F4F5] font-sans overflow-hidden">
      <style>{`
        .panel-word-wrap pre, 
        .panel-word-wrap code,
        .panel-word-wrap p,
        .panel-word-wrap div,
        .panel-word-wrap span {
          white-space: pre-wrap !important;
          word-break: break-word !important;
        }
      `}</style>
      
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
        <div className="flex flex-col items-center w-full">
          <button
            onClick={() => window.history.pushState(null, '', '/problem')}
            className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white"
            title="Return to Problems Lobby"
          >
            <Home size={18} />
          </button>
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
            {activeProblem.difficulty}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 panel-word-wrap">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn">
              <h1 className="text-2xl font-bold tracking-tight">{activeProblem.title}</h1>
              
              <div 
                className="space-y-4 text-sm text-[#A1A1AA] leading-relaxed break-words whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: activeProblem.description }}
              />

              {activeProblem.samples && activeProblem.samples.map((sample, idx) => (
                <div key={idx} className="space-y-3">
                  <h3 className="font-bold text-white text-xs uppercase tracking-wider">Example {idx + 1}:</h3>
                  <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] font-mono text-xs space-y-2 text-[#A1A1AA] whitespace-pre-wrap break-all">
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
                  <span className="text-[#F59E0B] font-extrabold text-lg">{activeProblem.difficulty}</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                  <span className="text-white font-extrabold text-lg">{activeProblem.time_limit}ms</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1 col-span-2">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Memory Limit</span>
                  <span className="text-white font-extrabold text-lg">{activeProblem.memory_limit}MB</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {activeProblem.tags?.map((tag, idx) => (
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

          {activePanel === 'editorial' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">Algorithm Explanation</h2>
              <p>Editorial content is not yet available for this problem.</p>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">Forum Comments</h2>
              <p>No discussion threads have been created for this challenge yet. Be the first to start a thread!</p>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white font-sans">History</h2>
              {loadingSubmissions ? (
                <div className="py-8 text-center text-zinc-500">Loading history...</div>
              ) : submissions.length === 0 ? (
                <p className="text-zinc-650 font-mono">No submissions found in this session.</p>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-180px)] pr-1">
                  {submissions.map((sub) => (
                    <div key={sub.id} className="p-4 rounded-xl bg-[#0B0B0D] border border-zinc-800/80 hover:border-zinc-700 transition-all space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {(() => {
                            const config = getStatusConfig(sub.result);
                            const StatusIcon = config.icon;
                            return (
                              <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border flex items-center gap-1.5 ${config.colorClass}`}>
                                <StatusIcon size={10} />
                                {config.label}
                              </span>
                            );
                          })()}
                          <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 uppercase">
                            {sub.language}
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-500">
                          {new Date(sub.create_time).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 font-sans">
                        <div>
                          <span className="text-zinc-650">Runtime:</span>{' '}
                          <span className="font-semibold text-zinc-300">
                            {sub.statistic_info?.time_cost !== undefined ? `${sub.statistic_info.time_cost} ms` : 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-650">Memory:</span>{' '}
                          <span className="font-semibold text-zinc-300">
                            {sub.statistic_info?.memory_cost !== undefined 
                              ? `${Math.round(sub.statistic_info.memory_cost / 1024 / 102.4) / 10} MB` 
                              : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
              value={selectedLanguage}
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
              disabled={gradingStatus === 'compiling' || gradingStatus === 'running'}
              variant="secondary"
              size="sm"
              icon={Play}
            >
              Run
            </Button>
            <Button
              onClick={handleRunSubmit}
              disabled={gradingStatus === 'compiling' || gradingStatus === 'running'}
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
            value={sourceCode}
            onChange={handleCodeChange}
            language={selectedLanguage}
            disabled={gradingStatus === 'compiling' || gradingStatus === 'running'}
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

        <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed panel-word-wrap">
          {activeConsoleTab === 'console' && (
            <div className="h-full flex flex-col justify-center items-center">
              {gradingStatus === 'idle' && (
                <div className="text-center space-y-2">
                  <TerminalSquare size={24} className="mx-auto text-[#52525B]" />
                  <p className="text-[#52525B]">Run code to trigger execution logs.</p>
                </div>
              )}

              {(gradingStatus === 'compiling' || gradingStatus === 'running') && (
                <Loader 
                  title={gradingStatus === 'compiling' ? "Compiling Code" : "Executing Test Cases"}
                  subtitle="Synchronizing thread channels..."
                />
              )}

              {gradingStatus === 'finished' && (
                <div className="w-full space-y-4 animate-fadeIn">
                  <div className={`flex items-center gap-2 font-semibold text-sm ${
                    gradingResult === 'Accepted' || gradingResult === 'Partially Accepted'
                      ? 'text-[#10B981]' 
                      : gradingResult === 'Compile Error'
                      ? 'text-amber-500'
                      : gradingResult === 'Time Limit Exceeded' || gradingResult === 'Memory Limit Exceeded'
                      ? 'text-orange-500'
                      : gradingResult === 'Wrong Answer'
                      ? 'text-rose-500'
                      : 'text-red-500'
                  }`}>
                    {(() => {
                      let IconComponent = CheckCircle2;
                      if (gradingResult === 'Wrong Answer' || gradingResult === 'Failed') IconComponent = XCircle;
                      else if (gradingResult === 'Compile Error') IconComponent = AlertCircle;
                      else if (gradingResult === 'Time Limit Exceeded') IconComponent = Clock;
                      else if (gradingResult === 'Memory Limit Exceeded') IconComponent = Cpu;
                      else if (gradingResult === 'Runtime Error') IconComponent = Bug;
                      else if (gradingResult === 'System Error') IconComponent = ServerCrash;
                      return <IconComponent size={16} />;
                    })()}
                    {gradingResult}
                  </div>
                  {submissionDetails && (
                    <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2 text-[#A1A1AA]">
                      <p className="text-white font-bold">Runtime: <span className="text-[#06B6D4]">
                        {submissionDetails.statistic_info?.time_cost !== undefined 
                          ? `${submissionDetails.statistic_info.time_cost} ms` 
                          : 'N/A'}
                      </span></p>
                      <p className="text-white font-bold">Memory: <span className="text-[#06B6D4]">
                        {submissionDetails.statistic_info?.memory_cost !== undefined 
                          ? `${Math.round(submissionDetails.statistic_info.memory_cost / 1024 / 102.4) / 10} MB` 
                          : 'N/A'}
                      </span></p>
                      {submissionDetails.statistic_info?.err_info && (
                        <pre className="bg-zinc-950 p-2 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] whitespace-pre-wrap break-all max-w-full">
                          {submissionDetails.statistic_info.err_info}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeConsoleTab === 'testcase' && (
            <div className="space-y-4 animate-fadeIn">
              {activeProblem.samples?.map((sample, idx) => (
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
