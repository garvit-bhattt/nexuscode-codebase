import React, { useState, useEffect } from 'react';
import { Server, Cpu, RefreshCw, Trash2, Heart, ShieldAlert, Award, Activity } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminServerMonitor() {
  const [loading, setLoading] = useState(true);
  const [servers, setServers] = useState([]);
  const [token, setToken] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [serverToDelete, setServerToDelete] = useState(null);

  const fetchServers = async () => {
    try {
      const data = await api.getAdminJudgeServers();
      setServers(data?.servers || []);
      setToken(data?.token || '');
    } catch (err) {
      console.error('Failed to load judge servers telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
    const interval = setInterval(fetchServers, 10000);
    return () => clearInterval(interval);
  }, []);

  const getIsOnline = (server) => {
    if (server.is_disabled) return false;
    return server.status === 'normal';
  };

  const handleDeleteClick = (server) => {
    setServerToDelete(server);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!serverToDelete) return;
    try {
      await api.deleteAdminJudgeServer(serverToDelete.hostname);
      setDeleteModalOpen(false);
      setServerToDelete(null);
      fetchServers();
    } catch (err) {
      console.error('Failed to delete judge server:', err);
      alert('Error deleting judge server: ' + err.message);
    }
  };

  const handleDisabledToggle = async (server) => {
    try {
      await api.updateAdminJudgeServer({ id: server.id, is_disabled: !server.is_disabled });
      fetchServers();
    } catch (err) {
      console.error('Failed to update judge server:', err);
    }
  };

  const formatUptime = (seconds) => {
    if (!seconds) return '0s';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}h ${mins}m`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  return (
    <AdminLayout activeTab="admin-servers">
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none flex-1 flex flex-col min-h-0">
        
        {/* Server Token */}
        {token && (
          <div className="bg-[#0A0A0C]/90 border border-[#1F1F23] rounded-2xl p-4 shrink-0">
            <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest block mb-1.5">Judge Server Token</span>
            <code className="text-xs font-mono text-indigo-400 break-all">{token}</code>
          </div>
        )}

        {/* Monitor Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Server size={14} className="text-indigo-400" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Node cluster monitor</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Judge Servers Telemetry
            </h1>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              fetchServers();
            }}
            className="flex items-center gap-2 px-3.5 py-2 bg-[#111114] border border-[#1F1F23] hover:border-indigo-500/20 hover:bg-[#151518] text-white rounded-lg text-xs font-bold transition-all shrink-0"
          >
            <RefreshCw size={14} />
            Refresh Stream
          </button>
        </div>

        {/* Server Grid */}
        <div className="flex-grow min-h-0 overflow-y-auto">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center bg-[#0A0A0C]/90 border border-[#1F1F23] rounded-2xl">
              <div className="h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">Syncing Server Nodes...</span>
            </div>
          ) : servers.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center bg-[#0A0A0C]/90 border border-[#1F1F23] rounded-2xl text-center p-6">
              <ShieldAlert size={36} className="text-[#A1A1AA] mb-3 animate-pulse" />
              <p className="text-xs text-white font-bold mb-1">No Server Nodes Online</p>
              <p className="text-[10px] text-[#A1A1AA] font-bold max-w-sm">
                No active judge servers are registered on the cluster. Ensure docker containers or remote hosts are configured and reporting heartbeats.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
              {servers.map((server) => {
                const online = getIsOnline(server);
                return (
                  <div 
                    key={server.id} 
                    className={`p-5 rounded-2xl border bg-[#0A0A0C]/90 backdrop-blur-md transition-all relative overflow-hidden flex flex-col justify-between ${
                      online 
                        ? 'border-indigo-500/20 hover:border-indigo-500/40 shadow-lg shadow-indigo-500/5' 
                        : 'border-rose-500/25 hover:border-rose-500/45 shadow-lg shadow-rose-500/5'
                    }`}
                  >
                    {/* Background glow based on online status */}
                    <div className={`absolute top-[-10%] right-[-10%] w-[30%] h-[30%] blur-3xl pointer-events-none rounded-full ${
                      online ? 'bg-indigo-500/5' : 'bg-rose-500/5'
                    }`} />

                    <div>
                      {/* Top bar info */}
                      <div className="flex items-start justify-between gap-4 mb-5">
                        <div className="min-w-0">
                          <h3 className="text-sm font-extrabold text-white truncate max-w-[200px] mb-1">
                            {server.hostname || 'Unknown Host'}
                          </h3>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                            online 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                            {online ? 'ONLINE' : 'OFFLINE'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleDisabledToggle(server)}
                            className={`px-2.5 py-1.5 rounded-lg text-[9px] uppercase font-bold border transition-all ${
                              server.is_disabled
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                                : 'bg-[#111114] text-[#A1A1AA] border-[#1F1F23] hover:border-[#2A2A2F]'
                            }`}
                          >
                            {server.is_disabled ? 'Disabled' : 'Enabled'}
                          </button>
                          <button
                            onClick={() => handleDeleteClick(server)}
                            className="p-2 rounded-lg bg-[#111114] border border-[#1F1F23] text-[#A1A1AA] hover:text-rose-400 hover:border-rose-500/20 transition-all"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Health statistics grid */}
                      <div className="grid grid-cols-2 gap-4 border-t border-[#1F1F23] pt-4 mb-6">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-[#111114] text-[#A1A1AA]">
                            <Cpu size={14} />
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-bold text-[#A1A1AA]">CPU Usage</p>
                            <p className="text-xs font-extrabold text-white">{server.cpu_usage != null ? `${server.cpu_usage}%` : 'N/A'}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-[#111114] text-[#A1A1AA]">
                            <Activity size={14} />
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-bold text-[#A1A1AA]">Memory Usage</p>
                            <p className="text-xs font-extrabold text-white">{server.memory_usage != null ? `${server.memory_usage}%` : 'N/A'}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-[#111114] text-[#A1A1AA]">
                            <Award size={14} />
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-bold text-[#A1A1AA]">Task Number</p>
                            <p className="text-xs font-extrabold text-white">{server.task_number || 0}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-[#111114] text-[#A1A1AA]">
                            <Heart size={14} />
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-bold text-[#A1A1AA]">Last Heartbeat</p>
                            <p className="text-xs font-extrabold text-white">
                              {server.last_heartbeat ? `${Math.round((Date.now() - new Date(server.last_heartbeat).getTime()) / 1000)}s ago` : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom stats footer */}
                    <div className="border-t border-[#1F1F23]/60 pt-3 flex flex-wrap gap-2 justify-between text-[10px] font-bold text-[#A1A1AA]">
                      <div className="flex items-center gap-2">
                        <span>IP</span>
                        <span className="font-mono text-white text-[9px] bg-[#111114] px-2 py-0.5 rounded border border-[#1F1F23]">
                          {server.ip || 'Unknown'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>CPU Cores</span>
                        <span className="font-mono text-white text-[9px] bg-[#111114] px-2 py-0.5 rounded border border-[#1F1F23]">
                          {server.cpu_core ?? 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>Judger</span>
                        <span className="font-mono text-white text-[9px] bg-[#111114] px-2 py-0.5 rounded border border-[#1F1F23]">
                          {server.judger_version || 'N/A'}
                        </span>
                      </div>
                      {server.service_url && (
                        <div className="flex items-center gap-2 w-full pt-1">
                          <span>Service URL</span>
                          <code className="font-mono text-indigo-400 text-[9px] bg-[#111114] px-2 py-0.5 rounded border border-[#1F1F23] truncate">
                            {server.service_url}
                          </code>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {deleteModalOpen && serverToDelete && (
          <div className="fixed inset-0 bg-[#000000]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-[#0D0D11] border border-[#1F1F23] rounded-2xl shadow-2xl p-6 relative">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-rose-500 mb-2">Deregister Server Node</h3>
              <p className="text-xs text-white leading-relaxed mb-1.5">
                Are you sure you want to deregister server <strong className="text-indigo-400">"{serverToDelete.hostname}"</strong>?
              </p>
              <p className="text-[10px] text-[#A1A1AA] font-bold leading-relaxed mb-6">
                Warning: Removing this judge server will detach it from the active worker distribution queues. The system will stop sending grading pipelines to this node.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setDeleteModalOpen(false);
                    setServerToDelete(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-[#1F1F23] hover:bg-[#151518] text-xs font-bold text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition-all"
                >
                  Deregister Node
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
