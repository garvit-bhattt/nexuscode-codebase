import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import * as echarts from 'echarts';
import { BarChart3, Clock, Users, FileText, Trophy, CheckCircle, PlayCircle, Calendar } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminContestAnalysis() {
  const [activeTab, setActiveTab] = useState('insights');
  const [contests, setContests] = useState([]);
  const [contestStats, setContestStats] = useState({});
  const [selectedContestId, setSelectedContestId] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const heatmapRef = useRef(null);
  const timeChartRef = useRef(null);
  const heatmapInstance = useRef(null);
  const timeInstance = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    fetchContests();
    return () => {
      if (heatmapInstance.current) heatmapInstance.current.dispose();
      if (timeInstance.current) timeInstance.current.dispose();
    };
  }, []);

  const fetchContests = async () => {
    try {
      const res = await api.getAdminContestList(0, 100);
      const list = res?.results || [];
      setContests(list);
      if (list.length > 0) {
        const ids = list.map((c) => c.id);
        const stats = await api.getAdminContestStatsBatch(ids);
        if (stats) setContestStats(stats);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const now = new Date();
  const runningContests = contests.filter((c) => {
    const start = new Date(c.start_time);
    const end = new Date(c.end_time);
    return start <= now && now <= end;
  });
  const futureContests = contests.filter((c) => {
    const start = new Date(c.start_time);
    return start > now;
  });
  const previousContests = contests
    .filter((c) => new Date(c.end_time) < now)
    .slice(0, 20);

  const loadContestAnalytics = async (contestId) => {
    if (!contestId) return;
    setLoading(true);
    setAnalyticsData(null);
    try {
      const res = await api.getAdminContestStatsBatch([contestId]);
      setAnalyticsData(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedContestId) return;
    loadContestAnalytics(selectedContestId);
  }, [selectedContestId]);

  useEffect(() => {
    if (!analyticsData || !heatmapRef.current || !timeChartRef.current) return;
    initCharts();
    updateCharts();
  }, [analyticsData]);

  const initCharts = () => {
    if (!heatmapInstance.current && heatmapRef.current) {
      heatmapInstance.current = echarts.init(heatmapRef.current);
    }
    if (!timeInstance.current && timeChartRef.current) {
      timeInstance.current = echarts.init(timeChartRef.current);
    }
  };

  const updateCharts = () => {
    if (!analyticsData) return;
    const data = analyticsData[selectedContestId] || analyticsData;

    const heatmapCategories = ['Low', 'Mid', 'High'];
    const ac = [
      data.Low ? data.Low.AC : 0,
      data.Mid ? data.Mid.AC : 0,
      data.High ? data.High.AC : 0,
    ];
    const failed = [
      data.Low ? data.Low.Total - data.Low.AC : 0,
      data.Mid ? data.Mid.Total - data.Mid.AC : 0,
      data.High ? data.High.Total - data.High.AC : 0,
    ];

    if (heatmapInstance.current) {
      heatmapInstance.current.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { data: ['Passed', 'Failed'], textStyle: { color: '#A1A1AA' } },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: heatmapCategories, axisLabel: { color: '#A1A1AA' } },
        yAxis: { type: 'value', axisLabel: { color: '#A1A1AA' } },
        series: [
          { name: 'Passed', type: 'bar', stack: 'total', data: ac, color: '#10B981' },
          { name: 'Failed', type: 'bar', stack: 'total', data: failed, color: '#EF4444' },
        ],
      });
    }

    if (timeInstance.current && data.time_analysis) {
      const titles = data.time_analysis.map((item) => item.title);
      const times = data.time_analysis.map((item) => item.avg_time);
      timeInstance.current.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: titles, axisLabel: { color: '#A1A1AA', rotate: 20, fontSize: 9 } },
        yAxis: { type: 'value', name: 'Minutes', nameTextStyle: { color: '#A1A1AA' }, axisLabel: { color: '#A1A1AA' } },
        series: [{ data: times, type: 'bar', color: '#6366F1' }],
      });
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statTag = (label, value, color) => (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${color}`}>
      {value}
    </span>
  );

  return (
    <AdminLayout activeTab="admin-contest-analysis">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-xs font-bold border backdrop-blur-md transition-all duration-300 ${
          toast.type === 'error'
            ? 'bg-rose-500/20 border-rose-500/30 text-rose-300'
            : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 size={22} className="text-[#6366F1]" />
          <h1 className="text-lg font-extrabold text-white tracking-tight">Contest Analysis</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl bg-[#0A0A0C] border border-[#1F1F23] w-fit">
          {[
            { id: 'insights', label: 'Contest Insights', icon: BarChart3 },
            { id: 'live', label: 'Live Contests', icon: PlayCircle },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'insights' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Select a Contest</label>
              <select
                value={selectedContestId || ''}
                onChange={(e) => setSelectedContestId(Number(e.target.value) || null)}
                className="w-full max-w-md px-4 py-2.5 rounded-xl bg-[#0F0F11] border border-[#1F1F23] text-xs text-white focus:outline-none focus:border-[#6366F1]/50 transition-colors appearance-none"
              >
                <option value="">-- Select a contest --</option>
                {contests.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            {selectedContestId && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-6"
              >
                <div className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#1F1F23] text-xs font-bold text-white">
                    Problem Difficulty Breakdown
                  </div>
                  <div ref={heatmapRef} style={{ height: 300 }} className="p-4" />
                </div>
                <div className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#1F1F23] text-xs font-bold text-white">
                    Avg. Time to Solve (Minutes)
                  </div>
                  <div ref={timeChartRef} style={{ height: 300 }} className="p-4" />
                </div>
              </motion.div>
            )}

            {!selectedContestId && (
              <div className="flex flex-col items-center justify-center py-20 text-[#A1A1AA]">
                <BarChart3 size={48} className="mb-4 opacity-30" />
                <p className="text-sm font-medium">Select a contest to view analytics</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'live' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Previous Contests */}
            <div className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#1F1F23] flex items-center gap-2">
                <CheckCircle size={14} className="text-[#A1A1AA]" />
                <span className="text-xs font-bold text-white">Previous Contests</span>
              </div>
              <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
                {previousContests.length > 0 ? previousContests.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl border border-[#1F1F23] bg-[#0A0A0C] cursor-pointer hover:border-[#6366F1]/30 transition-all"
                  >
                    <div className="text-xs font-bold text-white">{c.title}</div>
                    <div className="text-[10px] text-[#A1A1AA] mt-1">
                      Ended: {formatDate(c.end_time)}
                    </div>
                    {contestStats[c.id] && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border border-zinc-700 text-zinc-300">
                          <Users size={10} /> {contestStats[c.id].participants}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-700 text-emerald-300">
                          <FileText size={10} /> {contestStats[c.id].submissions}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-700 text-amber-300">
                          ✓ {contestStats[c.id].completion_rate}%
                        </span>
                        {contestStats[c.id].top_score > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border border-rose-700 text-rose-300">
                            <Trophy size={10} /> {contestStats[c.id].top_score}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )) : (
                  <div className="text-center text-[#A1A1AA] text-xs py-8">No previous contests</div>
                )}
              </div>
            </div>

            {/* Running Contests */}
            <div className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#1F1F23] flex items-center gap-2">
                <PlayCircle size={14} className="text-emerald-400" />
                <span className="text-xs font-bold text-white">Running Contests</span>
              </div>
              <div className="p-4 space-y-3">
                {runningContests.length > 0 ? runningContests.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl border border-emerald-500/20 bg-[#0A0A0C] cursor-pointer hover:border-emerald-500/40 transition-all"
                  >
                    <div className="text-xs font-bold text-white">{c.title}</div>
                    <div className="text-[10px] text-[#A1A1AA] mt-1">
                      Ends: {formatDate(c.end_time)}
                    </div>
                  </div>
                )) : (
                  <div className="text-center text-[#A1A1AA] text-xs py-8">No running contests</div>
                )}
              </div>
            </div>

            {/* Future Contests */}
            <div className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#1F1F23] flex items-center gap-2">
                <Calendar size={14} className="text-sky-400" />
                <span className="text-xs font-bold text-white">Future Contests</span>
              </div>
              <div className="p-4 space-y-3">
                {futureContests.length > 0 ? futureContests.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl border border-[#1F1F23] bg-[#0A0A0C] cursor-pointer hover:border-[#6366F1]/30 transition-all"
                  >
                    <div className="text-xs font-bold text-white">{c.title}</div>
                    <div className="text-[10px] text-[#A1A1AA] mt-1">
                      Starts: {formatDate(c.start_time)}
                    </div>
                  </div>
                )) : (
                  <div className="text-center text-[#A1A1AA] text-xs py-8">No upcoming contests</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
