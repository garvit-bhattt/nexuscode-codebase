import React, { useState } from 'react';
import { Columns, Eye, HelpCircle, Code, ShieldAlert, Cpu, Sparkles, Plus, RotateCcw, Send, Settings, CheckCircle2, AlertTriangle, GitCommit, FileSpreadsheet, FileText, ListTodo } from 'lucide-react';

export default function LLDWorkspace() {
  const [activePanel, setActivePanel] = useState('description'); // description | components | solid-check | code-gen
  const [selectedClass, setSelectedClass] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisRun, setAnalysisRun] = useState(false);

  // Simulated UML Classes
  const [classes, setClasses] = useState([
    {
      id: 'c1',
      name: 'ParkingLot',
      type: 'class',
      fields: ['- levels: List<Level>', '- name: String'],
      methods: ['+ parkVehicle(v: Vehicle): bool', '+ unparkVehicle(v: Vehicle): bool']
    },
    {
      id: 'c2',
      name: 'Level',
      type: 'class',
      fields: ['- floorNumber: int', '- spots: List<ParkingSpot>'],
      methods: ['+ getAvailableSpots(): int']
    },
    {
      id: 'c3',
      name: 'ParkingSpot',
      type: 'class',
      fields: ['- spotId: String', '- isFree: bool', '- vehicleType: VehicleType'],
      methods: ['+ assignVehicle(v: Vehicle): void', '+ removeVehicle(): void']
    },
    {
      id: 'c4',
      name: 'Vehicle',
      type: 'abstract',
      fields: ['# licensePlate: String', '# type: VehicleType'],
      methods: ['+ getLicensePlate(): String']
    }
  ]);

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisRun(true);
      setActivePanel('solid-check');
    }, 1500);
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
          title="Problem Requirements"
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
          title="UML Diagram Tools"
        >
          <Plus size={18} />
        </button>

        <button
          onClick={() => setActivePanel('solid-check')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'solid-check'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="SOLID Principles Audit"
        >
          <ShieldAlert size={18} />
        </button>

        <button
          onClick={() => setActivePanel('code-gen')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
            activePanel === 'code-gen'
              ? 'bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30'
              : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
          }`}
          title="Code Generation Boilerplate"
        >
          <Code size={18} />
        </button>

        <div className="flex-1" />
        
        <div className="w-8 h-8 rounded-full bg-[#1F1F23] flex items-center justify-center text-xs font-bold text-white border border-[#3A3A40]">
          NC
        </div>
      </div>

      {/* ── LEFT PANE: DESCRIPTION & DIAGRAM COMPONENT LIST ───────────────── */}
      <div className="w-[30%] h-full border-r border-[#1F1F23] bg-[#0F0F11] flex flex-col flex-shrink-0 animate-fadeIn">
        {/* Panel Header */}
        <div className="h-12 border-b border-[#1F1F23] bg-[#0B0B0C] flex items-center justify-between px-6">
          <span className="text-xs uppercase tracking-wider font-bold text-[#A1A1AA]">
            {activePanel === 'description' && 'OOP Challenge'}
            {activePanel === 'components' && 'UML Tools'}
            {activePanel === 'solid-check' && 'SOLID Rules Diagnostics'}
            {activePanel === 'code-gen' && 'Java Class Generation'}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
            LLD Design
          </span>
        </div>

        {/* Tab Content Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activePanel === 'description' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h1 className="text-lg font-bold text-white">Design a Parking Lot</h1>
                <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
                  Construct an object-oriented system that manages multi-level parking spaces supporting different vehicle types.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-[#06B6D4] tracking-wider block">Use Cases:</span>
                <ul className="text-xs text-[#A1A1AA] space-y-2 list-disc pl-4 leading-relaxed">
                  <li>Parking lot has multiple floors/levels.</li>
                  <li>Supports Motorcycles, Cars, and Buses.</li>
                  <li>Auto-find closest available slot for vehicle type.</li>
                  <li>Compute parking fees based on ticket timestamp.</li>
                </ul>
              </div>
            </div>
          )}

          {activePanel === 'components' && (
            <div className="space-y-3 animate-fadeIn">
              <p className="text-xs text-[#A1A1AA] pb-1">Select class models to place on diagram grid:</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                  <Plus size={12} className="text-[#06B6D4]" />
                  Class Node
                </button>
                <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                  <Plus size={12} className="text-[#6366F1]" />
                  Interface
                </button>
                <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                  <Plus size={12} />
                  Enum type
                </button>
                <button className="flex items-center gap-1.5 p-2.5 rounded bg-[#070708] border border-[#1F1F23] text-white hover:border-[#6366F1]/50 cursor-pointer">
                  <GitCommit size={12} />
                  Relation
                </button>
              </div>
            </div>
          )}

          {activePanel === 'solid-check' && (
            <div className="space-y-4 animate-fadeIn">
              {!analysisRun ? (
                <div className="text-xs text-[#A1A1AA] italic border border-[#1F1F23] rounded p-3 bg-[#070708]">
                  No validation run has completed yet. Validate your diagram structures to discover decoupling issues.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-lg bg-[#F59E0B]/5 border border-[#F59E0B]/20 space-y-1.5 animate-fadeIn">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B]">
                      <AlertTriangle size={14} />
                      Liskov Substitution Risk
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                      Class <code className="text-white bg-[#1F1F23] px-1 font-mono">Vehicle</code> is an abstract class, but subclasses like <code className="text-white bg-[#1F1F23] px-1 font-mono">Car</code> may overwrite functions causing logic differences. Check state consistency.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#10B981]/5 border border-[#10B981]/15 space-y-1.5 animate-fadeIn">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
                      <CheckCircle2 size={14} />
                      Dependency Inversion Met
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                      Excellent use of polymorphism in referencing <code className="text-white bg-[#1F1F23] px-1 font-mono">List&lt;ParkingSpot&gt;</code> instead of direct arrays in <code className="text-white bg-[#1F1F23] px-1 font-mono">Level</code>.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activePanel === 'code-gen' && (
            <div className="space-y-3 animate-fadeIn">
              <pre className="bg-[#0E0E10] border border-[#1F1F23] p-4 rounded font-mono text-[10px] leading-relaxed text-[#D4D4D4] overflow-x-auto whitespace-pre">
{`// Auto-generated structures for ${selectedClass?.name || 'ParkingLot'}

public class ${selectedClass?.name || 'ParkingLot'} {
    private List<Level> levels;
    private String name;

    public boolean parkVehicle(Vehicle v) {
        // Find slot and occupy
        return true;
    }

    public boolean unparkVehicle(Vehicle v) {
        // Free occupied slot
        return true;
    }
}`}
              </pre>
            </div>
          )}
        </div>

        {/* Component Parameter Inspector (Bottom sticky of Left panel) */}
        <div className="p-6 border-t border-[#1F1F23] bg-[#070708] space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
            <Settings size={14} className="text-[#06B6D4]" />
            Class Parameters
          </div>
          {selectedClass ? (
            <div className="space-y-3 text-xs animate-fadeIn">
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase">Name</span>
                <span className="text-white font-mono text-sm font-semibold">{selectedClass.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase pb-1">Fields ({selectedClass.fields.length})</span>
                <div className="bg-[#0E0E10] border border-[#1F1F23] p-2 rounded font-mono text-[10px] text-white space-y-1">
                  {selectedClass.fields.map((f, i) => <div key={i}>{f}</div>)}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-[#A1A1AA] block uppercase pb-1">Methods ({selectedClass.methods.length})</span>
                <div className="bg-[#0E0E10] border border-[#1F1F23] p-2 rounded font-mono text-[10px] text-white space-y-1">
                  {selectedClass.methods.map((m, i) => <div key={i}>{m}</div>)}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#A1A1AA] italic">Click a class card on the canvas grid to inspect attributes.</p>
          )}
        </div>
      </div>

      {/* ── CENTER PANE: DIAGRAM WORKSPACE ────────────────────────────────── */}
      <div className="flex-1 h-full flex flex-col bg-[#050506] relative">
        <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F1F23] bg-[#0F0F11] z-10">
          <span className="text-xs font-semibold text-white uppercase tracking-wider">UML Diagram Canvas</span>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1F1F23] hover:bg-[#2D2D33] text-white border border-[#3A3A40] rounded transition-all active:scale-95 disabled:opacity-50"
            >
              <Eye size={12} />
              Validate UML
            </button>
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#6366F1] hover:bg-[#5254D8] text-white rounded transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-[#6366F1]/10"
            >
              <Send size={12} />
              Submit LLD
            </button>
          </div>
        </div>

        {/* Canvas Area with grid dots */}
        <div className="flex-1 relative overflow-auto p-6 grid grid-cols-2 gap-6" style={{ backgroundImage: 'radial-gradient(#1F1F23 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
          {isAnalyzing && (
            <div className="absolute inset-0 bg-[#030303]/80 z-20 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-t-[#6366F1] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <p className="text-xs font-semibold text-[#A1A1AA] tracking-wider uppercase">Running OOP analysis and checking constraints...</p>
            </div>
          )}

          {/* Render classes */}
          {classes.map((cls) => (
            <div
              key={cls.id}
              onClick={() => setSelectedClass(cls)}
              className={`rounded-lg border bg-[#0F0F11] overflow-hidden cursor-pointer h-40 transition-all hover:scale-[1.01] ${
                selectedClass?.id === cls.id ? 'border-[#06B6D4] shadow-lg shadow-[#06B6D4]/5' : 'border-[#1F1F23]'
              }`}
            >
              {/* Header */}
              <div className="px-4 py-2 border-b border-[#1F1F23] bg-[#0B0B0C] flex justify-between items-center">
                <span className="font-mono text-xs font-bold text-white">{cls.name}</span>
                <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                  cls.type === 'abstract' ? 'bg-[#6366F1]/10 text-[#6366F1]' : 'bg-[#06B6D4]/10 text-[#06B6D4]'
                }`}>
                  {cls.type}
                </span>
              </div>
              {/* Fields */}
              <div className="p-3 border-b border-[#1F1F23]/80 space-y-1 font-mono text-[10px] text-[#A1A1AA]">
                {cls.fields.map((f, i) => <div key={i}>{f}</div>)}
              </div>
              {/* Methods */}
              <div className="p-3 space-y-1 font-mono text-[10px] text-white">
                {cls.methods.map((m, i) => <div key={i}>{m}</div>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
