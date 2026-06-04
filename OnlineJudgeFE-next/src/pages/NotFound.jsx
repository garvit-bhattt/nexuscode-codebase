import React from 'react';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  const handleGoHome = () => {
    window.history.pushState(null, '', '/problem');
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#030303] text-[#F4F4F5] overflow-hidden select-none relative font-sans">
      {/* Background ambient blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-500/5 blur-[120px] pointer-events-none rounded-full" />

      {/* 404 Layout Card */}
      <div className="z-10 text-center space-y-6 max-w-md px-6">
        <div className="inline-flex p-4 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-500 mb-2 animate-bounce">
          <ShieldAlert size={36} />
        </div>

        <h1 className="text-6xl font-black tracking-tighter text-white">404</h1>
        
        <h2 className="text-lg font-bold text-[#F4F4F5]">
          Restricted Area or Page Not Found
        </h2>
        
        <p className="text-xs text-[#A1A1AA] leading-relaxed">
          The requested coordinate does not exist on the NexusCode cluster. You may have typed an invalid path or your session credentials do not permit entry to this segment.
        </p>

        <div className="pt-6">
          <button
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20"
          >
            <Home size={14} />
            Return to Safety
          </button>
        </div>
      </div>
    </div>
  );
}
