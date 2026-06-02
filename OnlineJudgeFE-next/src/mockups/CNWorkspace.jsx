import React, { useState, useRef } from 'react';
import { Network, ArrowRight, ShieldAlert, Cpu, Sparkles, RotateCcw, Send, Settings, CheckCircle2, Terminal, FileText, ListTodo, BookOpen, MessageSquare, Info, SendHorizontal, TerminalSquare } from 'lucide-react';

export default function CNWorkspace() {
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(35); // percentage of width minus dock

  const [activePanel, setActivePanel] = useState('description'); // description | info | trace | routing-table | editorial | discussion | submissions | report
  const [activeConsoleTab, setActiveConsoleTab] = useState('console'); // console | testcase | nexus-ai | notes

  const [execStatus, setExecStatus] = useState('idle'); // idle | running | success
  const [selectedNode, setSelectedNode] = useState(null);

  const [notesText, setNotesText] = useState('// CN Lab Notes: TCP 3-Way Handshake\n- Step 1: Client sends SYN (Seq=X)\n- Step 2: Server sends SYN-ACK (Seq=Y, Ack=X+1)\n- Step 3: Client sends ACK (Seq=X+1, Ack=Y+1)\n- Connection state becomes ESTABLISHED.');
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState([
    { sender: 'ai', text: 'Hello! I am Nexus AI. I can debug router topology configurations, trace routing table hops, and verify protocol handshake packets. Ask me anything!' }
  ]);

  // Network topology nodes
  const [nodes, setNodes] = useState([
    { id: 'A', label: 'Gateway Router A', ip: '192.168.1.1', type: 'router', status: 'online' },
    { id: 'B', label: 'Core Router B', ip: '10.0.0.1', type: 'core', status: 'online' },
    { id: 'C', label: 'Core Router C', ip: '10.0.0.2', type: 'core', status: 'online' },
    { id: 'D', label: 'Endpoint Node D', ip: '172.16.5.4', type: 'endpoint', status: 'online' }
  ]);

  const [packets, setPackets] = useState([
    { step: 1, type: 'SYN', source: 'A', dest: 'B', info: 'Seq=0 Win=64240 Len=0 MSS=1460' },
    { step: 2, type: 'SYN-ACK', source: 'B', dest: 'A', info: 'Seq=0 Ack=1 Win=65535 Len=0' },
    { step: 3, type: 'ACK', source: 'A', dest: 'B', info: 'Seq=1 Ack=1 Win=64240 Len=0' }
  ]);

  const [testCases, setTestCases] = useState([
    {
      id: 1,
      name: 'Case 1: TCP Handshake Seq Verification',
      input: 'Client -> Server socket request:\n- Client Seq: 100\n- Server response SYN-ACK Seq: 200\n- Acknowledgment check: Verified',
      expected: 'Validation trace:\n- Handshake State: ESTABLISHED\n- Client final ACK Seq: 101, Ack: 201\n- Match Status: Success',
      passed: true
    },
    {
      id: 2,
      name: 'Case 2: Shortest Path Hop Trace (OSPF)',
      input: 'Routing topology map hops:\n- Target destination: 172.16.5.4 (Node D)\n- Link weights: A->B (1), B->C (3), C->D (1)',
      expected: 'Validation trace:\n- Computed cost: 2 hops\n- Path: Gateway A -> Core B -> Core C -> Endpoint D',
      passed: true
    }
  ]);

  const handleTraceRoute = () => {
    setExecStatus('running');
    setTimeout(() => {
      setExecStatus('success');
      setActiveConsoleTab('console');
      setPackets([
        { step: 1, type: 'SYN', source: '192.168.1.1', dest: '172.16.5.4', info: 'SYN Request. Seq=100' },
        { step: 2, type: 'SYN-ACK', source: '172.16.5.4', dest: '192.168.1.1', info: 'SYN-ACK Response. Seq=200 Ack=101' },
        { step: 3, type: 'ACK', source: '192.168.1.1', dest: '172.16.5.4', info: 'ACK Established. Seq=101 Ack=201' },
        { step: 4, type: 'HTTP GET', source: '192.168.1.1', dest: '172.16.5.4', info: 'GET /index.html HTTP/1.1' },
        { step: 5, type: 'TCP DATA', source: '172.16.5.4', dest: '192.168.1.1', info: 'Data transfer segment. Len=1460' }
      ]);
    }, 1500);
  };

  const handleSendAi = (e) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;
    const userMsg = aiMessage.trim();
    setAiChat(prev => [...prev, { sender: 'user', text: userMsg }]);
    setAiMessage('');

    setTimeout(() => {
      setAiChat(prev => [
        ...prev,
        { 
          sender: 'ai', 
          text: `In a TCP 3-way handshake, the sequence numbers (SYN, SYN-ACK, ACK) establish connection boundaries. Client starts with Seq=100. Server acknowledges it with Ack=101 and starts its own sequence (Seq=200). Client ends with Seq=101 acknowledging server (Ack=201). This prevents old duplicate connections. Good job!` 
        }
      ]);
    }, 1000);
  };

  // Draggable Resizer (Left Panel Width)
  const handleMouseDown = (e) => {
    e.preventDefault();
    const handleMouseMove = (moveEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const containerW = rect.width - 52; // subtract dock width
      const relativeX = moveEvent.clientX - rect.left - 52;
      let newLeftPercentage = (relativeX / containerW) * 100;
      
      if (newLeftPercentage < 15) newLeftPercentage = 15;
      if (newLeftPercentage > 60) newLeftPercentage = 60;
      
      setLeftWidth(newLeftPercentage);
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
      {/* ── FAR LEFT: SIGNATURE VERTICAL DOCK ───────────────────────────────── */}
      <div className="w-[52px] bg-[#09090B] border-r border-[#1F1F23]/80 flex flex-col items-center py-4 gap-4 flex-shrink-0 z-30 justify-between h-full">
        <div className="flex flex-col items-center gap-4 w-full">
          <button
            onClick={() => setActivePanel('description')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'description'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Problem Requirements"
          >
            <FileText size={18} />
          </button>

          <button
            onClick={() => setActivePanel('info')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'info'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="System Statistics"
          >
            <Info size={18} />
          </button>

          <button
            onClick={() => setActivePanel('trace')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'trace'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Wireshark Frame Log"
          >
            <Terminal size={18} />
          </button>

          <button
            onClick={() => setActivePanel('routing-table')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'routing-table'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Forwarding Information Base"
          >
            <Network size={18} />
          </button>

          <button
            onClick={() => setActivePanel('editorial')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'editorial'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Editorial Solutions"
          >
            <BookOpen size={18} />
          </button>

          <button
            onClick={() => setActivePanel('discussion')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'discussion'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Discussion Comments"
          >
            <MessageSquare size={18} />
          </button>

          <button
            onClick={() => setActivePanel('submissions')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activePanel === 'submissions'
                ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-lg shadow-[#6366F1]/5'
                : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
            }`}
            title="Simulation History"
          >
            <ListTodo size={18} />
          </button>
        </div>

        {/* Bottom Report icon button */}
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
      </div>

      {/* ── PANEL 1: REQUIREMENTS & TRACES (Left) ──────────────────────────── */}
      <div 
        style={{ width: `${leftWidth}%` }}
        className="h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 min-w-[200px]"
      >
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6 flex-shrink-0">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'Network Protocols Lab'}
            {activePanel === 'info' && 'Information'}
            {activePanel === 'trace' && 'Wireshark Frame Log'}
            {activePanel === 'routing-table' && 'OSPF Forwarding Table'}
            {activePanel === 'editorial' && 'Editorial Solution'}
            {activePanel === 'discussion' && 'Discussions (12)'}
            {activePanel === 'submissions' && 'Submissions Log'}
            {activePanel === 'report' && 'Report Question Issue'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#06B6D4]/10 text-[#06B6D4] border border-[#06B6D4]/20">
            Systems
          </span>
        </div>

        {/* Tab Content Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-5 animate-fadeIn text-xs leading-relaxed">
              <h1 className="text-xl font-bold tracking-tight text-white font-sans">TCP 3-Way Handshake Verification</h1>
              <div className="space-y-4 text-[#A1A1AA]">
                <p>
                  Before any data transmission occurs over a connection-oriented TCP link, the endpoint nodes must establish a logical socket handshake.
                </p>
                <p className="font-semibold text-white">Objective Tasks:</p>
                <ul className="list-disc pl-4 space-y-2">
                  <li>Configure the correct SYN flags from client sockets.</li>
                  <li>Track next-hop router IP nodes correctly in the path header.</li>
                  <li>Verify that sequence and acknowledgment numbers increment correctly during synchronization steps.</li>
                </ul>
              </div>

              <div className="p-4 rounded-lg bg-[#070708] border border-[#1F1F23] space-y-3 font-mono">
                <span className="text-[10px] uppercase font-bold text-[#6366F1] tracking-wider block">Topology Hops Cost:</span>
                <div className="space-y-1 text-[#A1A1AA]">
                  <div className="flex justify-between">
                    <span>Router A ── Router B</span>
                    <span className="text-white">Cost: 1</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Router B ── Router C</span>
                    <span className="text-white">Cost: 3</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Router C ── Router D</span>
                    <span className="text-white">Cost: 1</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'info' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Difficulty</span>
                  <span className="text-[#F59E0B] font-extrabold text-lg">Mid</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Success Rate</span>
                  <span className="text-white font-extrabold text-lg">84.6%</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Attempts</span>
                  <span className="text-white font-extrabold text-lg">26</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Total Accepted</span>
                  <span className="text-white font-extrabold text-lg">22</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Time Limit</span>
                  <span className="text-white font-extrabold text-lg">2000ms</span>
                </div>
                <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-1">
                  <span className="text-[#A1A1AA] block text-[10px] uppercase font-bold tracking-wider">Memory Limit</span>
                  <span className="text-white font-extrabold text-lg">256MB</span>
                </div>
              </div>

              {/* Donut Chart SVG */}
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Submission Statistics</span>
                  <span className="text-[#A1A1AA] font-mono">26 Total</span>
                </div>
                <div className="flex items-center justify-center py-2 relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="48" stroke="#1F1F23" strokeWidth="10" fill="transparent" />
                    <circle cx="64" cy="64" r="48" stroke="#10B981" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 255.1} /> {/* ~84.6% */}
                    <circle cx="64" cy="64" r="48" stroke="#F43F5E" strokeWidth="10" fill="transparent" strokeDasharray="301.6" strokeDashoffset={301.6 - 46.5} transform="rotate(304.5 64 64)" /> {/* ~15.4% */}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-white">84.6%</span>
                    <span className="text-[9px] text-[#A1A1AA] uppercase">Pass</span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs uppercase font-bold text-white tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full border border-blue-500/20 text-[#3B82F6] bg-blue-500/5 font-semibold text-xs transition-colors hover:bg-blue-500/10 cursor-default">
                    Step: Network Engineer
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-rose-500/20 text-[#F43F5E] bg-rose-500/5 font-semibold text-xs transition-colors hover:bg-rose-500/10 cursor-default">
                    Topic: Socket Protocols
                  </span>
                  <span className="px-3 py-1.5 rounded-full border border-amber-500/20 text-[#F59E0B] bg-amber-500/5 font-semibold text-xs transition-colors hover:bg-amber-500/10 cursor-default">
                    Sub-topic: TCP Handshakes
                  </span>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'trace' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] text-xs font-mono">
                <div className="grid grid-cols-4 bg-[#0F0F11] border-b border-[#1F1F23] p-2.5 font-bold text-white">
                  <div>Protocol</div>
                  <div>Source</div>
                  <div>Dest</div>
                  <div>Flags</div>
                </div>
                <div className="divide-y divide-[#1F1F23]/80">
                  {packets.map((pkt, idx) => (
                    <div key={idx} className="grid grid-cols-4 p-2.5 hover:bg-[#131317]">
                      <div className="text-[#6366F1] font-semibold">{pkt.type}</div>
                      <div>{pkt.source}</div>
                      <div>{pkt.dest}</div>
                      <div className="text-[#10B981] overflow-hidden text-ellipsis whitespace-nowrap">{pkt.info.split(' ')[0]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePanel === 'routing-table' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] text-xs font-mono">
                <div className="grid grid-cols-3 bg-[#0F0F11] border-b border-[#1F1F23] p-2.5 font-bold text-white">
                  <div>Destination</div>
                  <div>Gateway</div>
                  <div>Cost</div>
                </div>
                <div className="divide-y divide-[#1F1F23]/80">
                  <div className="grid grid-cols-3 p-2.5">
                    <div>192.168.1.0/24</div>
                    <div className="text-[#06B6D4]">Connected</div>
                    <div>0</div>
                  </div>
                  <div className="grid grid-cols-3 p-2.5">
                    <div>10.0.0.0/8</div>
                    <div className="text-[#06B6D4]">Router B</div>
                    <div>1</div>
                  </div>
                  <div className="grid grid-cols-3 p-2.5">
                    <div>172.16.5.0/24</div>
                    <div className="text-[#06B6D4]">Router C</div>
                    <div>2</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'editorial' && (
            <div className="space-y-4 animate-fadeIn text-xs leading-relaxed text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white font-sans">CN Editorial Explanation</h2>
              <p>Verify network segments using OSPF hops. Establish TCP socket states via synchronous flag transitions (SYN, SYN-ACK, ACK).</p>
            </div>
          )}

          {activePanel === 'discussion' && (
            <div className="space-y-4 animate-fadeIn text-[#A1A1AA] text-xs">
              <h2 className="text-sm font-bold text-white">Discussions</h2>
              <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-lg">
                <span className="font-bold text-white block">net_guru · 2 days ago</span>
                <p className="mt-1">Sequence alignment checks must always match client expected values exactly.</p>
              </div>
            </div>
          )}

          {activePanel === 'submissions' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-lg font-bold text-white font-sans font-semibold">Submissions</h2>
              <div className="p-4 rounded-xl border border-[#1F1F23] bg-[#070708] flex items-center justify-between">
                <div>
                  <span className="text-[#10B981] font-bold block text-sm">Trace Matched</span>
                  <span className="text-[#A1A1AA]">4 hours ago</span>
                </div>
                <span className="text-white font-bold text-sm">Hops: 3</span>
              </div>
            </div>
          )}

          {activePanel === 'report' && (
            <div className="space-y-4 animate-fadeIn text-xs">
              <h2 className="text-sm font-bold text-[#F43F5E] font-sans">Report CN Lab Question Issue</h2>
              <textarea 
                placeholder="Describe your issue..."
                className="w-full h-24 bg-transparent border border-[#3A3A40] rounded-lg p-2.5 outline-none text-white text-xs resize-none focus:border-[#6366F1]"
              />
              <button className="w-full py-2 bg-[#F43F5E] text-white font-semibold rounded-lg cursor-pointer">Submit Report</button>
            </div>
          )}
        </div>

        {/* Selected Node Inspector (Sticky bottom) */}
        <div className="p-6 border-t border-[#1F1F23] bg-[#070708] space-y-3 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
            <Settings size={14} className="text-[#06B6D4]" />
            Node Inspector
          </div>
          {selectedNode ? (
            <div className="space-y-2 text-xs font-mono animate-fadeIn">
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Hostname</span>
                <span className="text-white font-bold">{selectedNode.label}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">IP Address</span>
                <span className="text-[#06B6D4]">{selectedNode.ip}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Link State</span>
                <span className="text-[#10B981] font-semibold">{selectedNode.status}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#A1A1AA] italic">Click any node on the topology graph to inspect socket metrics.</p>
          )}
        </div>
      </div>

      {/* ── DRAGGABLE DIVIDER ────────────────────────────────────────────── */}
      <div
        onMouseDown={handleMouseDown}
        className="w-1.5 hover:w-1.5 bg-transparent hover:bg-[#6366F1]/50 cursor-col-resize flex-shrink-0 flex items-center justify-center relative group transition-colors duration-150 z-20"
      >
        <div className="absolute inset-y-0 w-[1px] bg-[#1F1F23] group-hover:bg-[#6366F1]" />
      </div>

      {/* ── PANEL 2: RIGHT PANEL (Topology Graph & Tabs split vertically) ── */}
      <div className="flex-1 h-full flex flex-col bg-[#070708] overflow-hidden">
        
        {/* Top: Topology Display (55%) */}
        <div className="h-[55%] flex flex-col border-b border-[#1F1F23] bg-[#050506] flex-shrink-0 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11] z-10 flex-shrink-0">
            <span className="text-xs font-semibold text-white uppercase tracking-wider">Topology Hops Connectivity Map</span>
            <button
              onClick={handleTraceRoute}
              disabled={execStatus === 'running'}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10 cursor-pointer"
            >
              <Send size={12} />
              Trace Route
            </button>
          </div>

          {/* Visual Map Area */}
          <div className="flex-1 relative overflow-auto p-8 flex flex-col items-center justify-center bg-[#050506]">
            {execStatus === 'running' && (
              <div className="absolute inset-0 bg-[#030303]/60 z-20 flex flex-col items-center justify-center gap-2">
                <div className="w-6 h-6 border-2 border-t-[#06B6D4] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
                <p className="text-xs text-[#A1A1AA] font-mono">Simulating router node packet traversal...</p>
              </div>
            )}

            <div className="flex flex-col items-center gap-4 text-center select-none w-full max-w-[220px]">
              {nodes.map((node, i) => (
                <React.Fragment key={node.id}>
                  <div
                    onClick={() => setSelectedNode(node)}
                    className={`p-3 rounded-xl border bg-[#0F0F11] cursor-pointer transition-all hover:scale-102 w-full ${
                      selectedNode?.id === node.id ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
                    }`}
                  >
                    <span className="text-[9px] uppercase font-bold text-[#A1A1AA] block">{node.type}</span>
                    <h3 className="text-xs font-semibold text-white mt-0.5 text-ellipsis overflow-hidden whitespace-nowrap">{node.label}</h3>
                    <code className="text-[10px] text-[#06B6D4] mt-0.5 block">{node.ip}</code>
                  </div>
                  {i < nodes.length - 1 && (
                    <div className="flex flex-col items-center">
                      <ArrowRight size={12} className="text-[#1F1F23] rotate-90" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom: Tabs Area (Console/Wireshark packet details, Testcases, Nexus AI, Notes) */}
        <div className="flex-1 min-h-0 flex flex-col bg-[#0B0B0C] overflow-hidden">
          {/* Console Header Tabs */}
          <div className="h-11 border-b border-[#1F1F23] bg-[#0F0F11] flex items-center px-4 pt-1 gap-2 flex-shrink-0 overflow-x-auto select-none">
            <button
              onClick={() => setActiveConsoleTab('console')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'console'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <TerminalSquare size={13} />
              Wireshark Logs
            </button>
            <button
              onClick={() => setActiveConsoleTab('testcase')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'testcase'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <CheckCircle2 size={13} />
              Testcases ({testCases.length})
            </button>
            <button
              onClick={() => setActiveConsoleTab('nexus-ai')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'nexus-ai'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Sparkles size={13} className="text-[#06B6D4]" />
              Nexus AI
            </button>
            <button
              onClick={() => setActiveConsoleTab('notes')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeConsoleTab === 'notes'
                  ? 'border-[#6366F1] text-white bg-[#0F0F11]'
                  : 'border-transparent text-[#A1A1AA] hover:text-white'
              }`}
            >
              <FileText size={13} />
              Notes
            </button>
          </div>

          {/* Console / Tabs Content */}
          <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-[#A1A1AA] leading-relaxed max-w-full">
            {activeConsoleTab === 'console' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="border border-[#1F1F23] rounded-lg overflow-hidden bg-[#070708] text-[11px] font-mono">
                  <div className="grid grid-cols-4 bg-[#0F0F11] border-b border-[#1F1F23] p-2.5 font-bold text-white">
                    <div>Step</div>
                    <div>Proto</div>
                    <div>Src/Dst</div>
                    <div>Flags</div>
                  </div>
                  <div className="divide-y divide-[#1F1F23]/80">
                    {packets.map((pkt, idx) => (
                      <div key={idx} className="grid grid-cols-4 p-2.5 hover:bg-[#131317] animate-fadeIn leading-relaxed">
                        <div className="text-[#52525B]">{pkt.step}</div>
                        <div className="text-[#6366F1] font-semibold">{pkt.type}</div>
                        <div className="truncate">{pkt.source} &rarr; {pkt.dest}</div>
                        <div className="text-[#10B981] truncate">{pkt.info}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeConsoleTab === 'testcase' && (
              <div className="space-y-4 animate-fadeIn max-w-full">
                {testCases.map((tc) => (
                  <div key={tc.id} className="p-4 rounded-xl bg-[#070708] border border-[#1F1F23] space-y-2 max-w-full">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white font-sans text-xs">{tc.name}</span>
                      <span className="text-[#10B981] flex items-center gap-1 font-bold">
                        <CheckCircle2 size={12} />
                        Pass
                      </span>
                    </div>
                    <div className="space-y-2 pt-1 max-w-full">
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Input Topology</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-white mt-1 leading-normal max-w-full">{tc.input}</pre>
                      </div>
                      <div className="max-w-full">
                        <span className="text-[10px] text-[#52525B] uppercase block">Expected Outputs</span>
                        <pre className="bg-[#0E0E10] p-2.5 rounded border border-[#1F1F23]/40 overflow-x-auto whitespace-pre-wrap break-all word-break-all text-[11px] text-[#10B981] mt-1 leading-normal max-w-full">{tc.expected}</pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeConsoleTab === 'nexus-ai' && (
              <div className="flex flex-col h-full space-y-4 animate-fadeIn max-w-full">
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {aiChat.map((chat, idx) => (
                    <div key={idx} className={`flex ${chat.sender === 'ai' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`p-3 rounded-xl text-xs max-w-[85%] leading-relaxed border ${
                        chat.sender === 'ai' 
                          ? 'bg-[#0F0F11] border-[#1F1F23] text-white' 
                          : 'bg-[#6366F1]/10 border-[#6366F1]/30 text-white'
                      }`}>
                        <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA] block pb-0.5 font-mono">
                          {chat.sender === 'ai' ? '✦ Nexus AI' : '★ You'}
                        </span>
                        <p>{chat.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendAi} className="border border-[#1F1F23] bg-[#070708] rounded-xl flex items-center p-2 mt-auto">
                  <input
                    type="text"
                    value={aiMessage}
                    onChange={(e) => setAiMessage(e.target.value)}
                    placeholder="Ask AI for networking help..."
                    className="flex-1 bg-transparent text-white outline-none border-none focus:ring-0 p-1 text-xs placeholder-[#52525B]"
                  />
                  <button type="submit" className="p-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5254D8] cursor-pointer">
                    <SendHorizontal size={12} />
                  </button>
                </form>
              </div>
            )}

            {activeConsoleTab === 'notes' && (
              <div className="h-full flex flex-col space-y-3 animate-fadeIn">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="uppercase text-[#52525B] font-bold">Notes Editor</span>
                  <span className="text-[#10B981] flex items-center gap-1 font-semibold">
                    <CheckCircle2 size={10} /> Saved to cloud
                  </span>
                </div>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  className="flex-1 w-full bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-4 outline-none resize-none font-mono text-xs text-[#D4D4D4] focus:border-[#6366F1] leading-relaxed"
                  spellCheck="false"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
