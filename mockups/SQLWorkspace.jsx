import React, { useState } from 'react';
import { Play, Send, RotateCcw, Database, FileText, CheckCircle2, ChevronRight, Terminal, Info, ListTodo } from 'lucide-react';

export default function SQLWorkspace() {
  const [activePanel, setActivePanel] = useState('description'); // description | schema | info | submissions
  const [query, setQuery] = useState('-- Write your SQL query here\nSELECT machine_id, ROUND(AVG(timestamp), 3) AS processing_time\nFROM Activity\nGROUP BY machine_id;');
  const [isExecuting, setIsExecuting] = useState(false);
  const [execStatus, setExecStatus] = useState('idle'); // idle | running | success | error
  const [results, setResults] = useState(null);

  // Simulated Execution Database
  const sampleData = [
    { machine_id: 0, processing_time: 0.895 },
    { machine_id: 1, processing_time: 0.982 },
    { machine_id: 2, processing_time: 0.735 }
  ];

  const handleRunQuery = () => {
    setIsExecuting(true);
    setExecStatus('running');
    setTimeout(() => {
      setIsExecuting(false);
      setExecStatus('success');
      setResults(sampleData);
    }, 1200);
  };

  const handleReset = () => {
    setQuery('-- Write your SQL query here\n');
    setResults(null);
    setExecStatus('idle');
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
          title="Problem Description"
        >
          <FileText size={18} />
        </button>

        <button
          onClick={() => setActivePanel('schema')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'schema'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Database Schema"
        >
          <Database size={18} />
        </button>

        <button
          onClick={() => setActivePanel('info')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'info'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Problem Statistics"
        >
          <Info size={18} />
        </button>

        <button
          onClick={() => setActivePanel('submissions')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'submissions'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Submissions Log"
        >
          <ListTodo size={18} />
        </button>

        <div className="flex-1" />
        
        <div className="w-8 h-8 rounded-full bg-[#1F1F23] flex items-center justify-center text-xs font-bold text-white border border-[#3A3A40]">
          NC
        </div>
      </div>

      {/* ── LEFT PANE: DESCRIPTION & SCHEMA ────────────────────────────────── */}
      <div className="w-[40%] h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0">
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'Problem Description'}
            {activePanel === 'schema' && 'Database Schema'}
            {activePanel === 'info' && 'Information & Tags'}
            {activePanel === 'submissions' && 'Submissions Log'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20">
            Easy
          </span>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn">
              <h1 className="text-2xl font-bold tracking-tight">Average Time of Process per Machine</h1>
              
              <div className="space-y-4 text-[#A1A1AA] text-sm leading-relaxed">
                <p>
                  Table: <code className="bg-[#1F1F23] text-[#F4F4F5] px-1.5 py-0.5 rounded font-mono text-xs">Activity</code>
                </p>

                {/* Visual Schema Table Grid */}
                <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] font-mono text-xs">
                  <div className="grid grid-cols-2 bg-[#0F0F11] border-b border-[#1F1F23] p-2.5 font-bold text-white">
                    <div>Column Name</div>
                    <div>Type</div>
                  </div>
                  <div className="divide-y divide-[#1F1F23]">
                    <div className="grid grid-cols-2 p-2.5">
                      <div className="text-[#06B6D4]">machine_id</div>
                      <div>int</div>
                    </div>
                    <div className="grid grid-cols-2 p-2.5">
                      <div className="text-[#06B6D4]">process_id</div>
                      <div>int</div>
                    </div>
                    <div className="grid grid-cols-2 p-2.5">
                      <div>activity_type</div>
                      <div className="text-[#6366F1]">enum</div>
                    </div>
                    <div className="grid grid-cols-2 p-2.5">
                      <div>timestamp</div>
                      <div>float</div>
                    </div>
                  </div>
                </div>

                <p>
                  The table shows the user activities for a factory website.
                  <br />
                  <code className="text-[#F4F4F5] bg-[#1F1F23] px-1 rounded text-xs">(machine_id, process_id, activity_type)</code> is the primary key of this table.
                </p>
                <p>
                  <code className="text-[#06B6D4]">activity_type</code> is an ENUM of type <code className="text-white">('start', 'end')</code>.
                  <code className="text-[#06B6D4]">timestamp</code> is a float representing the current time in seconds.
                </p>
                <p>
                  Write an SQL query to find the **average time** each machine takes to complete a process.
                  Round the output to **3 decimal places**.
                </p>
              </div>

              {/* Example block */}
              <div className="space-y-3">
                <h3 className="font-bold text-white text-xs uppercase tracking-wider">Example Output:</h3>
                <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] font-mono text-xs">
                  <div className="grid grid-cols-2 bg-[#0F0F11] border-b border-[#1F1F23] p-2.5 text-white font-bold">
                    <div>machine_id</div>
                    <div>processing_time</div>
                  </div>
                  <div className="divide-y divide-[#1F1F23] text-[#A1A1AA]">
                    <div className="grid grid-cols-2 p-2.5">
                      <div>0</div>
                      <div className="text-[#10B981]">0.895</div>
                    </div>
                    <div className="grid grid-cols-2 p-2.5">
                      <div>1</div>
                      <div className="text-[#10B981]">0.982</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'schema' && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Database size={18} className="text-[#6366F1]" />
                Interactive Table Schemas
              </h2>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-2">
                  <span className="text-xs uppercase font-semibold text-[#6366F1]">Table 1</span>
                  <h3 className="font-mono text-sm text-white font-bold">Activity</h3>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">Contains timestamps of processes launched across different factory nodes.</p>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn font-mono text-xs">
              <h2 className="text-lg font-bold text-white font-sans">Database Engine Metadata</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase">RDBMS Dialect</span>
                  <span className="text-white font-bold text-sm">PostgreSQL / MySQL</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase">Query Timeout</span>
                  <span className="text-white font-bold text-sm">1500 ms</span>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn">
              <h2 className="text-lg font-bold text-white">Your Query Submissions</h2>
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] text-xs font-mono flex items-center justify-between">
                <div>
                  <span className="text-[#10B981] font-bold block text-sm">Accepted</span>
                  <span className="text-[#A1A1AA]">3 hours ago</span>
                </div>
                <span className="text-white font-bold">12 ms</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── RIGHT PANE: EDITOR & OUTPUT ──────────────────────────────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#070708]">
        {/* SQL Query Editor Pane */}
        <div className="h-[60%] flex flex-col border-b border-[#1F1F23]">
          {/* Header Panel */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11]">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Terminal size={16} className="text-[#06B6D4]" />
              SQL QUERY EDITOR
            </div>
            
            {/* Editor Control buttons */}
            <div className="flex items-center gap-2">
              <button 
                onClick={handleReset}
                className="p-1.5 text-[#A1A1AA] hover:text-white rounded hover:bg-[#1F1F23] transition-colors"
                title="Reset Query"
              >
                <RotateCcw size={16} />
              </button>
              <button
                onClick={handleRunQuery}
                disabled={isExecuting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1F1F23] hover:bg-[#2D2D33] text-white border border-[#3A3A40] rounded transition-all active:scale-95 disabled:opacity-50"
              >
                <Play size={12} className="fill-white" />
                Run Code
              </button>
              <button
                onClick={handleRunQuery}
                disabled={isExecuting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10"
              >
                <Send size={12} />
                Submit Query
              </button>
            </div>
          </div>

          {/* Monaco Query Text Area Mockup with line gutter */}
          <div className="flex-1 flex bg-[#0E0E10] font-mono text-sm overflow-hidden border-t border-[#1F1F23]/20">
            {/* Line Numbers Gutter */}
            <div className="py-4 pl-4 pr-2 text-right text-[#52525B] select-none border-r border-[#1F1F23]/30 bg-[#0B0B0C] flex flex-col font-mono text-xs w-12 gap-0.5">
              {Array.from({ length: 15 }, (_, i) => (
                <div key={i + 1} className="h-5 leading-5">{i + 1}</div>
              ))}
            </div>
            {/* Editor Area */}
            <div className="flex-1 p-4 overflow-y-auto">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-full bg-transparent text-[#D4D4D4] outline-none border-none resize-none font-mono focus:ring-0 p-0 leading-5"
                spellCheck="false"
              />
            </div>
          </div>
        </div>

        {/* Console / Output Execution Results Pane */}
        <div className="flex-1 flex flex-col min-h-0 bg-[#0B0B0C]">
          <div className="px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11] text-xs uppercase tracking-wider font-semibold text-[#A1A1AA]">
            Execution Results
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center">
            {execStatus === 'idle' && (
              <div className="text-center space-y-2">
                <Terminal size={32} className="mx-auto text-[#52525B]" />
                <p className="text-sm text-[#A1A1AA]">Run your SQL query to inspect the database response table.</p>
              </div>
            )}

            {execStatus === 'running' && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-t-[#6366F1] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                <p className="text-sm text-[#A1A1AA]">Compiling execution logs...</p>
              </div>
            )}

            {execStatus === 'success' && results && (
              <div className="w-full max-w-xl space-y-4 animate-fadeIn">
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
                    {results.map((row) => (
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
        </div>
      </div>
    </div>
  );
}
