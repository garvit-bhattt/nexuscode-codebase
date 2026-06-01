import React, { useState } from 'react';
import { Layers, Network, Database, ShieldAlert, Cpu, Sparkles, Plus, Play, RotateCcw, Send, Settings, CheckCircle2, AlertTriangle, ArrowRight, FileText, ListTodo } from 'lucide-react';

export default function HLDWorkspace() {
  const [activePanel, setActivePanel] = useState('description'); // description | components | diagnostics | submissions
  const [selectedNode, setSelectedNode] = useState(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticsRun, setDiagnosticsRun] = useState(false);

  // Nodes in our current system canvas
  const [nodes, setNodes] = useState([
    { id: '1', type: 'client', label: 'Mobile/Web Clients', status: 'active', desc: 'React/Swift Frontend apps' },
    { id: '2', type: 'lb', label: 'Nginx Load Balancer', status: 'active', desc: 'SSL Termination & Round Robin forwarding' },
    { id: '3', type: 'gateway', label: 'Auth & Gateway Service', status: 'active', desc: 'Session validation, rate limiter' },
    { id: '4', type: 'cache', label: 'Redis Cache Layer', status: 'active', desc: 'In-memory stores, URL maps' },
    { id: '5', type: 'db', label: 'PostgreSQL Database', status: 'warning', desc: 'Single point of failure (No replica found)' },
    { id: '6', type: 'queue', label: 'Kafka Analytics Stream', status: 'active', desc: 'Ingestion of click stream metrics' }
  ]);

  const toolboxItems = [
    { type: 'client', label: 'Client / App Core', icon: Cpu },
    { type: 'lb', label: 'Load Balancer', icon: Network },
    { type: 'cache', label: 'Memory Cache', icon: Layers },
    { type: 'db', label: 'Database Storage', icon: Database },
    { type: 'queue', label: 'Message Broker', icon: Sparkles }
  ];

  const handleRunDiagnostics = () => {
    setIsDiagnosing(true);
    setTimeout(() => {
      setIsDiagnosing(false);
      setDiagnosticsRun(true);
      setActivePanel('diagnostics');
    }, 1500);
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  return (
    <div className="flex h-screen w-screen bg-[#030303] text-[#F4F4F5] font-sans overflow-hidden">
      {/* ── FAR LEFT: SIGNATURE VERTICAL DOCK ───────────────────────────────── */}
      <div className="w-[52px] bg-[#09090B] border-r border-[#1F1F23]/80 flex flex-col items-center py-4 gap-4 flex-shrink-0">
        <button
          onClick={() => setActivePanel('description')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'description'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Requirements & Info"
        >
          <FileText size={18} />
        </button>

        <button
          onClick={() => setActivePanel('components')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'components'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Architectural Toolbox"
        >
          <Layers size={18} />
        </button>

        <button
          onClick={() => setActivePanel('diagnostics')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'diagnostics'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="AI Diagnostics Report"
        >
          <ShieldAlert size={18} />
        </button>

        <button
          onClick={() => setActivePanel('submissions')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'submissions'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Submission History"
        >
          <ListTodo size={18} />
        </button>

        <div className="flex-1" />
        
        <div className="w-8 h-8 rounded-full bg-[#1F1F23] flex items-center justify-center text-xs font-bold text-white border border-[#3A3A40]">
          NC
        </div>
      </div>

      {/* ── LEFT PANE: DRAG & DROP TOOLBOX & DESCRIPTION ──────────────────── */}
      <div className="w-[30%] h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 animate-fadeIn">
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'Requirements & Target'}
            {activePanel === 'components' && 'HLD Components'}
            {activePanel === 'diagnostics' && 'AI Diagnostics'}
            {activePanel === 'submissions' && 'Submissions Log'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/20">
            Design Canvas
          </span>
        </div>

        {/* Tab Content Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Problem: TinyURL Design</h3>
                <p className="text-xs text-[#A1A1AA] mt-1">Build an API service that maps long URLs to short aliases.</p>
              </div>

              <div className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-3">
                <h4 className="text-xs font-semibold text-[#06B6D4] uppercase tracking-wider">Design Target</h4>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Construct a highly-available, write-scalable URL shortener system scaling to **10 Million active requests daily**.
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-[#06B6D4]">Scale Constraints:</h4>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between border-b border-[#1F1F23] pb-1.5">
                    <span className="text-[#A1A1AA]">Write Ops</span>
                    <span className="text-white font-semibold">100 / sec</span>
                  </div>
                  <div className="flex justify-between border-b border-[#1F1F23] pb-1.5">
                    <span className="text-[#A1A1AA]">Read Ops</span>
                    <span className="text-white font-semibold">10,000 / sec</span>
                  </div>
                  <div className="flex justify-between border-b border-[#1F1F23] pb-1.5">
                    <span className="text-[#A1A1AA]">Data Growth</span>
                    <span className="text-white font-semibold">6 TB / year</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'components' && (
            <div className="space-y-3 animate-fadeIn">
              <p className="text-xs text-[#A1A1AA] pb-2">Add components onto your design grid:</p>
              {toolboxItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg border border-[#1F1F23] bg-[#070708] hover:border-[#6366F1]/50 hover:bg-[#0F0F11] cursor-grab transition-all group animate-fadeIn"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded bg-[#1F1F23] text-[#06B6D4] group-hover:text-white transition-colors">
                        <Icon size={16} />
                      </div>
                      <span className="text-xs font-medium text-white">{item.label}</span>
                    </div>
                    <button className="text-[#52525B] hover:text-[#6366F1] transition-colors">
                      <Plus size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activePanel === 'diagnostics' && (
            <div className="space-y-6 animate-fadeIn">
              {!diagnosticsRun ? (
                <div className="text-center space-y-3 py-10">
                  <ShieldAlert size={36} className="mx-auto text-[#52525B]" />
                  <p className="text-xs text-[#A1A1AA]">Run canvas diagnostics to compile potential failures and bottlenecks.</p>
                </div>
              ) : (
                <div className="space-y-6 animate-fadeIn">
                  <div className="text-center space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">System Score</span>
                    <div className="text-4xl font-extrabold text-[#F59E0B]">74 / 100</div>
                    <p className="text-[11px] text-[#A1A1AA]">Architecture contains Single Points of Failure.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-[#F43F5E]/5 border border-[#F43F5E]/20 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F43F5E]">
                        <AlertTriangle size={14} />
                        SPOF: PostgreSQL (Database)
                      </div>
                      <p className="text-xs text-[#A1A1AA] leading-relaxed">
                        Your relational database layer has no configured master-replica replication. If database server goes offline, writing short URL aliases fails completely.
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-[#F59E0B]/5 border border-[#F59E0B]/20 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B]">
                        <AlertTriangle size={14} />
                        Read bottleneck at API gateway
                      </div>
                      <p className="text-xs text-[#A1A1AA] leading-relaxed">
                        Redirect hits (10k ops/sec) direct traffic directly to auth check without utilizing cache index replication. Consider adding read replication or cache lookup upstream at Nginx.
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-[#10B981]/5 border border-[#10B981]/10 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
                        <CheckCircle2 size={14} />
                        Analytics Queue Configured
                      </div>
                      <p className="text-xs text-[#A1A1AA] leading-relaxed">
                        Good design isolation of analytics tracking via Kafka message broker. High click rates will not throttle client redirects.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-lg font-bold text-white font-sans">Architecture Submissions</h2>
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                <div>
                  <span className="text-[#F59E0B] font-bold block text-sm">Warnings Resolved</span>
                  <span className="text-[#A1A1AA]">2 days ago</span>
                </div>
                <span className="text-white font-bold text-sm">74/100</span>
              </div>
            </div>
          )}
        </div>

        {/* Node Inspector Sheet (Sticky at bottom of left panel) */}
        <div className="p-6 border-t border-[#1F1F23] bg-[#070708] space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
            <Settings size={14} className="text-[#6366F1]" />
            Component Inspector
          </div>
          {selectedNode ? (
            <div className="space-y-2 text-xs animate-fadeIn">
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Selected Node</span>
                <span className="text-[#06B6D4] font-semibold">{selectedNode.label}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Description</span>
                <span className="text-white">{selectedNode.desc}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Status</span>
                <span className={`font-semibold ${selectedNode.status === 'active' ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                  {selectedNode.status === 'active' ? 'Online' : 'Warning'}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#A1A1AA] italic">Click any node on the canvas grid to inspect its configurations.</p>
          )}
        </div>
      </div>

      {/* ── CENTER PANE: CANVAS GRID ──────────────────────────────────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#050506] relative">
        {/* Grid Canvas Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11] z-10">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-white tracking-wider uppercase">System Architecture Canvas</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDiagnosticsRun(false);
                setSelectedNode(null);
              }}
              className="p-1.5 text-[#A1A1AA] hover:text-white rounded hover:bg-[#1F1F23] transition-colors"
              title="Clear Canvas"
            >
              <RotateCcw size={15} />
            </button>
            <button
              onClick={handleRunDiagnostics}
              disabled={isDiagnosing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1F1F23] hover:bg-[#2D2D33] text-white border border-[#3A3A40] rounded transition-all active:scale-95 disabled:opacity-50"
            >
              <Play size={12} className="fill-white" />
              Analyze
            </button>
            <button
              onClick={handleRunDiagnostics}
              disabled={isDiagnosing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10"
            >
              <Send size={12} />
              Validate Architecture
            </button>
          </div>
        </div>

        {/* Canvas Visual Area with Dot Grid */}
        <div className="flex-1 relative overflow-auto p-8" style={{ backgroundImage: 'radial-gradient(#1F1F23 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
          
          {isDiagnosing && (
            <div className="absolute inset-0 bg-[#030303]/70 z-20 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-t-[#6366F1] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <p className="text-sm font-semibold text-[#A1A1AA] tracking-wider uppercase">Tracing data flows & SPOF checks...</p>
            </div>
          )}

          {/* Connected Schema flow nodes */}
          <div className="flex flex-col items-center gap-12 w-full max-w-2xl mx-auto pt-6">
            {/* Layer 1: Client Node */}
            <div
              onClick={() => handleNodeClick(nodes[0])}
              className={`p-4 rounded-xl border w-64 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                selectedNode?.id === '1' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-[#06B6D4] tracking-wider">Client Layer</span>
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              </div>
              <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[0].label}</h3>
              <p className="text-[11px] text-[#A1A1AA] mt-1 line-clamp-1">{nodes[0].desc}</p>
            </div>

            <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />

            {/* Layer 2: Load Balancer */}
            <div
              onClick={() => handleNodeClick(nodes[1])}
              className={`p-4 rounded-xl border w-64 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                selectedNode?.id === '2' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-[#6366F1] tracking-wider">Load Balancer</span>
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              </div>
              <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[1].label}</h3>
              <p className="text-[11px] text-[#A1A1AA] mt-1 line-clamp-1">{nodes[1].desc}</p>
            </div>

            <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />

            {/* Layer 3: Gateway Split Layout */}
            <div className="flex items-center justify-between gap-12 w-full max-w-xl">
              {/* Left gateway path */}
              <div
                onClick={() => handleNodeClick(nodes[2])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '3' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#06B6D4] tracking-wider">Api Gateway</span>
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5 text-ellipsis overflow-hidden whitespace-nowrap">{nodes[2].label}</h3>
              </div>

              {/* Right queue/analytics path */}
              <div
                onClick={() => handleNodeClick(nodes[5])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '6' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#EAB308] tracking-wider">Broker Stream</span>
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5 text-ellipsis overflow-hidden whitespace-nowrap">{nodes[5].label}</h3>
              </div>
            </div>

            <div className="flex justify-between w-full max-w-xl px-20">
              <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />
              <ArrowRight size={16} className="rotate-90 text-[#1F1F23]" />
            </div>

            {/* Layer 4: Storage Layers (Cache & DB) */}
            <div className="flex items-center justify-between gap-12 w-full max-w-xl">
              {/* Cache Layer */}
              <div
                onClick={() => handleNodeClick(nodes[3])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '4' ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#6366F1] tracking-wider">Fast Cache</span>
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[3].label}</h3>
              </div>

              {/* Database Layer with Warning border */}
              <div
                onClick={() => handleNodeClick(nodes[4])}
                className={`p-4 rounded-xl border w-56 bg-[#0F0F11] cursor-pointer transition-all hover:scale-[1.02] ${
                  selectedNode?.id === '5'
                    ? 'border-[#F59E0B] shadow-lg shadow-[#F59E0B]/5'
                    : 'border-[#F59E0B]/40 hover:border-[#F59E0B]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#F59E0B] tracking-wider">Relational DB</span>
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1.5">{nodes[4].label}</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
