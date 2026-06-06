import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play, Send, RotateCcw, FileText, CheckCircle2, TerminalSquare,
  Info, ListTodo, BookOpen, MessageSquare, Home, Clock, Cpu,
  Bug, ServerCrash, XCircle, AlertCircle, Shield, ChevronDown, ChevronRight,
  ArrowLeft, Radio, Zap, HelpCircle, SendHorizontal, RefreshCw,
  BarChart3, Code2
} from 'lucide-react';
import useWorkspaceStore from '../store/useWorkspaceStore';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import CodeEditor from '../components/ui/CodeEditor';
import api from '../utils/api';
import { getStatusConfig } from '../utils/statusConfig';

/* ── CONTEST HUD HEADER ──────────────────────────────────────────────────── */
function ContestHUD({ contestInfo, contestId, problems, activeProblem, timeLeft, proctoringState, onProblemSwitch, onBackToLobby }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const ddRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ddRef.current && !ddRef.current.contains(e.target)) setShowDropdown(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fmt = (s) => {
    if (s <= 0) return '00:00:00';
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
  };

  const shieldColor = proctoringState.violations === 0 ? 'text-emerald-400' : proctoringState.violations <= 2 ? 'text-amber-400' : 'text-rose-400';
  const shieldBg = proctoringState.violations === 0 ? 'bg-emerald-500/10 border-emerald-500/20' : proctoringState.violations <= 2 ? 'bg-amber-500/10 border-amber-500/20' : 'bg-rose-500/10 border-rose-500/20';

  return (
    <div className="h-12 bg-[#09090B] border-b border-[#1F1F23] flex items-center justify-between px-4 flex-shrink-0 z-40">
      <div className="flex items-center gap-3">
        <button onClick={onBackToLobby} className="p-1.5 rounded-lg hover:bg-[#1F1F23] text-[#A1A1AA] hover:text-white transition-colors" title="Back to Contest Lobby">
          <ArrowLeft size={16} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-white truncate max-w-[200px]">{contestInfo?.title || 'Contest'}</span>
        </div>
      </div>

      <div className="relative" ref={ddRef}>
        <button onClick={() => setShowDropdown(!showDropdown)} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1F1F23]/80 border border-[#3A3A40]/60 hover:border-[#6366F1]/40 transition-all text-sm">
          <Code2 size={13} className="text-[#6366F1]" />
          <span className="text-white font-semibold text-xs">{activeProblem?._id || 'Problem'}</span>
          <span className="text-[#A1A1AA] text-xs truncate max-w-[180px]">{activeProblem?.title || ''}</span>
          <ChevronDown size={13} className="text-[#A1A1AA]" />
        </button>
        {showDropdown && (
          <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 w-72 bg-[#0F0F11] border border-[#1F1F23] rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50">
            {problems.map((prob, idx) => (
              <button key={prob._id || idx} onClick={() => { onProblemSwitch(prob); setShowDropdown(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[#1F1F23] transition-colors ${activeProblem?._id === prob._id ? 'bg-[#6366F1]/10 border-l-2 border-l-[#6366F1]' : ''}`}>
                <span className="text-xs font-mono font-bold text-[#6366F1] w-8">{prob._id}</span>
                <span className="text-xs text-white truncate flex-1">{prob.title}</span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${prob.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400' : prob.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'}`}>{prob.difficulty || 'Medium'}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border font-mono text-xs font-bold ${timeLeft > 300 ? 'bg-[#1F1F23] border-[#3A3A40] text-white' : timeLeft > 60 ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse'}`}>
          <Clock size={12} />{fmt(timeLeft)}
        </div>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${shieldBg}`} title={`Focus violations: ${proctoringState.violations}`}>
          <Shield size={13} className={shieldColor} />
          <span className={`text-[10px] font-bold ${shieldColor}`}>{proctoringState.violations === 0 ? 'CLEAN' : `${proctoringState.violations} WARN`}</span>
        </div>
      </div>
    </div>
  );
}

/* ── CLARIFICATION PANEL ─────────────────────────────────────────────────── */
function ClarificationPanel({ contestId, announcements }) {
  const [ticketText, setTicketText] = useState('');
  const [tickets, setTickets] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const submit = () => {
    if (!ticketText.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      setTickets(prev => [{ id: Date.now(), text: ticketText.trim(), status: 'pending', timestamp: new Date().toLocaleTimeString(), reply: null }, ...prev]);
      setTicketText('');
      setSubmitting(false);
    }, 500);
  };

  return (
    <div className="h-full flex flex-col">
      {announcements.length > 0 && (
        <div className="border-b border-[#1F1F23] p-3 space-y-2 max-h-[120px] overflow-y-auto">
          <span className="text-[9px] uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1"><Radio size={9} className="animate-pulse" /> Broadcast</span>
          {announcements.map((ann, i) => (
            <div key={i} className="p-2 rounded-lg bg-amber-500/5 border border-amber-500/10 text-[11px] text-amber-300/80">
              <div className="font-semibold text-amber-300">{ann.title || 'Announcement'}</div>
              <div className="text-[10px] mt-0.5">{ann.content || ann.description || ''}</div>
            </div>
          ))}
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {tickets.length === 0 && announcements.length === 0 && (
          <div className="text-center py-8 text-[#52525B] text-xs">
            <HelpCircle size={20} className="mx-auto mb-2 opacity-50" />
            <p>No clarifications yet.</p>
            <p className="text-[10px] mt-1">Submit a question to contest authors below.</p>
          </div>
        )}
        {tickets.map((t) => (
          <div key={t.id} className="p-3 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${t.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>{t.status}</span>
              <span className="text-[9px] text-[#52525B]">{t.timestamp}</span>
            </div>
            <p className="text-[11px] text-[#A1A1AA]">{t.text}</p>
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-[#1F1F23] flex items-center gap-2">
        <input value={ticketText} onChange={(e) => setTicketText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="Ask a clarification..." className="flex-1 bg-[#0F0F11] border border-[#1F1F23] rounded-lg px-3 py-2 text-xs text-white placeholder:text-[#52525B] focus:border-[#6366F1]/40 outline-none transition-colors" />
        <button onClick={submit} disabled={submitting || !ticketText.trim()} className="p-2 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#6366F1] hover:bg-[#6366F1]/20 disabled:opacity-40 transition-all">
          <SendHorizontal size={14} />
        </button>
      </div>
    </div>
  );
}

/* ══ MAIN DSA CONTEST WORKSPACE ══════════════════════════════════════════ */
export default function ContestBrowserDSAWorkspace({ problemId: propProblemId }) {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(() => Math.floor(window.innerWidth * 0.25));
  const [centerWidth, setCenterWidth] = useState(() => Math.floor(window.innerWidth * 0.50));

  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('console');

  // Store
  const loadProblem = useWorkspaceStore((s) => s.loadProblem);
  const activeProblem = useWorkspaceStore((s) => s.activeProblem);
  const storeLoading = useWorkspaceStore((s) => s.loading);
  const sourceCode = useWorkspaceStore((s) => s.sourceCode);
  const setSourceCode = useWorkspaceStore((s) => s.setSourceCode);
  const selectedLanguage = useWorkspaceStore((s) => s.selectedLanguage);
  const setLanguage = useWorkspaceStore((s) => s.setLanguage);
  const resetCode = useWorkspaceStore((s) => s.resetCode);
  const submitSolution = useWorkspaceStore((s) => s.submitSolution);
  const gradingStatus = useWorkspaceStore((s) => s.gradingStatus);
  const gradingResult = useWorkspaceStore((s) => s.gradingResult);
  const submissionDetails = useWorkspaceStore((s) => s.submissionDetails);
  
  // Custom Input Store Hooks
  const customInput = useWorkspaceStore((s) => s.customInput);
  const setCustomInput = useWorkspaceStore((s) => s.setCustomInput);
  const runCodeWithCustomInput = useWorkspaceStore((s) => s.runCodeWithCustomInput);

  const [useCustomInput, setUseCustomInput] = useState(false);

  const [problemId, setProblemId] = useState(propProblemId || null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Contest
  const [contestId, setContestId] = useState(null);
  const [contestInfo, setContestInfo] = useState(null);
  const [contestProblems, setContestProblems] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);

  // Proctoring
  const [proctoringState, setProctoringState] = useState({ violations: 0, lastViolation: null, isFocused: true });

  // Auto-save
  const [lastSaved, setLastSaved] = useState(null);
  const saveTimerRef = useRef(null);

  // ── INIT ──
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const cid = urlParams.get('contestId');
    setContestId(cid);
    if (cid) {
      api.getContest(cid).then(res => setContestInfo(res)).catch(console.error);
      api.getContestProblemList(cid).then(res => setContestProblems(res || [])).catch(console.error);
      api.getContestAnnouncementList(cid).then(res => setAnnouncements(res || [])).catch(console.error);
    }
  }, []);

  // Timer
  useEffect(() => {
    if (!contestInfo) return;
    const endTime = new Date(contestInfo.end_time).getTime();
    const tick = () => setTimeLeft(Math.max(0, Math.floor((endTime - Date.now()) / 1000)));
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [contestInfo]);

  // Proctoring
  useEffect(() => {
    const onBlur = () => setProctoringState(p => ({ ...p, violations: p.violations + 1, lastViolation: new Date().toLocaleTimeString(), isFocused: false }));
    const onFocus = () => setProctoringState(p => ({ ...p, isFocused: true }));
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => { window.removeEventListener('blur', onBlur); window.removeEventListener('focus', onFocus); };
  }, []);

  useEffect(() => { if (propProblemId) setProblemId(propProblemId); }, [propProblemId]);

  // Auto-save indicator
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => setLastSaved(new Date().toLocaleTimeString()), 2000);
  }, [sourceCode]);

  // Submissions
  const fetchSubmissions = useCallback(async () => {
    if (!activeProblem) return;
    setLoadingSubmissions(true);
    try {
      let data;
      if (contestId) {
        data = await api.getContestSubmissionList(0, 10, contestId, { problem_id: activeProblem._id, myself: '1' });
      } else {
        data = await api.getSubmissionList(0, 10, { problem_id: activeProblem._id, myself: '1' });
      }
      setSubmissions(data.results || []);
    } catch (e) { console.error(e); }
    finally { setLoadingSubmissions(false); }
  }, [activeProblem, contestId]);

  useEffect(() => { if (activeLeftTab === 'submissions' && activeProblem) fetchSubmissions(); }, [activeLeftTab, activeProblem, fetchSubmissions]);
  useEffect(() => { if (gradingStatus === 'finished') fetchSubmissions(); }, [gradingStatus, fetchSubmissions]);

  // Navigation
  const handleBackToLobby = () => { contestId ? window.history.pushState(null, '', `/contest/${contestId}/lobby`) : window.history.pushState(null, '', '/problem'); };
  const handleProblemSwitch = (prob) => { window.history.pushState(null, '', `/problem/${prob._id}?contestId=${contestId}`); };

  const handleRun = async () => {
    setActiveRightTab('console');
    try {
      if (useCustomInput) {
        await runCodeWithCustomInput();
      } else {
        const fallbackInput = activeProblem?.samples?.[0]?.input || '';
        setCustomInput(fallbackInput);
        await runCodeWithCustomInput();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async () => {
    setActiveRightTab('console');
    try {
      await submitSolution();
    } catch (e) {
      console.error(e);
    }
  };

  const handleReset = () => resetCode();

  const isOnline = !!activeProblem;

  // Language options
  const LANGUAGES = [
    { id: 'C++', label: 'C++' },
    { id: 'C', label: 'C' },
    { id: 'Java', label: 'Java' },
    { id: 'Python3', label: 'Python 3' },
    { id: 'JavaScript', label: 'JavaScript' }
  ];

  const monacoLangMap = { 'C++': 'cpp', 'C': 'c', 'Java': 'java', 'Python3': 'python', 'JavaScript': 'javascript' };

  // Resizers
  const handleLeftResize = (e) => {
    e.preventDefault();
    const move = (ev) => { if (!containerRef.current) return; setLeftWidth(Math.max(240, Math.min(ev.clientX - containerRef.current.getBoundingClientRect().left, 500))); };
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
  };
  const handleCenterResize = (e) => {
    e.preventDefault();
    const startX = e.clientX, startW = centerWidth;
    const move = (ev) => { setCenterWidth(Math.max(300, Math.min(startW + (ev.clientX - startX), 800))); };
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
  };

  const leftTabs = [
    { id: 'description', icon: FileText, label: 'Description' },
    { id: 'submissions', icon: ListTodo, label: 'History' }
  ];
  const rightTabs = [
    { id: 'console', icon: TerminalSquare, label: 'Console' },
    { id: 'clarifications', icon: HelpCircle, label: 'Clarifications' }
  ];

  return (
    <div ref={containerRef} className="flex flex-col h-full w-full bg-[#030303] text-[#F4F4F5] font-sans overflow-hidden">
      {/* HUD */}
      <ContestHUD contestInfo={contestInfo} contestId={contestId} problems={contestProblems} activeProblem={activeProblem} timeLeft={timeLeft} proctoringState={proctoringState} onProblemSwitch={handleProblemSwitch} onBackToLobby={handleBackToLobby} />

      {/* 3-PANEL */}
      <div className="flex-1 flex overflow-hidden">

        {/* ═══ LEFT PANEL ═══ */}
        <div style={{ width: `${leftWidth}px` }} className="h-full flex flex-col bg-[#0F0F11] border-r border-[#1F1F23] flex-shrink-0 min-w-[240px]">
          <div className="h-10 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center px-2 gap-0.5 flex-shrink-0 overflow-x-auto">
            {leftTabs.map((t) => (
              <button key={t.id} onClick={() => setActiveLeftTab(t.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${activeLeftTab === t.id ? 'border-[#6366F1] text-white' : 'border-transparent text-[#52525B] hover:text-[#A1A1AA]'}`}>
                <t.icon size={11} />{t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeLeftTab === 'description' && (
              <div className="space-y-5 animate-fadeIn text-left">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/20 font-mono">{activeProblem?._id || 'DSA'}</span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${activeProblem?.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : activeProblem?.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>{activeProblem?.difficulty || 'Medium'}</span>
                </div>
                <h1 className="text-xl font-bold tracking-tight">{activeProblem?.title || 'DSA Challenge'}</h1>
                
                {/* Description */}
                <div className="text-xs text-[#A1A1AA] leading-relaxed space-y-3 panel-word-wrap">
                  {isOnline ? <div dangerouslySetInnerHTML={{ __html: activeProblem.description }} /> : <p className="text-[#52525B]">Loading...</p>}
                </div>

                {/* Input Format */}
                {activeProblem?.input_description && (
                  <div className="space-y-2">
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider">Input Format</h3>
                    <div className="text-xs text-[#A1A1AA] leading-relaxed panel-word-wrap" dangerouslySetInnerHTML={{ __html: activeProblem.input_description }} />
                  </div>
                )}

                {/* Output Format */}
                {activeProblem?.output_description && (
                  <div className="space-y-2">
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider">Output Format</h3>
                    <div className="text-xs text-[#A1A1AA] leading-relaxed panel-word-wrap" dangerouslySetInnerHTML={{ __html: activeProblem.output_description }} />
                  </div>
                )}

                {/* Constraints */}
                {activeProblem?.constraints && (
                  <div className="space-y-2">
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider">Constraints</h3>
                    <div className="text-xs text-[#A1A1AA] leading-relaxed panel-word-wrap font-mono bg-[#070708] p-3 rounded-lg border border-[#1F1F23]" dangerouslySetInnerHTML={{ __html: activeProblem.constraints }} />
                  </div>
                )}

                {/* Examples / Samples */}
                {activeProblem?.samples && activeProblem.samples.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider">Examples</h3>
                    {activeProblem.samples.map((sample, idx) => (
                      <div key={idx} className="space-y-2">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#A1A1AA]">Example {idx + 1}:</span>
                        <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] font-mono text-xs space-y-2 text-[#A1A1AA] whitespace-pre-wrap break-all">
                          <p><span className="text-[#6366F1] font-semibold">Input:</span><br /><span className="text-white">{sample.input}</span></p>
                          <p><span className="text-[#10B981] font-semibold">Output:</span><br /><span className="text-white">{sample.output}</span></p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Hint */}
                {activeProblem?.hint && (
                  <div className="space-y-2">
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider">Hint</h3>
                    <div className="text-xs text-[#A1A1AA] leading-relaxed panel-word-wrap" dangerouslySetInnerHTML={{ __html: activeProblem.hint }} />
                  </div>
                )}

                {/* Limit stats */}
                {activeProblem && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-lg border border-[#1F1F23] bg-[#070708]">
                      <span className="text-[9px] text-[#52525B] uppercase font-bold block">Time Limit</span>
                      <span className="text-white font-bold text-sm">{activeProblem.time_limit || 1000} ms</span>
                    </div>
                    <div className="p-3 rounded-lg border border-[#1F1F23] bg-[#070708]">
                      <span className="text-[9px] text-[#52525B] uppercase font-bold block">Memory Limit</span>
                      <span className="text-white font-bold text-sm">{activeProblem.memory_limit || 256} MB</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeLeftTab === 'submissions' && (
              <div className="space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA]">Submission History</span>
                  <button onClick={fetchSubmissions} className="text-[#6366F1] hover:text-[#818CF8] transition-colors"><RefreshCw size={12} className={loadingSubmissions ? 'animate-spin' : ''} /></button>
                </div>
                {loadingSubmissions ? <div className="py-8 text-center text-[#52525B] text-xs">Loading...</div>
                : submissions.length === 0 ? <p className="text-[#52525B] text-xs text-center py-4">No submissions yet.</p>
                : <div className="space-y-2">{submissions.map((sub) => {
                    const cfg = getStatusConfig(sub.result); const Icon = cfg.icon;
                    return (
                      <div key={sub.id} className="p-3 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-full border flex items-center gap-1 ${cfg.colorClass}`}><Icon size={9} />{cfg.label}</span>
                          <span className="text-[9px] text-[#52525B]">{new Date(sub.create_time).toLocaleTimeString()}</span>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] text-[#A1A1AA]">
                          <span>Runtime: <b className="text-white">{sub.statistic_info?.time_cost ?? 'N/A'} ms</b></span>
                          <span>Memory: <b className="text-white">{sub.statistic_info?.memory_cost !== undefined ? `${Math.round(sub.statistic_info.memory_cost / 1024 / 102.4) / 10} MB` : 'N/A'}</b></span>
                        </div>
                      </div>
                    );
                  })}</div>}
              </div>
            )}
          </div>
        </div>

        {/* LEFT DIVIDER */}
        <div onMouseDown={handleLeftResize} className="w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors z-20">
          <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
        </div>

        {/* ═══ CENTER: CODE EDITOR ═══ */}
        <div style={{ width: `${centerWidth}px` }} className="h-full flex flex-col bg-[#070708] overflow-hidden flex-shrink-0 min-w-[300px]">
          <div className="h-10 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-4 flex-shrink-0">
            <div className="flex items-center gap-3">
              <select value={selectedLanguage} onChange={(e) => setLanguage(e.target.value)}
                className="bg-[#1F1F23] border border-[#3A3A40] text-white text-[10px] font-bold px-2 py-1 rounded-lg outline-none cursor-pointer">
                {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
              {lastSaved && <span className="text-[9px] text-[#52525B] flex items-center gap-1"><CheckCircle2 size={8} className="text-emerald-500" />Saved {lastSaved}</span>}
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={handleReset} variant="secondary" size="sm" icon={RotateCcw} title="Reset" />
              <Button onClick={handleRun} disabled={gradingStatus === 'compiling' || gradingStatus === 'running'} variant="secondary" size="sm" icon={Play}>Run</Button>
              <Button onClick={handleSubmit} disabled={gradingStatus === 'compiling' || gradingStatus === 'running'} variant="primary" size="sm" icon={Send}>Submit</Button>
            </div>
          </div>
          <div className="flex-1 flex bg-[#0E0E10] font-mono text-sm overflow-hidden">
            <CodeEditor value={sourceCode} onChange={(v) => setSourceCode(v)} language={monacoLangMap[selectedLanguage] || 'cpp'} disabled={gradingStatus === 'compiling' || gradingStatus === 'running'} />
          </div>
        </div>

        {/* CENTER DIVIDER */}
        <div onMouseDown={handleCenterResize} className="w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors z-20">
          <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
        </div>

        {/* ═══ RIGHT PANEL: Console & Clarifications ═══ */}
        <div className="flex-1 h-full flex flex-col bg-[#0B0B0C] overflow-hidden min-w-[240px]">
          <div className="h-10 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center px-2 gap-0.5 flex-shrink-0">
            {rightTabs.map((t) => (
              <button key={t.id} onClick={() => setActiveRightTab(t.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${activeRightTab === t.id ? 'border-[#6366F1] text-white' : 'border-transparent text-[#52525B] hover:text-[#A1A1AA]'}`}>
                <t.icon size={11} className={t.id === 'clarifications' ? 'text-amber-400' : ''} />{t.label}
                {t.id === 'clarifications' && announcements.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse ml-1" />}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-hidden">
            {activeRightTab === 'console' && (
              <div className="h-full flex flex-col justify-between overflow-hidden text-xs">
                {/* Outputs View */}
                <div className="flex-1 overflow-y-auto p-4 font-mono text-[#A1A1AA] flex flex-col justify-center min-h-0">
                  {gradingStatus === 'idle' && (
                    <div className="text-center space-y-2 py-8">
                      <TerminalSquare size={24} className="mx-auto text-[#52525B]" />
                      <p className="text-[#52525B]">Run your code to see output.</p>
                    </div>
                  )}
                  {(gradingStatus === 'compiling' || gradingStatus === 'running') && (
                    <div className="py-8">
                      <Loader title="Compiling & Executing" subtitle="Evaluating code..." />
                    </div>
                  )}
                  {gradingStatus === 'finished' && (
                    <div className="w-full space-y-4 animate-fadeIn">
                      <div className={`flex items-center gap-2 font-semibold text-sm ${gradingResult === 'Accepted' ? 'text-[#10B981]' : gradingResult === 'Compile Error' ? 'text-amber-500' : gradingResult === 'Wrong Answer' ? 'text-rose-500' : 'text-red-500'}`}>
                        {(() => { let I = CheckCircle2; if (gradingResult === 'Wrong Answer' || gradingResult === 'Failed') I = XCircle; else if (gradingResult === 'Compile Error') I = AlertCircle; else if (gradingResult?.includes('Time')) I = Clock; else if (gradingResult === 'Runtime Error') I = Bug; return <I size={16} />; })()}
                        {gradingResult}
                      </div>
                      
                      {submissionDetails && (
                        <div className="space-y-3">
                          <div className="p-3 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-1.5 text-[#A1A1AA]">
                            <p className="text-white text-[11px] font-bold">Runtime: <span className="text-[#06B6D4]">{submissionDetails.statistic_info?.time_cost !== undefined ? `${submissionDetails.statistic_info.time_cost} ms` : 'N/A'}</span></p>
                            <p className="text-white text-[11px] font-bold">Memory: <span className="text-[#06B6D4]">{submissionDetails.statistic_info?.memory_cost !== undefined ? `${Math.round(submissionDetails.statistic_info.memory_cost / 1024 / 102.4) / 10} MB` : 'N/A'}</span></p>
                            {submissionDetails.statistic_info?.err_info && (
                              <pre className="bg-zinc-950 p-2 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] whitespace-pre-wrap break-all mt-2 font-mono">
                                {submissionDetails.statistic_info.err_info}
                              </pre>
                            )}
                          </div>
                          
                          {/* If a custom run succeeded, print user output */}
                          {submissionDetails.statistic_info?.user_output !== undefined && (
                            <div className="space-y-1 text-[11px]">
                              <span className="text-white font-bold uppercase tracking-wider text-[9px]">Your Output</span>
                              <pre className="bg-[#070708] border border-[#1F1F23] p-3 rounded-lg text-white font-mono whitespace-pre-wrap break-all max-h-[160px] overflow-y-auto">
                                {submissionDetails.statistic_info.user_output || <span className="text-[#52525B] italic">No standard output</span>}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Custom Input Drawer */}
                <div className="border-t border-[#1F1F23] bg-[#070708] p-3 flex flex-col gap-2 flex-shrink-0">
                  <label className="flex items-center gap-2 text-[10px] uppercase font-bold text-[#A1A1AA] cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={useCustomInput} 
                      onChange={(e) => setUseCustomInput(e.target.checked)}
                      className="accent-[#6366F1]"
                    />
                    Test with custom input
                  </label>
                  {useCustomInput && (
                    <textarea
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Type custom test input here..."
                      className="w-full h-20 bg-[#0F0F11] border border-[#1F1F23] rounded-lg p-2.5 font-mono text-[11px] text-white placeholder:text-[#52525B] focus:border-[#6366F1]/40 outline-none transition-colors resize-none"
                    />
                  )}
                </div>
              </div>
            )}
            {activeRightTab === 'clarifications' && <ClarificationPanel contestId={contestId} announcements={announcements} />}
          </div>
        </div>
      </div>
    </div>
  );
}
