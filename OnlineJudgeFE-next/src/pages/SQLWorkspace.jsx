import React, { useState, useRef, useEffect } from 'react';
import { Play, Send, RotateCcw, Database, FileText, CheckCircle2, TerminalSquare, Info, ListTodo, BookOpen, MessageSquare, ShieldAlert, Sparkles, SendHorizontal, Home, Clock, Cpu, Bug, ServerCrash, XCircle, AlertCircle } from 'lucide-react';
import useWorkspaceStore from '../store/useWorkspaceStore';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import CodeEditor from '../components/ui/CodeEditor';
import Input from '../components/ui/Input';
import api from '../utils/api';
import { getStatusConfig } from '../utils/statusConfig';


const STATIC_FALLBACK_SCHEMA = [
  { name: "machine_id", type: "int" },
  { name: "process_id", type: "int" },
  { name: "activity_type", type: "enum ('start', 'end')" },
  { name: "timestamp", type: "float" }
];

const STATIC_FALLBACK_TESTCASES = [
  {
    id: 1,
    name: 'Case 1',
    input: 'Activity table:\n+------------+------------+---------------+-----------+\n| machine_id | process_id | activity_type | timestamp |\n+------------+------------+---------------+-----------+\n| 0          | 0          | start         | 0.712     |\n| 0          | 0          | end           | 1.520     |\n| 0          | 1          | start         | 3.140     |\n| 0          | 1          | end           | 4.120     |\n+------------+------------+---------------+-----------+',
    expected: '+------------+-----------------+\n| machine_id | processing_time |\n+------------+-----------------+\n| 0          | 0.894           |\n+------------+-----------------+',
    passed: true
  }
];

export default function SQLWorkspace({ problemId: propProblemId }) {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(380);

  const [activePanel, setActivePanel] = useState('description'); // description | info | editorial | discussion | submissions | report
  const [activeConsoleTab, setActiveConsoleTab] = useState('console'); // console | testcase | nexus-ai | notes

  // Store connection hooks
  const loadProblem = useWorkspaceStore((state) => state.loadProblem);
  const activeProblem = useWorkspaceStore((state) => state.activeProblem);
  const storeLoading = useWorkspaceStore((state) => state.loading);
  const sourceCode = useWorkspaceStore((state) => state.sourceCode);
  const setSourceCode = useWorkspaceStore((state) => state.setSourceCode);
  const submitSolution = useWorkspaceStore((state) => state.submitSolution);
  const gradingStatus = useWorkspaceStore((state) => state.gradingStatus);
  const gradingResult = useWorkspaceStore((state) => state.gradingResult);
  const submissionDetails = useWorkspaceStore((state) => state.submissionDetails);
  
  const [problemId, setProblemId] = useState(propProblemId || null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const handleBackToLobby = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const contestId = urlParams.get('contestId');
    if (contestId) {
      window.history.pushState(null, '', `/contest/${contestId}/lobby`);
    } else {
      window.history.pushState(null, '', '/problem');
    }
  };

  const fetchSubmissionsHistory = async () => {
    if (!activeProblem) return;
    setLoadingSubmissions(true);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const contestId = urlParams.get('contestId');
      let data;
      if (contestId) {
        data = await api.getContestSubmissionList(0, 10, contestId, {
          problem_id: activeProblem._id,
          myself: '1'
        });
      } else {
        data = await api.getSubmissionList(0, 10, {
          problem_id: activeProblem._id,
          myself: '1'
        });
      }
      setSubmissions(data.results || []);
    } catch (err) {
      console.error('Failed to fetch submissions history:', err);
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

  // Local state fallbacks for offline demo
  const [localQuery, setLocalQuery] = useState('-- Write your SQL query here\nSELECT machine_id, ROUND(AVG(timestamp), 3) AS processing_time\nFROM Activity\nGROUP BY machine_id;');
  const [localGrading, setLocalGrading] = useState('idle'); // idle | running | success
  const [localResults, setLocalResults] = useState(null);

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

  const isOnline = !!activeProblem;
  const currentQuery = isOnline ? sourceCode : localQuery;
  const handleQueryChange = (val) => {
    if (isOnline) setSourceCode(val);
    else setLocalQuery(val);
  };

  const handleRunQuery = async () => {
    if (isOnline) {
      setActiveConsoleTab('console');
      try {
        await submitSolution();
      } catch (err) {
        alert(`Execution failed: ${err.message}`);
      }
    } else {
      setLocalGrading('running');
      setActiveConsoleTab('console');
      setTimeout(() => {
        setLocalGrading('success');
        setLocalResults([
          { machine_id: 0, processing_time: 0.894 },
          { machine_id: 1, processing_time: 1.000 }
        ]);
      }, 1500);
    }
  };

  const handleReset = () => {
    const resetVal = '-- Write your SQL query here\n';
    if (isOnline) setSourceCode(resetVal);
    else {
      setLocalQuery(resetVal);
      setLocalResults(null);
      setLocalGrading('idle');
    }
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

      {/* ── PANEL 1: DESCRIPTION & TABS CONTENT (Left) ──────────────────────── */}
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
            {activePanel === 'report' && 'Report Question Issue'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20">
            {activeProblem?.difficulty || 'Easy'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn text-left">
              <h1 className="text-2xl font-bold tracking-tight">{activeProblem?.title || "Average Process Time"}</h1>
              
              <div className="space-y-4 text-sm text-[#A1A1AA] leading-relaxed">
                {isOnline ? (
                  <div dangerouslySetInnerHTML={{ __html: activeProblem.description }} />
                ) : (
                  <>
                    <p>Table: <code className="bg-[#1F1F23] text-[#06B6D4] px-1.5 py-0.5 rounded font-mono text-xs">Activity</code></p>
                    <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] font-mono text-xs">
                      <div className="grid grid-cols-2 bg-[#0F0F11] border-b border-[#1F1F23] p-2 font-bold text-white">
                        <div>Column Name</div>
                        <div>Type</div>
                      </div>
                      <div className="divide-y divide-[#1F1F23]">
                        {STATIC_FALLBACK_SCHEMA.map((col, idx) => (
                          <div key={idx} className="grid grid-cols-2 p-2">
                            <div className="text-[#06B6D4]">{col.name}</div>
                            <div>{col.type}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <p>Write a query to resolve the average processing time of each machine, rounded to 3 decimals.</p>
                  </>
                )}
              </div>
            </div>
          )}

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                  <span className="text-[#10B981] font-extrabold text-lg">{activeProblem?.difficulty || 'Easy'}</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                  <span className="text-white font-extrabold text-lg">{activeProblem?.time_limit || 1500}ms</span>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'editorial' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">Editorial Solution</h2>
              <p>Subtract start activity timestamps from end activity timestamps. Wrap this in AVG() and group by machine_id.</p>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">Forum discussions</h2>
              <p>No posts are active on this challenge thread yet.</p>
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
        onMouseDown={handleMouseDown}
        className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors duration-150 z-20"
      >
        <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
      </div>

      {/* ── PANEL 2: RIGHT PANEL (Editor & Tabs split vertically) ──────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#070708] overflow-hidden">
        
        {/* Top: SQL Query Editor (55% height) */}
        <div className="h-[55%] flex flex-col border-b border-[#1F1F23] overflow-hidden flex-shrink-0">
          <div className="h-12 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center justify-between px-6 flex-shrink-0">
            <span className="text-xs font-semibold text-white tracking-wider uppercase">SQL QUERY EDITOR</span>

            <div className="flex items-center gap-2">
              <Button 
                onClick={handleReset}
                variant="secondary"
                size="sm"
                icon={RotateCcw}
                title="Reset Query"
              />
              <Button
                onClick={handleRunQuery}
                disabled={isOnline ? gradingStatus === 'compiling' || gradingStatus === 'running' : localGrading === 'running'}
                variant="secondary"
                size="sm"
                icon={Play}
              >
                Run
              </Button>
              <Button
                onClick={handleRunQuery}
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
              value={currentQuery}
              onChange={handleQueryChange}
              language="sql"
              disabled={isOnline ? gradingStatus === 'compiling' || gradingStatus === 'running' : localGrading === 'running'}
            />
          </div>
        </div>

        {/* Bottom: Tabs Area (Console, Testcase, Nexus AI, Notes) */}
        <div className="flex-1 min-h-0 flex flex-col bg-[#0B0B0C] overflow-hidden">
          <div className="h-11 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center px-4 pt-1 gap-2 flex-shrink-0 overflow-x-auto select-none">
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

          <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed max-w-full">
            {activeConsoleTab === 'console' && (
              <div className="h-full flex flex-col justify-center items-center font-mono">
                {((isOnline && gradingStatus === 'idle') || (!isOnline && localGrading === 'idle')) && (
                  <div className="text-center space-y-2">
                    <TerminalSquare size={24} className="mx-auto text-[#52525B]" />
                    <p className="text-[#52525B]">Run your query to inspect the database response table.</p>
                  </div>
                )}

                {((isOnline && (gradingStatus === 'compiling' || gradingStatus === 'running')) || (!isOnline && localGrading === 'running')) && (
                  <Loader 
                    title="Executing SQL Selection"
                    subtitle="Contacting db instance..."
                  />
                )}

                {isOnline && gradingStatus === 'finished' && (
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

                {!isOnline && localGrading === 'success' && localResults && (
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
                        {localResults.map((row) => (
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
              <div className="space-y-4 animate-fadeIn">
                {STATIC_FALLBACK_TESTCASES.map((tc) => (
                  <div key={tc.id} className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2">
                    <span className="font-semibold text-white font-sans">{tc.name}</span>
                    <div className="space-y-2 pt-1">
                      <div>
                        <span className="text-[10px] text-[#52525B] uppercase block">Input</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all text-white">{tc.input}</pre>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#52525B] uppercase block">Expected</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all text-[#10B981]">{tc.expected}</pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeConsoleTab === 'nexus-ai' && (
              <div className="space-y-4 animate-fadeIn text-xs text-[#A1A1AA]">
                <span className="text-[9px] uppercase font-bold tracking-wider block font-mono">✦ Nexus AI</span>
                <p>Hello! Let me know if you would like me to evaluate your SQL aggregates, optimize indexes, or rewrite subjoins.</p>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
