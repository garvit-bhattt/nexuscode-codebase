import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Calendar, Clock, Lock, Users, Play, X, Bell, AlertTriangle, Shield, CheckCircle2, XCircle, RefreshCw, Send, ChevronRight, HelpCircle, FileText, ChevronDown, ArrowLeft, Radio, Zap, ExternalLink } from 'lucide-react';

import api from '../utils/api';
import useAuthStore from '../store/useAuthStore';
import { getStatusConfig } from '../utils/statusConfig';

export default function ContestLobbyWorkspace({ contestId }) {
  const { user } = useAuthStore();
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [contestFinished, setContestFinished] = useState(false);
  const [dismissedOverlay, setDismissedOverlay] = useState(false);
  const [isRefreshingRank, setIsRefreshingRank] = useState(false);
  const [rankData, setRankData] = useState({ rank: 1, score: 0, penalty: 0 });

  const [contestInfo, setContestInfo] = useState(null);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dynamic Announcements
  const [announcements, setAnnouncements] = useState([]);

  // Recent Submissions Feed — Two tabs
  const [submissionTab, setSubmissionTab] = useState('mine'); // 'mine' | 'live'
  const [mySubmissions, setMySubmissions] = useState([]);
  const [liveSubmissions, setLiveSubmissions] = useState([]);
  const [loadingMySubmissions, setLoadingMySubmissions] = useState(false);
  const [loadingLiveSubmissions, setLoadingLiveSubmissions] = useState(false);

  // Dynamic Leaderboard
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  // Auto-refresh for live feed
  const liveRefreshRef = useRef(null);

  // Fetch contest details and problems list dynamically
  useEffect(() => {
    if (!contestId) return;
    setLoading(true);
    setError('');

    api.getContest(contestId)
      .then(res => {
        // Auto-start contest attempt if user is logged in and doesn't have one
        if (user && !res.attempt) {
          return api.startContest(contestId)
            .then(() => api.getContest(contestId));
        }
        return res;
      })
      .then(finalRes => {
        setContestInfo(finalRes);
        if (finalRes.attempt && finalRes.attempt.finished_at) {
          setContestFinished(true);
        }
      })
      .catch(err => {
        console.error('Failed to fetch contest:', err);
        setError('Failed to fetch contest details.');
      });

    api.getContestAnnouncementList(contestId)
      .then(res => {
        setAnnouncements(res || []);
      })
      .catch(err => {
        console.error('Failed to fetch contest announcements:', err);
      });

    api.getContestProblemList(contestId)
      .then(res => {
        setProblems(res || []);
      })
      .catch(err => {
        console.error('Failed to fetch contest problems:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [contestId, user]);

  // Decrement countdown timer based on end_time
  useEffect(() => {
    if (!contestInfo) return;
    
    const updateTime = () => {
      const diff = new Date(contestInfo.end_time) - new Date();
      if (diff <= 0) {
        setTimeLeft(0);
        setContestFinished(true);
        return;
      }
      setTimeLeft(Math.floor(diff / 1000));
    };
    
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [contestInfo]);

  // Accidental navigation protection during a live contest
  useEffect(() => {
    if (!contestFinished && contestInfo?.status === '0') {
      const handleBeforeUnload = (e) => {
        e.preventDefault();
        e.returnValue = 'Contest is underway. Leaving now may flag your attempt.';
      };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [contestFinished, contestInfo]);

  const formatCountdown = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const fetchUserRank = () => {
    if (!contestId || !user) return;
    const rule = contestInfo?.rule_type?.toLowerCase() || 'acm';
    api.getContestRank({ contest_id: contestId, search: user.username, rule })
      .then(res => {
        if (res && res.results && res.results.length > 0) {
          const myRank = res.results[0];
          setRankData({
            rank: myRank.rank || 1,
            score: myRank.accepted_number !== undefined ? myRank.accepted_number : (myRank.total_score || 0),
            penalty: myRank.total_time ? Math.floor(myRank.total_time / 60) : 0
          });
        }
      })
      .catch(err => {
        console.error('Failed to fetch user rank:', err);
      });
  };

  const fetchMySubmissions = () => {
    if (!contestId || !user) return;
    setLoadingMySubmissions(true);
    api.getContestSubmissionList(0, 20, contestId, { myself: '1' })
      .then(res => {
        setMySubmissions(res.results || []);
      })
      .catch(err => {
        console.error('Failed to fetch my submissions:', err);
      })
      .finally(() => {
        setLoadingMySubmissions(false);
      });
  };

  const fetchLiveSubmissions = () => {
    if (!contestId) return;
    setLoadingLiveSubmissions(true);
    api.getContestSubmissionList(0, 30, contestId, {})
      .then(res => {
        setLiveSubmissions(res.results || []);
      })
      .catch(err => {
        console.error('Failed to fetch live submissions:', err);
      })
      .finally(() => {
        setLoadingLiveSubmissions(false);
      });
  };

  const fetchLeaderboard = () => {
    if (!contestId) return;
    setLoadingLeaderboard(true);
    const rule = contestInfo?.rule_type?.toLowerCase() || 'acm';
    api.getContestRank({ contest_id: contestId, limit: 6, rule })
      .then(res => {
        if (res && res.results) {
          setLeaderboard(res.results.map(item => ({
            rank: item.rank,
            name: item.user.username,
            solved: item.accepted_number !== undefined ? item.accepted_number : (item.total_score || 0),
            penalty: item.total_time ? Math.floor(item.total_time / 60) : 0
          })));
        }
      })
      .catch(err => {
        console.error('Failed to fetch leaderboard:', err);
      })
      .finally(() => {
        setLoadingLeaderboard(false);
      });
  };

  useEffect(() => {
    if (contestInfo) {
      fetchUserRank();
      fetchMySubmissions();
      fetchLiveSubmissions();
      fetchLeaderboard();
    }
  }, [contestId, user, contestInfo, contestFinished]);

  // Auto-refresh live feed every 15 seconds
  useEffect(() => {
    if (submissionTab === 'live' && contestInfo && !contestFinished) {
      liveRefreshRef.current = setInterval(() => {
        fetchLiveSubmissions();
      }, 15000);
    }
    return () => {
      if (liveRefreshRef.current) clearInterval(liveRefreshRef.current);
    };
  }, [submissionTab, contestInfo, contestFinished]);

  const handleRefreshRank = () => {
    setIsRefreshingRank(true);
    fetchUserRank();
    fetchMySubmissions();
    fetchLiveSubmissions();
    fetchLeaderboard();
    api.getContestAnnouncementList(contestId)
      .then(res => setAnnouncements(res || []))
      .catch(err => console.error(err));
    setTimeout(() => {
      setIsRefreshingRank(false);
    }, 800);
  };

  const handleSubmitContest = () => {
    if (!contestInfo || !contestInfo.attempt) return;
    setIsSubmitting(true);
    api.stopContest(contestInfo.attempt.id)
      .then(() => {
        setShowSubmitModal(false);
        setContestFinished(true);
        return api.getContest(contestId);
      })
      .then(res => {
        setContestInfo(res);
      })
      .catch(err => {
        console.error('Failed to submit contest:', err);
        alert(err.message || 'Failed to submit contest. Please try again.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleProblemClick = (prob) => {
    if (contestFinished) {
      alert('This contest has ended or has already been submitted. Question solving is disabled.');
      return;
    }
    // Navigate directly to the coding workspace
    window.history.pushState(null, '', `/problem/${prob._id}?contestId=${contestId}`);
  };

  const mapDifficulty = (diff) => {
    if (diff === 'Low') return 'Easy';
    if (diff === 'Mid') return 'Medium';
    if (diff === 'High') return 'Hard';
    return diff;
  };

  if (loading) {
    return (
      <div className="h-full w-full bg-[#030303] flex items-center justify-center flex-col gap-3">
        <span className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs uppercase text-[#A1A1AA] tracking-wider font-bold">Loading Arena...</p>
      </div>
    );
  }

  if (error || !contestInfo) {
    return (
      <div className="h-full w-full bg-[#030303] flex items-center justify-center flex-col gap-3 text-rose-400">
        <Trophy size={36} />
        <p className="text-xs uppercase tracking-wider font-bold font-mono">Failed to load Arena</p>
        <p className="text-[11px] text-[#A1A1AA]">{error || 'Contest info is empty.'}</p>
        <button
          onClick={() => window.history.pushState(null, '', '/contest')}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#6366F1] text-white hover:bg-[#4F46E5] transition-colors cursor-pointer"
        >
          Go to Contests
        </button>
      </div>
    );
  }

  const currentSubmissions = submissionTab === 'mine' ? mySubmissions : liveSubmissions;
  const isLoadingSubmissions = submissionTab === 'mine' ? loadingMySubmissions : loadingLiveSubmissions;

  return (
    <div className="h-full w-full bg-[#030303] text-[#F4F4F5] p-6 md:p-8 flex flex-col items-center overflow-y-auto select-none relative pb-20">
      {/* Background radiant ambient glow */}
      <div className="absolute top-0 left-1/3 w-[500px] h-[300px] bg-gradient-to-r from-[#6366F1]/5 via-[#06B6D4]/5 to-[#10B981]/5 blur-[120px] pointer-events-none rounded-full" />

      {/* Main Layout Sheet */}
      <div className="w-full max-w-6xl space-y-6 z-10">
        
        {contestFinished && (
          <div className="bg-rose-500/10 border border-rose-500/20 px-4 py-3 rounded-xl flex items-center gap-3 text-rose-400 text-xs font-semibold shrink-0">
            <Lock size={14} className="shrink-0" />
            <span>Contest submission complete or timer expired. Questions are in Read-Only view. Solving and code submission is disabled.</span>
          </div>
        )}

        {/* ── TOP HERO HEADER SECTION ────────────────────────────────────────── */}
        <div className="flex flex-col lg:flex-row gap-6 justify-between items-stretch">
          {/* Title & Metadata */}
          <div className="flex-1 p-6 md:p-8 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#6366F1]/3 to-transparent opacity-50 pointer-events-none" />
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.history.pushState(null, '', '/contest')}
                  className="p-1.5 rounded-lg border border-[#1F1F23] hover:border-[#3A3A40] bg-[#070708] text-[#A1A1AA] hover:text-white transition-all cursor-pointer shrink-0"
                  title="Exit Contest"
                >
                  <ArrowLeft size={12} />
                </button>
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-wider border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Arena
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border border-[#1F1F23] text-[#A1A1AA] text-[9px] font-bold bg-[#070708] font-mono">
                  {contestInfo.rule_type} Evaluation
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight tracking-tight">
                {contestInfo.title}
              </h1>
              <p className="text-xs text-[#A1A1AA] font-mono">
                Duration: {contestInfo.duration} | Dynamic Real-Time Standings
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-[#1F1F23]/60">
              <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
                <Users size={13} />
                <span className="font-bold text-white font-mono">{contestInfo.total_participants}</span> competitors
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
                <Trophy size={13} />
                Rank: <span className="font-bold text-white font-mono">#{rankData.rank}</span> (Solved: {rankData.score})
              </div>
              <button 
                onClick={handleRefreshRank}
                disabled={isRefreshingRank}
                className="flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition-colors cursor-pointer ml-auto font-semibold"
              >
                <RefreshCw size={12} className={isRefreshingRank ? 'animate-spin' : ''} />
                Refresh Standings
              </button>
            </div>
          </div>

          {/* Countdown Clock Widget */}
          <div className="p-6 md:p-8 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] flex flex-col justify-between items-center text-center w-full lg:w-80 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-[#6366F1]/50" />
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider font-mono">Arena Session Timer</span>
              <span className="text-xs text-rose-500 font-semibold flex items-center justify-center gap-1">
                <Clock size={12} /> Live grading countdown
              </span>
            </div>

            <div className="py-6">
              {contestFinished ? (
                <span className="text-3xl font-extrabold text-[#52525B] tracking-wider font-mono">CONTEST ENDED</span>
              ) : (
                <span className="text-4xl md:text-5xl font-black text-white font-mono tracking-widest drop-shadow-[0_0_15px_rgba(99,102,241,0.15)]">
                  {formatCountdown(timeLeft)}
                </span>
              )}
            </div>

            <button 
              onClick={() => {
                if (contestFinished) return;
                setShowSubmitModal(true);
              }}
              disabled={contestFinished}
              className={`w-full py-3 rounded-xl font-bold text-xs transition-all active:scale-95 cursor-pointer border flex items-center justify-center gap-2 ${
                contestFinished 
                  ? 'bg-transparent border-[#1F1F23] text-[#52525B] cursor-not-allowed shadow-none'
                  : 'bg-[#ef4444] hover:bg-[#dc2626] text-white border-transparent shadow-lg shadow-rose-500/10'
              }`}
            >
              <Send size={12} />
              Submit & Close Attempt
            </button>
          </div>
        </div>

        {/* ── BROADCAST ALERTS TICKER ────────────────────────────────────────── */}
        {announcements.length > 0 && (
          <div className="border border-indigo-500/20 bg-indigo-500/5 rounded-xl p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">
              <Bell size={13} className="animate-bounce" />
              Broadcast Announcements
            </div>
            <div className="space-y-2.5">
              {announcements.map((ann) => (
                <div key={ann.id} className="text-xs flex gap-3 leading-relaxed items-start">
                  <span className="text-indigo-400/70 font-semibold font-mono shrink-0">
                    [{new Date(ann.create_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}]
                  </span>
                  <div className="flex-1">
                    <span className="text-white font-bold mr-2">{ann.title}:</span>
                    <span className="text-[#E4E4E7]" dangerouslySetInnerHTML={{ __html: ann.content }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── MAIN CONTENT GRID ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Left Columns: Problem Matrix + Submissions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contest Problems */}
              <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-[#1F1F23]">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Contest Problems</h3>
                  <span className="text-[10px] text-[#A1A1AA] font-mono">Rule Mode: {contestInfo.rule_type}</span>
                </div>

                <div className="divide-y divide-[#1F1F23]/60">
                  {problems.map((prob) => {
                    const isSolved = prob.my_status === 0;
                    const isFailed = prob.my_status !== null && prob.my_status !== undefined && prob.my_status !== 0;
                    const difficulty = mapDifficulty(prob.difficulty);

                    return (
                      <div 
                        key={prob.id}
                        onClick={() => handleProblemClick(prob)}
                        className={`py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-2 rounded-xl transition-all group ${
                          contestFinished 
                            ? 'opacity-60 cursor-not-allowed' 
                            : 'cursor-pointer hover:bg-white/[0.02]'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          {/* Status Icon */}
                          <div className="shrink-0">
                            {isSolved && (
                              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center" title="Accepted Solution">
                                <CheckCircle2 size={16} />
                              </div>
                            )}
                            {isFailed && (
                              <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center" title="Rejected Attempts">
                                <XCircle size={16} />
                              </div>
                            )}
                            {!isSolved && !isFailed && (
                              <div className="w-8 h-8 rounded-lg border border-[#1F1F23] bg-[#070708] flex items-center justify-center text-[#52525B]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#3A3A40]" />
                              </div>
                            )}
                          </div>

                          {/* Title and stats */}
                          <div className="space-y-1">
                            <h4 className={`text-sm font-bold transition-colors flex items-center gap-2 ${
                              contestFinished ? 'text-[#A1A1AA]' : 'text-white group-hover:text-[#6366F1]'
                            }`}>
                              <span className="font-mono text-indigo-400 text-xs">{prob._id}.</span>
                              {prob.title}
                            </h4>
                            <div className="flex gap-3 text-[10px] text-[#A1A1AA] font-mono">
                              <span className={`font-semibold ${
                                difficulty === 'Easy' 
                                  ? 'text-[#10B981]' 
                                  : difficulty === 'Medium' 
                                  ? 'text-[#F59E0B]' 
                                  : 'text-[#F43F5E]'
                              }`}>{difficulty}</span>
                              <span>{prob.tags?.join(', ')}</span>
                            </div>
                          </div>
                        </div>

                        {/* Score and action */}
                        <div className="flex items-center gap-6 justify-between w-full md:w-auto shrink-0 md:justify-end">
                          <span className="font-mono text-xs font-bold text-white text-right shrink-0">
                            {prob.total_score || 100} pts
                          </span>
                          
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-white group-hover:text-[#6366F1] transition-all">
                            <Play size={10} className="fill-current" />
                            <span>Solve Now</span>
                            <ExternalLink size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submissions Feed — Two Tabs */}
              <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-[#1F1F23]">
                  {/* Tab Switcher */}
                  <div className="flex items-center gap-1 bg-[#070708] rounded-lg p-0.5 border border-[#1F1F23]">
                    <button
                      onClick={() => setSubmissionTab('mine')}
                      className={`px-3 py-1.5 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                        submissionTab === 'mine'
                          ? 'bg-[#6366F1] text-white shadow-sm shadow-indigo-500/20'
                          : 'text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      My Submissions
                    </button>
                    <button
                      onClick={() => {
                        setSubmissionTab('live');
                        fetchLiveSubmissions();
                      }}
                      className={`px-3 py-1.5 text-[11px] font-bold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                        submissionTab === 'live'
                          ? 'bg-[#6366F1] text-white shadow-sm shadow-indigo-500/20'
                          : 'text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      <Radio size={10} className={submissionTab === 'live' ? 'animate-pulse' : ''} />
                      Live Feed
                    </button>
                  </div>
                  <span className="text-[10px] text-[#A1A1AA] font-mono">
                    {submissionTab === 'live' ? 'Auto-refreshes every 15s' : 'Your submissions only'}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="text-[#A1A1AA] border-b border-[#1F1F23] pb-2">
                        {submissionTab === 'live' && <th className="py-2">USER</th>}
                        <th className="py-2">TASK</th>
                        <th>RESULT</th>
                        <th>LANG</th>
                        <th>RUN TIME</th>
                        <th>MEMORY</th>
                        <th>TIME</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F1F23]/40">
                      {currentSubmissions.length === 0 ? (
                        <tr>
                          <td colSpan={submissionTab === 'live' ? 7 : 6} className="py-4 text-center text-[#A1A1AA] font-mono text-[11px]">
                            {isLoadingSubmissions ? 'Fetching submission log...' : (
                              submissionTab === 'mine'
                                ? 'No submissions recorded in this session.'
                                : 'No live submissions from participants yet.'
                            )}
                          </td>
                        </tr>
                      ) : (
                        currentSubmissions.map((sub) => {
                          const config = getStatusConfig(sub.result);
                          const isMe = user && sub.username === user.username;
                          return (
                            <tr key={sub.id} className={`transition-all ${isMe && submissionTab === 'live' ? 'bg-[#6366F1]/[0.04]' : 'hover:bg-white/[0.01]'}`}>
                              {submissionTab === 'live' && (
                                <td className="py-3.5 text-[#E4E4E7]">
                                  <span className={`${isMe ? 'text-[#6366F1] font-bold' : ''}`}>
                                    {sub.username} {isMe ? '(You)' : ''}
                                  </span>
                                </td>
                              )}
                              <td className="py-3.5 font-bold text-white">{sub.problem}</td>
                              <td>
                                <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${config.colorClass}`}>
                                  {config.label}
                                </span>
                              </td>
                              <td className="text-[#A1A1AA]">{sub.language}</td>
                              <td className="text-[#E4E4E7]">
                                {sub.statistic_info?.time_cost !== undefined ? `${sub.statistic_info.time_cost} ms` : '--'}
                              </td>
                              <td className="text-[#E4E4E7]">
                                {sub.statistic_info?.memory_cost !== undefined ? `${Math.round(sub.statistic_info.memory_cost / 1024)} KB` : '--'}
                              </td>
                              <td className="text-[#A1A1AA]">{new Date(sub.create_time).toLocaleTimeString()}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Live Feed indicator */}
                {submissionTab === 'live' && !contestFinished && (
                  <div className="flex items-center justify-center gap-2 pt-2 border-t border-[#1F1F23]/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-[#52525B] font-mono">Polling live submissions...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Standings & Leaderboard */}
            <div className="space-y-6">
              
              {/* Standings widget */}
              <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#06B6D4]/5 via-transparent to-transparent pointer-events-none" />
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider font-mono">Your standing</span>
                    <button 
                      onClick={handleRefreshRank}
                      disabled={isRefreshingRank}
                      className="p-1 rounded bg-transparent border border-[#1F1F23] hover:border-[#3A3A40] text-[#A1A1AA] hover:text-white transition-all cursor-pointer"
                    >
                      <RefreshCw size={11} className={`${isRefreshingRank ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white font-mono">#{rankData.rank}</span>
                    <span className="text-xs text-[#A1A1AA] font-mono">/ {contestInfo.total_participants} users</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#1F1F23]/60 text-xs">
                    <div>
                      <span className="text-[#A1A1AA] block">Points</span>
                      <span className="text-white font-bold font-mono">{rankData.score} pts</span>
                    </div>
                    <div>
                      <span className="text-[#A1A1AA] block">Penalty Time</span>
                      <span className="text-[#8B5CF6] font-bold font-mono">{rankData.penalty} mins</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1 pt-2">
                    <div className="flex justify-between text-[9px] font-semibold text-[#A1A1AA]">
                      <span>SOLVED CHECKS</span>
                      <span>{problems.length > 0 ? Math.round((problems.filter(p => p.my_status === 0).length / problems.length) * 100) : 0}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#1F1F23] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4] rounded-full" style={{ width: `${problems.length > 0 ? (problems.filter(p => p.my_status === 0).length / problems.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Mini Leaderboard Standings */}
              <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-[#1F1F23]">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Top Competitors</h3>
                  <span className="text-[10px] text-[#A1A1AA] font-mono">{contestInfo?.rule_type || 'ACM'} Rules</span>
                </div>

                <div className="space-y-3">
                  {leaderboard.length === 0 ? (
                    <p className="text-xs text-[#A1A1AA] font-mono text-center py-4">
                      {loadingLeaderboard ? 'Loading leaderboard...' : 'No standings recorded.'}
                    </p>
                  ) : (
                    leaderboard.map((competitor) => {
                      const isUser = user && competitor.name === user.username;
                      return (
                        <div 
                          key={competitor.rank}
                          className={`flex justify-between items-center p-2 rounded-lg text-xs transition-all ${
                            isUser 
                              ? 'bg-[#6366F1]/10 border border-[#6366F1]/20 font-bold' 
                              : 'hover:bg-white/[0.02]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`font-mono font-bold w-5 text-center ${
                              competitor.rank === 1 ? 'text-[#F59E0B]' : competitor.rank === 2 ? 'text-slate-300' : competitor.rank === 3 ? 'text-amber-600' : 'text-[#A1A1AA]'
                            }`}>
                              #{competitor.rank}
                            </span>
                            <span className={isUser ? 'text-white' : 'text-[#E4E4E7]'}>
                              {competitor.name} {isUser ? '(You)' : ''}
                            </span>
                          </div>
                          <div className="flex gap-4 font-mono text-[10px] text-right">
                            <span className="text-white font-bold">{competitor.solved} {contestInfo?.rule_type === 'ACM' ? 'AC' : 'pts'}</span>
                            {contestInfo?.rule_type === 'ACM' && (
                              <span className="text-[#A1A1AA]">{competitor.penalty}m</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Help / Proctor Guidelines */}
              <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0B0B0C] space-y-3 text-xs text-[#A1A1AA]">
                <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
                  <Shield size={13} className="text-indigo-400" />
                  Exam Honor Code
                </span>
                <p className="leading-relaxed">
                  This is a proctored programming arena. Switching tabs, opening multiple browser windows, or accessing external AI utilities may trigger integrity reports.
                </p>
                <div className="flex gap-2">
                  <button 
                    onClick={() => alert('Support ticket raised. Administrator will assist shortly.')}
                    className="flex-1 py-2 bg-[#1F1F23] hover:bg-[#2C2C32] border border-[#3A3A40] text-white text-[10px] font-bold rounded-lg transition-all cursor-pointer text-center"
                  >
                    Clarification Ticket
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>

      {/* ── FINALIZE SUBMIT CONTEST MODAL ────────────────────────────────────── */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center animate-fadeIn p-4">
          {/* Overlay background */}
          <div 
            onClick={() => setShowSubmitModal(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-all"
          />

          {/* Modal Card */}
          <div className="w-full max-w-md bg-[#0F0F11] border border-[#1F1F23] rounded-2xl p-6 z-10 space-y-6 relative shadow-2xl animate-scaleUp">
            
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-white">Finalize Contest Attempt</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Are you sure you want to lock and finalize your attempt? Once submitted, you cannot make any further changes or solve tasks.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Problems Attempted</span>
                <span className="text-white font-bold font-mono">{rankData.score} / {problems.length} tasks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Current Score</span>
                <span className="text-emerald-500 font-bold font-mono">{rankData.score} {contestInfo?.rule_type === 'ACM' ? 'solved' : 'pts'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Penalty Score</span>
                <span className="text-[#8B5CF6] font-bold font-mono">{rankData.penalty} mins</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-3 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-semibold text-white rounded-xl active:scale-95 transition-all cursor-pointer"
              >
                Go Back
              </button>
              <button 
                onClick={handleSubmitContest}
                className="flex-1 py-3 bg-[#ef4444] hover:bg-[#dc2626] text-white font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-rose-500/10"
              >
                {isSubmitting ? 'Submitting...' : 'Finalize & Lock'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── CONTEST COMPLETED STATE OVERLAY ─────────────────────────────────── */}
      {contestFinished && !dismissedOverlay && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#030303]/95 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-lg bg-[#0F0F11] border border-[#1F1F23] rounded-2xl p-8 space-y-8 text-center shadow-2xl relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#10B981]/5 to-transparent rounded-2xl opacity-50 pointer-events-none" />
            
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/5">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white">CONTEST ATTEMPT COMPLETE</h2>
              <p className="text-xs text-[#A1A1AA] max-w-md mx-auto leading-relaxed">
                Your answers and metrics have been safely logged. You may now explore the lobby and review other problems in read-only view.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl border border-[#1F1F23] bg-[#070708] text-xs max-w-xs mx-auto font-mono">
              <div className="text-center">
                <span className="text-[#A1A1AA] block text-[9px] uppercase font-semibold">Final Score</span>
                <span className="text-emerald-500 text-lg font-black">{rankData.score} {contestInfo?.rule_type === 'ACM' ? 'solved' : 'pts'}</span>
              </div>
              <div className="text-center">
                <span className="text-[#A1A1AA] block text-[9px] uppercase font-semibold">Total Penalty</span>
                <span className="text-[#8B5CF6] text-lg font-black">{rankData.penalty} mins</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button 
                onClick={() => setDismissedOverlay(true)}
                className="px-6 py-3 bg-[#6366F1] hover:bg-[#5254D8] text-white text-xs font-semibold rounded-xl active:scale-95 transition-all cursor-pointer flex-1"
              >
                View Lobby (Read-Only)
              </button>
              <button 
                onClick={() => window.history.pushState(null, '', '/contest')}
                className="px-6 py-3 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-semibold text-[#A1A1AA] hover:text-white rounded-xl active:scale-95 transition-all cursor-pointer flex-1"
              >
                Return to Archives
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
