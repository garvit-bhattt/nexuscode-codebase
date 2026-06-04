import React, { useState, useEffect } from 'react';
import { Users, FileText, CheckCircle, AlertTriangle, Cpu, Activity, Clock, Zap, BarChart2, Shield, Settings, Info } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';
import useAuthStore from '../../store/useAuthStore';

export default function AdminDashboard() {
  const user = useAuthStore(state => state.user);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [queueHealth, setQueueHealth] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activityFilter, setActivityFilter] = useState('all');
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const data = await api.getAdminDashboardInfo();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load admin dashboard telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchQueueHealth = async () => {
    try {
      const data = await api.getQueueHealth();
      setQueueHealth(data);
    } catch (err) {
      console.error('Failed to load queue health status:', err);
    } finally {
      setLoadingQueue(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const logsData = await api.getAdminAuditLogs({ offset: 0, limit: 15 });
      setAuditLogs(logsData.entries || []);
    } catch (err) {
      console.error('Failed to load audit logs feed:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const sessData = await api.getSessions();
      if (sessData && sessData.length > 0) {
        setSessions(sessData);
      }
    } catch (err) {
      console.error('Failed to load sessions info:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchQueueHealth();
    fetchAuditLogs();
    fetchSessions();

    const intervalStats = setInterval(fetchDashboardData, 30000);
    const intervalQueue = setInterval(fetchQueueHealth, 15000);

    return () => {
      clearInterval(intervalStats);
      clearInterval(intervalQueue);
    };
  }, []);

  const getFilteredLogs = () => {
    if (!auditLogs) return [];
    if (activityFilter === 'all') return auditLogs;
    if (activityFilter === 'login') return auditLogs.filter(l => l.action.toLowerCase().includes('login'));
    if (activityFilter === 'changes') return auditLogs.filter(l => !l.action.toLowerCase().includes('login'));
    return auditLogs;
  };

  const getSloColor = (status) => {
    if (status === 'healthy') return 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/25';
    if (status === 'warning') return 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/25';
    if (status === 'critical') return 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/25';
    return 'bg-[#71717A]/15 text-[#A1A1AA] border-[#71717A]/25';
  };

  if (loading || !dashboardData) {
    return (
      <AdminLayout activeTab="admin-dashboard">
        <div className="flex-1 flex flex-col items-center justify-center bg-[#030303]">
          <div className="h-10 w-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#A1A1AA] animate-pulse">Initializing Telemetry Stream...</span>
        </div>
      </AdminLayout>
    );
  }

  // Outcome Colors configuration
  const outcomeColors = {
    'AC': '#10B981',
    'WA': '#EF4444',
    'TLE': '#F59E0B',
    'CE': '#8B5CF6',
    'RE': '#EC4899',
    'Others': '#6B7280'
  };

  // Outcome stats mapper
  const mappedOutcomes = () => {
    const rawOutcomes = dashboardData.outcome_stats || [];
    const outcomeMapping = {
      '0': 'AC',
      '-1': 'WA',
      '1': 'TLE',
      '2': 'TLE',
      '-2': 'CE',
      '4': 'RE'
    };
    const counts = {};
    rawOutcomes.forEach(item => {
      const label = outcomeMapping[String(item.result)] || 'Others';
      counts[label] = (counts[label] || 0) + item.count;
    });
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      color: outcomeColors[name] || '#6B7280'
    }));
  };

  const outcomesList = mappedOutcomes();
  const totalMappedOutcomes = outcomesList.reduce((acc, curr) => acc + curr.count, 0) || 1;

  // SVGs layout calculators
  const submissionStats = dashboardData.submission_stats || [];
  const maxSubmissionCount = Math.max(...submissionStats.map(s => s.count), 5) || 5;

  return (
    <AdminLayout activeTab="admin-dashboard">
      <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full select-none">
        
        {/* Row 1: Header banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Global Operations Telemetry</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white bg-clip-text">
              Platform Health & Analytics
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#0D0D11] border border-[#1F1F23] rounded-lg px-4 py-2 text-right">
              <div className="text-[10px] uppercase font-bold text-[#A1A1AA]">Swarm Nodes</div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5 justify-end">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                {dashboardData.judge_server_count} Servers Online
              </div>
            </div>
            <button 
              onClick={() => {
                setLoading(true);
                fetchDashboardData();
                fetchQueueHealth();
                fetchAuditLogs();
                fetchSessions();
              }}
              className="bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/20 hover:bg-[#6366F1]/20 transition-all rounded-lg text-xs font-bold px-4 py-2"
            >
              Force Sync
            </button>
          </div>
        </div>

        {/* Row 2: Info Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Total Users */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#6366F1]/5 blur-2xl rounded-full pointer-events-none" />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Total Users</p>
                <h3 className="text-2xl font-extrabold text-white tracking-tight">{dashboardData.user_count}</h3>
                <span className="text-[9px] font-bold text-[#10B981] mt-1 inline-block">+{dashboardData.today_new_users} new today</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/25 text-[#6366F1]">
                <Users size={16} />
              </div>
            </div>
          </div>

          {/* Card 2: Total Submissions */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#10B981]/5 blur-2xl rounded-full pointer-events-none" />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Submissions</p>
                <h3 className="text-2xl font-extrabold text-white tracking-tight">{dashboardData.total_submission_count}</h3>
                <span className="text-[9px] font-bold text-[#10B981] mt-1 inline-block">+{dashboardData.today_submission_count} processed today</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#10B981]/10 border border-[#10B981]/25 text-[#10B981]">
                <FileText size={16} />
              </div>
            </div>
          </div>

          {/* Card 3: Success Rate */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#F59E0B]/5 blur-2xl rounded-full pointer-events-none" />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Global Success</p>
                <h3 className="text-2xl font-extrabold text-white tracking-tight">{dashboardData.success_rate}%</h3>
                <span className="text-[9px] font-bold text-[#A1A1AA] mt-1 inline-block">Average AC Rate</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/25 text-[#F59E0B]">
                <CheckCircle size={16} />
              </div>
            </div>
          </div>

          {/* Card 4: Problem Metrics */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#EC4899]/5 blur-2xl rounded-full pointer-events-none" />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Problems List</p>
                <h3 className="text-2xl font-extrabold text-white tracking-tight">{dashboardData.problem_count} <span className="text-xs text-[#A1A1AA]">/ {dashboardData.total_problem_count}</span></h3>
                <span className="text-[9px] font-bold text-[#EC4899] mt-1 inline-block">{dashboardData.submission_less_problems} unsubmitted</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#EC4899]/10 border border-[#EC4899]/25 text-[#EC4899]">
                <Activity size={16} />
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Secondary Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-[#1F1F23]/60 bg-[#070709]/50 flex items-center justify-between">
            <div>
              <div className="text-[9px] uppercase font-bold text-[#A1A1AA]">Peak Load Today</div>
              <div className="text-sm font-bold text-white mt-0.5">{dashboardData.peak_load} / min</div>
            </div>
            <Zap size={14} className="text-[#6366F1]" />
          </div>

          <div className="p-4 rounded-xl border border-[#1F1F23]/60 bg-[#070709]/50 flex items-center justify-between">
            <div>
              <div className="text-[9px] uppercase font-bold text-[#A1A1AA]">Active Users Today</div>
              <div className="text-sm font-bold text-white mt-0.5">{dashboardData.today_active_users} users</div>
            </div>
            <Users size={14} className="text-[#10B981]" />
          </div>

          <div className="p-4 rounded-xl border border-[#1F1F23]/60 bg-[#070709]/50 flex items-center justify-between">
            <div>
              <div className="text-[9px] uppercase font-bold text-[#A1A1AA]">Most Active Batch</div>
              <div className="text-sm font-bold text-white mt-0.5 truncate max-w-[140px]">{dashboardData.active_batch}</div>
            </div>
            <Activity size={14} className="text-[#F59E0B]" />
          </div>

          <div className="p-4 rounded-xl border border-[#1F1F23]/60 bg-[#070709]/50 flex items-center justify-between">
            <div>
              <div className="text-[9px] uppercase font-bold text-[#A1A1AA]">Active Noids (1h)</div>
              <div className="text-sm font-bold text-white mt-0.5">{dashboardData.active_noids} bots</div>
            </div>
            <Cpu size={14} className="text-[#EC4899]" />
          </div>
        </div>

        {/* Row 4: Queue Health & Live Activity SLO */}
        <div className="rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1F1F23] flex items-center justify-between bg-[#08080A]/40">
            <div className="flex items-center gap-2">
              <Cpu size={16} className="text-indigo-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-white">Queue Pipeline Health & SLO</h3>
            </div>
            {queueHealth?.slo && (
              <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${getSloColor(queueHealth.slo.status)}`}>
                {queueHealth.slo.status}
              </span>
            )}
          </div>

          <div className="p-5">
            {loadingQueue ? (
              <div className="h-24 flex items-center justify-center">
                <div className="h-6 w-6 border-2 border-[#6366F1] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : queueHealth ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(queueHealth.queues || {}).map(([name, info]) => (
                    <div key={name} className="p-3.5 rounded-xl bg-[#111114]/40 border border-[#1F1F23]/80">
                      <div className="text-[9px] font-bold uppercase text-[#A1A1AA] tracking-wide truncate">{name}</div>
                      <div className="text-lg font-black text-white mt-1">{info.pending || 0}</div>
                      <div className="text-[8px] font-bold text-[#EF4444] mt-0.5">Pending Messages</div>
                    </div>
                  ))}

                  <div className="p-3.5 rounded-xl bg-[#111114]/40 border border-[#1F1F23]/80">
                    <div className="text-[9px] font-bold uppercase text-[#A1A1AA] tracking-wide">Active Submissions</div>
                    <div className="text-lg font-black text-white mt-1">
                      {(queueHealth.submissions?.pending || 0) + (queueHealth.submissions?.waiting || 0)}
                    </div>
                    <div className="text-[8px] font-bold text-[#10B981] mt-0.5">In judging + Queued</div>
                  </div>

                  {queueHealth.submissions?.oldest_age_seconds !== null && (
                    <div className="p-3.5 rounded-xl bg-[#111114]/40 border border-[#1F1F23]/80">
                      <div className="text-[9px] font-bold uppercase text-[#A1A1AA] tracking-wide">Oldest Pending Age</div>
                      <div className="text-lg font-black text-[#F59E0B] mt-1">
                        {queueHealth.submissions.oldest_age_seconds}s
                      </div>
                      <div className="text-[8px] font-bold text-[#A1A1AA] mt-0.5">Maximum Queue Delay</div>
                    </div>
                  )}
                </div>

                {queueHealth.slo?.warnings && queueHealth.slo.warnings.length > 0 && (
                  <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-xs text-red-400 space-y-1">
                    {queueHealth.slo.warnings.map((w, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <AlertTriangle size={12} className="shrink-0" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#A1A1AA] text-center py-4">No health diagnostics available</p>
            )}
          </div>
        </div>

        {/* Row 5: SVG Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Submission and User Growth Chart */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-white mb-6 flex items-center gap-2">
              <BarChart2 size={15} className="text-[#6366F1]" />
              Submission & User Growth (14 Days)
            </h3>

            <div className="w-full h-[220px]">
              <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                {/* Horizontal guide lines */}
                <line x1="30" y1="20" x2="480" y2="20" stroke="#1F1F23" strokeWidth="1" strokeDasharray="4" />
                <line x1="30" y1="80" x2="480" y2="80" stroke="#1F1F23" strokeWidth="1" strokeDasharray="4" />
                <line x1="30" y1="140" x2="480" y2="140" stroke="#1F1F23" strokeWidth="1" strokeDasharray="4" />
                <line x1="30" y1="170" x2="480" y2="170" stroke="#1F1F23" strokeWidth="1" />

                {/* Draw submission growth line */}
                {(() => {
                  const points = submissionStats.map((s, idx) => {
                    const x = 30 + (idx * (450 / 13));
                    const y = 170 - (s.count / maxSubmissionCount * 150);
                    return `${x},${y}`;
                  }).join(' ');

                  return (
                    <>
                      <polyline
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2.5"
                        points={points}
                      />
                      {/* Dots on line */}
                      {submissionStats.map((s, idx) => {
                        const x = 30 + (idx * (450 / 13));
                        const y = 170 - (s.count / maxSubmissionCount * 150);
                        return (
                          <circle key={idx} cx={x} cy={y} r="3" fill="#10B981" className="hover:r-5 transition-all cursor-pointer" />
                        );
                      })}
                    </>
                  );
                })()}

                {/* Y-Axis labels */}
                <text x="5" y="25" fill="#A1A1AA" fontSize="8" fontWeight="bold">{maxSubmissionCount}</text>
                <text x="5" y="85" fill="#A1A1AA" fontSize="8" fontWeight="bold">{Math.round(maxSubmissionCount / 2)}</text>
                <text x="5" y="173" fill="#A1A1AA" fontSize="8" fontWeight="bold">0</text>

                {/* X-Axis labels */}
                {submissionStats.map((s, idx) => {
                  if (idx % 3 !== 0) return null;
                  const x = 30 + (idx * (450 / 13));
                  const dateParts = s.date.split('-');
                  const displayDate = `${dateParts[1]}/${dateParts[2]}`;
                  return (
                    <text key={idx} x={x} y="190" fill="#A1A1AA" fontSize="8" fontWeight="bold" textAnchor="middle">
                      {displayDate}
                    </text>
                  );
                })}
              </svg>
            </div>
            <div className="flex items-center gap-4 justify-center mt-3 text-[10px] font-bold">
              <div className="flex items-center gap-1.5 text-[#10B981]">
                <span className="w-3 h-1 bg-[#10B981] inline-block rounded-full" /> Submissions
              </div>
            </div>
          </div>

          {/* Outcome Distribution Pie/Donut Chart */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-white mb-6 flex items-center gap-2">
              <BarChart2 size={15} className="text-[#EC4899]" />
              Submission Outcomes
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              {/* Custom SVG Donut Chart */}
              <div className="flex justify-center h-[180px]">
                <svg className="w-full max-w-[150px] h-full" viewBox="0 0 100 100">
                  {(() => {
                    let accumulatedPercent = 0;
                    return outcomesList.map((outcome, idx) => {
                      const percent = (outcome.count / totalMappedOutcomes) * 100;
                      if (percent === 0) return null;
                      const r = 35;
                      const c = 2 * Math.PI * r;
                      const strokeDashArray = `${(percent / 100) * c} ${c}`;
                      const strokeDashOffset = `-${(accumulatedPercent / 100) * c}`;
                      accumulatedPercent += percent;
                      return (
                        <circle
                          key={idx}
                          cx="50"
                          cy="50"
                          r={r}
                          fill="transparent"
                          stroke={outcome.color}
                          strokeWidth="10"
                          strokeDasharray={strokeDashArray}
                          strokeDashoffset={strokeDashOffset}
                          transform="rotate(-90 50 50)"
                        />
                      );
                    });
                  })()}
                  <circle cx="50" cy="50" r="30" fill="#0A0A0C" />
                  <text x="50" y="53" fill="white" fontSize="9" fontWeight="black" textAnchor="middle">
                    OUTCOMES
                  </text>
                </svg>
              </div>

              {/* Legend with percentages */}
              <div className="space-y-2">
                {outcomesList.map((o, idx) => {
                  const percent = Math.round((o.count / totalMappedOutcomes) * 100);
                  return (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-[#1F1F23]/60 pb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: o.color }} />
                        <span className="font-semibold text-[#F4F4F5]">{o.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{o.count}</span>
                        <span className="text-[10px] text-[#A1A1AA] font-bold">({percent}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Row 6: Analytics Hotspots & High Failure Rates */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Hours Hotspots */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md lg:col-span-2">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-white mb-6 flex items-center gap-2">
              <Clock size={15} className="text-[#F59E0B]" />
              Engagement Hotspots (Hourly Distribution)
            </h3>
            
            {/* Horizontal custom bar list */}
            <div className="space-y-2.5">
              {(dashboardData.hotspots || []).slice(0, 12).map((h, idx) => {
                const maxCount = Math.max(...(dashboardData.hotspots || []).map(item => item.count), 1) || 1;
                const widthPercent = (h.count / maxCount) * 100;
                return (
                  <div key={idx} className="flex items-center gap-3 text-xs">
                    <span className="w-12 font-bold text-[#A1A1AA] shrink-0 text-right">{h.hour}</span>
                    <div className="flex-1 h-3 rounded-full bg-[#111114] overflow-hidden border border-[#1F1F23]">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full transition-all duration-500" 
                        style={{ width: `${widthPercent}%` }} 
                      />
                    </div>
                    <span className="w-8 font-black text-white text-right shrink-0">{h.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* High-Failure Problems */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-white mb-6 flex items-center gap-2">
                <AlertTriangle size={15} className="text-pink-500" />
                High-Failure Challenges
              </h3>

              <div className="space-y-4">
                {(dashboardData.high_failure_problems || []).map((prob, idx) => {
                  const failureRate = Math.round(prob.failure_rate * 100);
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-[#F4F4F5] truncate max-w-[160px]">{prob.title}</span>
                        <span className="font-black text-pink-500 shrink-0">{failureRate}% Failure</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#111114] overflow-hidden border border-[#1F1F23]">
                        <div 
                          className="h-full bg-gradient-to-r from-pink-500 to-rose-600 rounded-full" 
                          style={{ width: `${failureRate}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}

                {(!dashboardData.high_failure_problems || dashboardData.high_failure_problems.length === 0) && (
                  <p className="text-xs text-[#A1A1AA] py-4 text-center">No problem insights logged</p>
                )}
              </div>
            </div>

            <div className="border-t border-[#1F1F23] pt-4 mt-6 text-[10px] text-[#A1A1AA] font-bold leading-relaxed flex items-start gap-2">
              <Info size={12} className="shrink-0 text-[#6366F1] mt-0.5" />
              <span>Only problems with a minimum of 5 submissions are factored in these fail-rates.</span>
            </div>
          </div>
        </div>

        {/* Row 7: Security Audit Feed & Active Sessions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Security Audit Feed */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1F1F23] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-[#10B981]" />
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-white">Security Activity Feed</h3>
              </div>

              <select 
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value)}
                className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs font-bold text-white px-3 py-1.5 outline-none cursor-pointer"
              >
                <option value="all">All Activity</option>
                <option value="login">Logins Only</option>
                <option value="changes">Changes Only</option>
              </select>
            </div>

            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {loadingLogs ? (
                <div className="h-20 flex items-center justify-center">
                  <div className="h-6 w-6 border-2 border-[#10B981] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : getFilteredLogs().length === 0 ? (
                <p className="text-xs text-[#A1A1AA] text-center py-6">No recent security activities logged</p>
              ) : (
                getFilteredLogs().map((log) => {
                  const isLogin = log.action.toLowerCase().includes('login');
                  return (
                    <div key={log.id} className="flex gap-3 text-xs border-b border-[#1F1F23]/60 pb-3 last:border-0 last:pb-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                        isLogin 
                          ? 'bg-[#10B981]/10 border-[#10B981]/20 text-[#10B981]' 
                          : 'bg-[#6366F1]/10 border-[#6366F1]/20 text-[#6366F1]'
                      }`}>
                        <Shield size={13} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-1.5 text-white">
                          <span className="font-extrabold text-white">{log.actor}</span>
                          <span className={`font-semibold ${isLogin ? 'text-[#10B981]' : 'text-[#6366F1]'}`}>{log.action}</span>
                          <span className="text-[#A1A1AA]">{log.model}</span>
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] font-bold mt-0.5 truncate">{log.object_repr}</p>
                        <div className="flex items-center gap-3 text-[10px] text-[#A1A1AA] mt-1.5">
                          <span className="flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                          {log.ip_address && (
                            <span className="font-mono text-[9px] bg-[#111114] px-1.5 py-0.5 rounded border border-[#1F1F23]">
                              {log.ip_address}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Admin Session Profile */}
          <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-white mb-6 flex items-center gap-2">
                <Settings size={15} className="text-indigo-400" />
                Active Session
              </h3>

              <div className="flex items-center gap-3 bg-[#111114]/80 p-3.5 rounded-xl border border-[#1F1F23] mb-6">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#10B981] flex items-center justify-center font-black text-sm text-white">
                  {user?.username ? user.username.slice(0, 2).toUpperCase() : 'AD'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-white truncate">{user?.username || 'Administrator'}</p>
                  <p className="text-[10px] font-bold text-[#A1A1AA]">{user?.admin_type || 'Super Admin'}</p>
                </div>
              </div>

              {sessions.length > 0 && (
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between border-b border-[#1F1F23]/60 pb-1.5">
                    <span className="font-bold text-[#A1A1AA]">Last Activity</span>
                    <span className="text-white font-mono">{sessions[0].last_activity ? new Date(sessions[0].last_activity).toLocaleTimeString() : 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#1F1F23]/60 pb-1.5">
                    <span className="font-bold text-[#A1A1AA]">Session IP</span>
                    <span className="text-white font-mono">{sessions[0].ip || 'Localhost'}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#1F1F23]/60 pb-1.5">
                    <span className="font-bold text-[#A1A1AA]">Browser agent</span>
                    <span className="text-white truncate max-w-[120px]">{sessions[0].user_agent || 'Unknown'}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[#1F1F23] pt-4 mt-6 flex justify-between items-center text-[10px] font-bold text-[#A1A1AA]">
              <span>HTTPS Security</span>
              <span className={`px-2 py-0.5 rounded border ${
                window.location.protocol === 'https:' 
                  ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/25' 
                  : 'bg-rose-500/15 text-rose-500 border-rose-500/25'
              }`}>
                {window.location.protocol === 'https:' ? 'ACTIVE' : 'INSECURE (HTTP)'}
              </span>
            </div>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
