import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play, Send, RotateCcw, Database, FileText, CheckCircle2, TerminalSquare,
  Info, ListTodo, BookOpen, MessageSquare, ShieldAlert, Home, Clock, Cpu,
  Bug, ServerCrash, XCircle, AlertCircle, Shield, ChevronDown, ChevronRight,
  ArrowLeft, Zap, Table2, Key, Link2,
  Eye, EyeOff, RefreshCw, Lock, Unlock, BarChart3, TreePine
} from 'lucide-react';
import useWorkspaceStore from '../store/useWorkspaceStore';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import CodeEditor from '../components/ui/CodeEditor';
import api from '../utils/api';
import { getStatusConfig } from '../utils/statusConfig';

// ── CONTEST HUD HEADER ──────────────────────────────────────────────────────
function ContestHUD({ contestInfo, contestId, problems, activeProblem, timeLeft, proctoringState, onProblemSwitch, onBackToLobby }) {
  const [showProblemDropdown, setShowProblemDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowProblemDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const shieldColor = proctoringState.violations === 0
    ? 'text-emerald-400'
    : proctoringState.violations <= 2
    ? 'text-amber-400'
    : 'text-rose-400';

  const shieldBg = proctoringState.violations === 0
    ? 'bg-emerald-500/10 border-emerald-500/20'
    : proctoringState.violations <= 2
    ? 'bg-amber-500/10 border-amber-500/20'
    : 'bg-rose-500/10 border-rose-500/20';

  return (
    <div className="h-12 bg-[#09090B] border-b border-[#1F1F23] flex items-center justify-between px-4 flex-shrink-0 z-40">
      {/* Left: Back + Contest Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBackToLobby}
          className="p-1.5 rounded-lg hover:bg-[#1F1F23] text-[#A1A1AA] hover:text-white transition-colors"
          title="Back to Contest Lobby"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-white truncate max-w-[200px]">
            {contestInfo?.title || 'Contest'}
          </span>
        </div>
      </div>

      {/* Center: Problem Selector */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setShowProblemDropdown(!showProblemDropdown)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1F1F23]/80 border border-[#3A3A40]/60 hover:border-[#6366F1]/40 transition-all text-sm"
        >
          <Database size={13} className="text-[#6366F1]" />
          <span className="text-white font-semibold text-xs">
            {activeProblem?._id || 'Select Problem'}
          </span>
          <span className="text-[#A1A1AA] text-xs truncate max-w-[180px]">
            {activeProblem?.title || ''}
          </span>
          <ChevronDown size={13} className="text-[#A1A1AA]" />
        </button>

        {showProblemDropdown && (
          <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 w-72 bg-[#0F0F11] border border-[#1F1F23] rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50">
            {problems.map((prob, idx) => (
              <button
                key={prob._id || idx}
                onClick={() => {
                  onProblemSwitch(prob);
                  setShowProblemDropdown(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[#1F1F23] transition-colors ${
                  activeProblem?._id === prob._id ? 'bg-[#6366F1]/10 border-l-2 border-l-[#6366F1]' : ''
                }`}
              >
                <span className="text-xs font-mono font-bold text-[#6366F1] w-8">{prob._id}</span>
                <span className="text-xs text-white truncate flex-1">{prob.title}</span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                  prob.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400' :
                  prob.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                  'bg-rose-500/10 text-rose-400'
                }`}>
                  {prob.difficulty || 'Medium'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Timer + Proctoring */}
      <div className="flex items-center gap-3">
        {/* Countdown Timer */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border font-mono text-xs font-bold ${
          timeLeft > 300
            ? 'bg-[#1F1F23] border-[#3A3A40] text-white'
            : timeLeft > 60
            ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse'
        }`}>
          <Clock size={12} />
          {formatTime(timeLeft)}
        </div>

        {/* Proctoring Shield */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${shieldBg}`} title={`Focus violations: ${proctoringState.violations}`}>
          <Shield size={13} className={shieldColor} />
          <span className={`text-[10px] font-bold ${shieldColor}`}>
            {proctoringState.violations === 0 ? 'CLEAN' : `${proctoringState.violations} WARN`}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── SCHEMA TREE COMPONENT ────────────────────────────────────────────────────
function SchemaTree({ schema }) {
  const [expandedTables, setExpandedTables] = useState({});

  const toggleTable = (tableName) => {
    setExpandedTables(prev => ({ ...prev, [tableName]: !prev[tableName] }));
  };

  if (!schema || schema.length === 0) {
    return (
      <div className="text-center py-8 text-[#52525B] text-xs">
        <Database size={24} className="mx-auto mb-2 opacity-50" />
        <p>No schema information available.</p>
        <p className="text-[10px] mt-1">Schema data is extracted from the problem description.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {schema.map((table, idx) => (
        <div key={idx} className="rounded-lg border border-[#1F1F23] bg-[#070708] overflow-hidden">
          <button
            onClick={() => toggleTable(table.name)}
            className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#0F0F11] transition-colors"
          >
            {expandedTables[table.name]
              ? <ChevronDown size={12} className="text-[#6366F1]" />
              : <ChevronRight size={12} className="text-[#A1A1AA]" />
            }
            <Table2 size={13} className="text-[#06B6D4]" />
            <span className="text-xs font-bold text-white">{table.name}</span>
            <span className="text-[9px] text-[#52525B] ml-auto">{table.columns?.length || 0} cols</span>
          </button>

          {expandedTables[table.name] && table.columns && (
            <div className="border-t border-[#1F1F23] divide-y divide-[#1F1F23]/50">
              {table.columns.map((col, cIdx) => (
                <div key={cIdx} className="flex items-center gap-2 px-4 py-1.5 text-[11px]">
                  {col.isPrimary ? (
                    <Key size={10} className="text-amber-400 flex-shrink-0" />
                  ) : col.isForeign ? (
                    <Link2 size={10} className="text-[#6366F1] flex-shrink-0" />
                  ) : (
                    <div className="w-[10px] flex-shrink-0" />
                  )}
                  <span className="text-[#06B6D4] font-mono flex-1">{col.name}</span>
                  <span className="text-[#52525B] font-mono text-[10px]">{col.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}


// ── MAIN WORKSPACE ───────────────────────────────────────────────────────────
export default function ContestBrowserSQLWorkspace({ problemId: propProblemId }) {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(340);
  const [rightWidth, setRightWidth] = useState(320);

  // Panels
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('console');

  // Store
  const loadProblem = useWorkspaceStore((s) => s.loadProblem);
  const activeProblem = useWorkspaceStore((s) => s.activeProblem);
  const storeLoading = useWorkspaceStore((s) => s.loading);
  const sourceCode = useWorkspaceStore((s) => s.sourceCode);
  const setSourceCode = useWorkspaceStore((s) => s.setSourceCode);
  const submitSolution = useWorkspaceStore((s) => s.submitSolution);
  const gradingStatus = useWorkspaceStore((s) => s.gradingStatus);
  const gradingResult = useWorkspaceStore((s) => s.gradingResult);
  const submissionDetails = useWorkspaceStore((s) => s.submissionDetails);

  const [problemId, setProblemId] = useState(propProblemId || null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Contest-specific state
  const [contestId, setContestId] = useState(null);
  const [contestInfo, setContestInfo] = useState(null);
  const [contestProblems, setContestProblems] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);

  // Proctoring
  const [proctoringState, setProctoringState] = useState({
    violations: 0,
    lastViolation: null,
    isFocused: true
  });

  // Schema extraction from problem description
  const [schema, setSchema] = useState([]);

  // Auto-save indicator
  const [lastSaved, setLastSaved] = useState(null);
  const saveTimerRef = useRef(null);

  // ── INITIALIZE ──
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const cid = urlParams.get('contestId');
    setContestId(cid);

    if (cid) {
      // Fetch contest info
      api.getContest(cid)
        .then(res => setContestInfo(res))
        .catch(err => console.error('Failed to fetch contest info:', err));

      // Fetch contest problems
      api.getContestProblemList(cid)
        .then(res => setContestProblems(res || []))
        .catch(err => console.error('Failed to fetch contest problems:', err));
    }
  }, []);

  // ── COUNTDOWN TIMER ──
  useEffect(() => {
    if (!contestInfo) return;
    const endTime = new Date(contestInfo.end_time).getTime();

    const tick = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((endTime - now) / 1000));
      setTimeLeft(diff);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [contestInfo]);

  // ── PROCTORING: FOCUS/BLUR TRACKING ──
  useEffect(() => {
    const handleBlur = () => {
      setProctoringState(prev => ({
        ...prev,
        violations: prev.violations + 1,
        lastViolation: new Date().toLocaleTimeString(),
        isFocused: false
      }));
    };
    const handleFocus = () => {
      setProctoringState(prev => ({ ...prev, isFocused: true }));
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // ── PROBLEM LOAD ──
  useEffect(() => {
    if (propProblemId) {
      setProblemId(propProblemId);
    }
  }, [propProblemId]);

  // ── SCHEMA EXTRACTION from problem description ──
  useEffect(() => {
    if (!activeProblem) return;
    // Attempt to parse table schema from HTML description
    const desc = activeProblem.description || '';
    const tables = [];

    // Simple parser: find table-like structures
    const tableRegex = /Table[:\s]*<code[^>]*>([^<]+)<\/code>/gi;
    const columnRegex = /(\w+)\s*\|\s*([\w\s(),']+)/g;

    let tableMatch;
    while ((tableMatch = tableRegex.exec(desc)) !== null) {
      const tableName = tableMatch[1];
      const columns = [];
      // Look for column definitions nearby
      const snippet = desc.substring(tableMatch.index, tableMatch.index + 1000);
      let colMatch;
      while ((colMatch = columnRegex.exec(snippet)) !== null) {
        const name = colMatch[1].trim();
        const type = colMatch[2].trim();
        if (name && type && !['Column', 'column_name', '---'].includes(name)) {
          columns.push({
            name,
            type,
            isPrimary: name.toLowerCase().includes('id') && columns.length === 0,
            isForeign: name.toLowerCase().includes('_id') && columns.length > 0
          });
        }
      }
      if (columns.length > 0) {
        tables.push({ name: tableName, columns });
      }
    }

    // Fallback: generic schema
    if (tables.length === 0) {
      tables.push({
        name: activeProblem.title || 'Table',
        columns: [
          { name: 'id', type: 'int', isPrimary: true, isForeign: false },
          { name: 'data', type: 'varchar', isPrimary: false, isForeign: false }
        ]
      });
    }

    setSchema(tables);
  }, [activeProblem]);

  // Load draft from localStorage on problem load
  useEffect(() => {
    if (activeProblem && contestId) {
      const key = `draft_contest_${contestId}_${activeProblem._id}_sql`;
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        setSourceCode(saved);
      }
    }
  }, [activeProblem?._id, contestId]);

  // Auto-save logic
  useEffect(() => {
    if (!activeProblem || !contestId || !sourceCode) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const key = `draft_contest_${contestId}_${activeProblem._id}_sql`;
      localStorage.setItem(key, sourceCode);
      setLastSaved(new Date().toLocaleTimeString());
    }, 1000);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [sourceCode, activeProblem?._id, contestId]);

  // ── SUBMISSIONS ──
  const fetchSubmissionsHistory = useCallback(async () => {
    if (!activeProblem) return;
    setLoadingSubmissions(true);
    try {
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
  }, [activeProblem, contestId]);

  useEffect(() => {
    if (activeLeftTab === 'submissions' && activeProblem) {
      fetchSubmissionsHistory();
    }
  }, [activeLeftTab, activeProblem, fetchSubmissionsHistory]);

  useEffect(() => {
    if (gradingStatus === 'finished') {
      fetchSubmissionsHistory();
    }
  }, [gradingStatus, fetchSubmissionsHistory]);

  // ── NAVIGATION ──
  const handleBackToLobby = () => {
    if (contestId) {
      window.history.pushState(null, '', `/contest/${contestId}/lobby`);
    } else {
      window.history.pushState(null, '', '/problem');
    }
  };

  const handleProblemSwitch = (prob) => {
    window.history.pushState(null, '', `/problem/${prob._id}?contestId=${contestId}`);
  };

  const handleRunQuery = async () => {
    setActiveRightTab('console');
    try {
      await submitSolution();
    } catch (err) {
      console.error('Execution failed:', err);
    }
  };

  const handleReset = () => {
    setSourceCode('-- Write your SQL query here\n');
    if (activeProblem && contestId) {
      const key = `draft_contest_${contestId}_${activeProblem._id}_sql`;
      localStorage.removeItem(key);
      setLastSaved(null);
    }
  };

  const isOnline = !!activeProblem;
  const currentQuery = isOnline ? sourceCode : '-- Write your SQL query here\nSELECT * FROM table_name;';
  const handleQueryChange = (val) => {
    if (isOnline) setSourceCode(val);
  };

  // ── DRAGGABLE RESIZERS ──
  const handleLeftResize = (e) => {
    e.preventDefault();
    const handleMouseMove = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = moveEvent.clientX - rect.left;
      setLeftWidth(Math.max(240, Math.min(relativeX, 500)));
    };
    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleRightResize = (e) => {
    e.preventDefault();
    const handleMouseMove = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const fromRight = rect.right - moveEvent.clientX;
      setRightWidth(Math.max(240, Math.min(fromRight, 500)));
    };
    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // ── LEFT PANEL TABS CONFIG ──
  const leftTabs = [
    { id: 'description', icon: FileText, label: 'Description' },
    { id: 'schema', icon: TreePine, label: 'Schema' },
    { id: 'status', icon: BarChart3, label: 'Status' },
    { id: 'submissions', icon: ListTodo, label: 'History' }
  ];

  const rightTabs = [
    { id: 'console', icon: TerminalSquare, label: 'Console' }
  ];

  return (
    <div ref={containerRef} className="flex flex-col h-full w-full bg-[#030303] text-[#F4F4F5] font-sans overflow-hidden">
      <style>{`
        .panel-word-wrap {
          word-break: break-word !important;
          overflow-wrap: break-word !important;
        }
        .panel-word-wrap pre, 
        .panel-word-wrap code,
        .panel-word-wrap p,
        .panel-word-wrap div,
        .panel-word-wrap span {
          white-space: pre-wrap !important;
          word-break: break-word !important;
        }
        .panel-word-wrap table {
          display: block;
          width: 100%;
          overflow-x: auto;
          border-collapse: collapse;
          margin-top: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .panel-word-wrap th, .panel-word-wrap td {
          border: 1px solid #1F1F23;
          padding: 6px 10px;
          text-align: left;
        }
        .panel-word-wrap th {
          background-color: #0B0B0C;
          color: white;
          font-weight: bold;
        }
      `}</style>
      {/* ── CONTEST HUD HEADER ──────────────────────────────────────────── */}
      <ContestHUD
        contestInfo={contestInfo}
        contestId={contestId}
        problems={contestProblems}
        activeProblem={activeProblem}
        timeLeft={timeLeft}
        proctoringState={proctoringState}
        onProblemSwitch={handleProblemSwitch}
        onBackToLobby={handleBackToLobby}
      />
      {/* Read-only banner */}
      {(() => {
        const ended = contestInfo && (contestInfo.attempt?.finished_at || Date.now() > new Date(contestInfo.end_time).getTime());
        return ended ? (
          <div className="bg-rose-500/10 border-b border-rose-500/20 px-4 py-2 flex items-center gap-2 text-rose-400 text-xs font-semibold shrink-0 z-10">
            <Lock size={12} />
            <span>Contest ended or submitted — Workspace is in Read-Only view mode. No further submissions allowed.</span>
          </div>
        ) : null;
      })()}
      {/* ── 3-PANEL WORKSPACE ───────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* ═══ LEFT PANEL: Context & Schema ═══════════════════════════════ */}
        <div
          style={{ width: `${leftWidth}px` }}
          className="h-full flex flex-col bg-[#0F0F11] border-r border-[#1F1F23] flex-shrink-0 min-w-[240px]"
        >
          {/* Tab Bar */}
          <div className="h-10 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center px-2 gap-0.5 flex-shrink-0 overflow-x-auto">
            {leftTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveLeftTab(tab.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                  activeLeftTab === tab.id
                    ? 'border-[#6366F1] text-white'
                    : 'border-transparent text-[#52525B] hover:text-[#A1A1AA]'
                }`}
              >
                <tab.icon size={11} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeLeftTab === 'description' && (
              <div className="space-y-4 animate-fadeIn text-left">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/20 font-mono">
                    {activeProblem?._id || 'SQL'}
                  </span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                    activeProblem?.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    activeProblem?.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                    'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {activeProblem?.difficulty || 'Medium'}
                  </span>
                </div>
                <h1 className="text-lg font-bold tracking-tight">{activeProblem?.title || 'SQL Challenge'}</h1>
                
                {/* Description */}
                <div className="text-xs text-[#A1A1AA] leading-relaxed space-y-3">
                  {isOnline ? (
                    <div dangerouslySetInnerHTML={{ __html: activeProblem.description }} className="panel-word-wrap" />
                  ) : (
                    <p className="text-[#52525B]">Problem description loading...</p>
                  )}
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
              </div>
            )}

            {activeLeftTab === 'schema' && (
              <div className="space-y-3 animate-fadeIn">
                <div className="flex items-center gap-2 mb-2">
                  <Database size={14} className="text-[#06B6D4]" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Database Schema</span>
                </div>
                <SchemaTree schema={schema} />
              </div>
            )}

            {activeLeftTab === 'status' && (
              <div className="space-y-3 animate-fadeIn">
                <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA] block">Contest Problems</span>
                <div className="space-y-2">
                  {contestProblems.map((prob, idx) => {
                    const isCurrent = activeProblem?._id === prob._id;
                    return (
                      <button
                        key={prob._id || idx}
                        onClick={() => handleProblemSwitch(prob)}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
                          isCurrent
                            ? 'bg-[#6366F1]/10 border-[#6366F1]/30'
                            : 'bg-[#070708] border-[#1F1F23] hover:border-[#3A3A40]'
                        }`}
                      >
                        <span className="text-xs font-mono font-bold text-[#6366F1] w-8">{prob._id}</span>
                        <span className="text-xs text-white flex-1 truncate">{prob.title}</span>
                        {isCurrent && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#6366F1]/20 text-[#6366F1] font-bold">ACTIVE</span>
                        )}
                      </button>
                    );
                  })}
                  {contestProblems.length === 0 && (
                    <p className="text-[#52525B] text-xs text-center py-4">No problems loaded.</p>
                  )}
                </div>
              </div>
            )}

            {activeLeftTab === 'submissions' && (
              <div className="space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA]">Submission History</span>
                  <button onClick={fetchSubmissionsHistory} className="text-[#6366F1] hover:text-[#818CF8] transition-colors">
                    <RefreshCw size={12} className={loadingSubmissions ? 'animate-spin' : ''} />
                  </button>
                </div>
                {loadingSubmissions ? (
                  <div className="py-8 text-center text-[#52525B] text-xs">Loading history...</div>
                ) : submissions.length === 0 ? (
                  <p className="text-[#52525B] text-xs text-center py-4 font-mono">No submissions yet.</p>
                ) : (
                  <div className="space-y-2">
                    {submissions.map((sub) => {
                      const config = getStatusConfig(sub.result);
                      const StatusIcon = config.icon;
                      return (
                        <div key={sub.id} className="p-3 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-full border flex items-center gap-1 ${config.colorClass}`}>
                              <StatusIcon size={9} />
                              {config.label}
                            </span>
                            <span className="text-[9px] text-[#52525B]">
                              {new Date(sub.create_time).toLocaleTimeString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] text-[#A1A1AA]">
                            <span>Runtime: <b className="text-white">{sub.statistic_info?.time_cost ?? 'N/A'} ms</b></span>
                            <span>Memory: <b className="text-white">
                              {sub.statistic_info?.memory_cost !== undefined
                                ? `${Math.round(sub.statistic_info.memory_cost / 1024 / 102.4) / 10} MB`
                                : 'N/A'}
                            </b></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── LEFT DIVIDER ────────────────────────────────────────────────── */}
        <div
          onMouseDown={handleLeftResize}
          className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors z-20"
        >
          <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
        </div>

        {/* ═══ CENTER PANEL: SQL Editor ═══════════════════════════════════ */}
        <div className="flex-1 h-full flex flex-col bg-[#070708] overflow-hidden min-w-[300px]">
          {/* Editor Header */}
          <div className="h-10 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-4 flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">SQL Editor</span>
              {lastSaved && (
                <span className="text-[9px] text-[#52525B] flex items-center gap-1">
                  <CheckCircle2 size={8} className="text-emerald-500" />
                  Draft saved {lastSaved}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {(() => {
                const locked = contestInfo && (contestInfo.attempt?.finished_at || Date.now() > new Date(contestInfo.end_time).getTime());
                return (<>
                  <Button onClick={handleReset} disabled={!!locked} variant="secondary" size="sm" icon={RotateCcw} title="Reset" />
                  <Button onClick={handleRunQuery} disabled={locked || gradingStatus === 'compiling' || gradingStatus === 'running'} variant="secondary" size="sm" icon={Play}>Run</Button>
                  <Button onClick={handleRunQuery} disabled={locked || gradingStatus === 'compiling' || gradingStatus === 'running'} variant="primary" size="sm" icon={Send}>Submit</Button>
                </>);
              })()}
            </div>
          </div>

          {/* Editor Body */}
          <div className="flex-1 flex bg-[#0E0E10] font-mono text-sm overflow-hidden">
            <CodeEditor
              value={currentQuery}
              onChange={handleQueryChange}
              language="sql"
              disabled={(contestInfo && !!(contestInfo.attempt?.finished_at || Date.now() > new Date(contestInfo.end_time).getTime())) || gradingStatus === 'compiling' || gradingStatus === 'running'}
            />
          </div>
        </div>

        {/* ── RIGHT DIVIDER ───────────────────────────────────────────────── */}
        <div
          onMouseDown={handleRightResize}
          className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors z-20"
        >
          <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
        </div>

        {/* ═══ RIGHT PANEL: Console & Clarifications ═════════════════════ */}
        <div
          style={{ width: `${rightWidth}px` }}
          className="h-full flex flex-col bg-[#0B0B0C] border-l border-[#1F1F23] flex-shrink-0 min-w-[240px] overflow-hidden"
        >
          {/* Tab Bar */}
          <div className="h-10 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center px-2 gap-0.5 flex-shrink-0">
            {rightTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveRightTab(tab.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                  activeRightTab === tab.id
                    ? 'border-[#6366F1] text-white'
                    : 'border-transparent text-[#52525B] hover:text-[#A1A1AA]'
                }`}
              >
                <tab.icon size={11} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden">
            {activeRightTab === 'console' && (
              <div className="h-full flex flex-col justify-center items-center p-4 font-mono text-xs text-[#A1A1AA]">
                {gradingStatus === 'idle' && (
                  <div className="text-center space-y-2">
                    <TerminalSquare size={24} className="mx-auto text-[#52525B]" />
                    <p className="text-[#52525B]">Run your query to see results.</p>
                  </div>
                )}

                {(gradingStatus === 'compiling' || gradingStatus === 'running') && (
                  <Loader title="Executing SQL" subtitle="Querying database instance..." />
                )}

                {gradingStatus === 'finished' && (
                  <div className="w-full space-y-4 animate-fadeIn overflow-y-auto max-h-full">
                    <div className={`flex items-center gap-2 font-semibold text-sm ${
                      gradingResult === 'Accepted' ? 'text-[#10B981]' :
                      gradingResult === 'Compile Error' ? 'text-amber-500' :
                      gradingResult === 'Wrong Answer' ? 'text-rose-500' :
                      'text-red-500'
                    }`}>
                      {(() => {
                        let IconComp = CheckCircle2;
                        if (gradingResult === 'Wrong Answer' || gradingResult === 'Failed') IconComp = XCircle;
                        else if (gradingResult === 'Compile Error') IconComp = AlertCircle;
                        else if (gradingResult === 'Time Limit Exceeded') IconComp = Clock;
                        else if (gradingResult === 'Runtime Error') IconComp = Bug;
                        return <IconComp size={16} />;
                      })()}
                      {gradingResult}
                    </div>
                    {submissionDetails && (
                      <div className="p-3 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-1.5 text-[#A1A1AA]">
                        <p className="text-white text-[11px] font-bold">
                          Runtime: <span className="text-[#06B6D4]">
                            {submissionDetails.statistic_info?.time_cost !== undefined
                              ? `${submissionDetails.statistic_info.time_cost} ms` : 'N/A'}
                          </span>
                        </p>
                        <p className="text-white text-[11px] font-bold">
                          Memory: <span className="text-[#06B6D4]">
                            {submissionDetails.statistic_info?.memory_cost !== undefined
                              ? `${Math.round(submissionDetails.statistic_info.memory_cost / 1024 / 102.4) / 10} MB` : 'N/A'}
                          </span>
                        </p>
                        {submissionDetails.statistic_info?.err_info && (
                          <pre className="bg-zinc-950 p-2 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] whitespace-pre-wrap break-all mt-2">
                            {submissionDetails.statistic_info.err_info}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
}
