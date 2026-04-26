import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, Cpu, Globe, Download, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { Link } from "react-router-dom";

const SecurityScannerUI = () => {
  const [logs, setLogs] = useState(["$ INITIALIZING GUARD..."]);
  const [percent, setPercent] = useState(0);
  const scannerRef = useRef(null);
  const laserRef = useRef(null);

  useEffect(() => {
    // GSAP Scanning Laser Animation
    if (laserRef.current) {
      gsap.to(laserRef.current, {
        top: "100%",
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut"
      });
    }

    const logPool = [
      "$ SCANNING KERNEL MEMORY...",
      "$ NETWORK INTEGRITY: SECURE",
      "$ DETECTING VIRTUAL ENVIRONMENTS: NONE",
      "$ BIOMETRIC HANDSHAKE INITIALIZED",
      "$ SYSTEM LOCKDOWN: ENABLED",
      "$ CLASSIFYING BEHAVIORAL DNA...",
      "$ GUARD ACTIVE: V4.8.2-STABLE"
    ];

    let currentLog = 0;
    const interval = setInterval(() => {
      if (currentLog < logPool.length) {
        setLogs(prev => [...prev.slice(-4), logPool[currentLog]]);
        currentLog++;
      } else {
        clearInterval(interval);
      }
    }, 1500);

    const pInterval = setInterval(() => {
      setPercent(p => p < 100 ? p + 1 : 100);
    }, 50);

    return () => {
      clearInterval(interval);
      clearInterval(pInterval);
    };
  }, []);

  return (
    <div ref={scannerRef} className="w-full h-full bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col font-mono text-[10px] lg:text-[12px] relative">
      {/* GSAP Laser Line */}
      <div 
        ref={laserRef}
        className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-terracotta-brand to-transparent z-30 shadow-[0_0_15px_#B85A3A] opacity-60"
      />

      {/* Header */}
      <div className="bg-[#111] px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Cpu size={14} className="text-terracotta-brand animate-pulse" />
          <span className="text-white/40 tracking-[0.2em] uppercase">Security Engine</span>
        </div>
        <div className="text-white/20">UPTIME: 12:04:22:01</div>
      </div>

      <div className="flex-grow flex flex-col p-6 gap-6">
        {/* Main Scanner Area */}
        <div className="grid grid-cols-2 gap-6 h-1/2">
          <div className="bg-white/5 rounded-xl border border-white/5 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(184,90,58,0.1),transparent)]" />
            <motion.div 
              animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }} 
              transition={{ duration: 2, repeat: Infinity }}
              className="text-terracotta-brand"
            >
              <ShieldCheck size={48} strokeWidth={1.5} />
            </motion.div>
            <div className="mt-4 text-white/40 tracking-widest uppercase text-[9px]">System Integrity Safe</div>
          </div>
          <div className="bg-white/5 rounded-xl border border-white/5 p-4 flex flex-col justify-end">
            <div className="text-[32px] lg:text-[40px] text-ivory leading-none mb-1 font-sans">{percent}%</div>
            <div className="text-white/30 uppercase tracking-widest text-[10px]">Integrity Check</div>
            <div className="w-full h-1 bg-white/10 mt-4 overflow-hidden rounded-full">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                className="h-full bg-terracotta-brand shadow-[0_0_10px_#B85A3A]"
              />
            </div>
          </div>
        </div>

        {/* Ticker / Logs */}
        <div className="flex-grow bg-[#000] rounded-xl border border-white/5 p-4 flex flex-col gap-2">
          <div className="flex justify-between items-center mb-2 pb-2 border-b border-white/10">
            <span className="text-white/20">LOGGING_STREAM</span>
            <span className="text-terracotta-brand/60 underline">v4.8.2</span>
          </div>
          {logs.map((log, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, x: -5 }} 
              animate={{ opacity: 1, x: 0 }}
              className="text-white/50"
            >
              {log}
            </motion.div>
          ))}
          <motion.span 
            animate={{ opacity: [1, 0] }} 
            transition={{ duration: 0.8, repeat: Infinity }}
            className="w-2 h-3 bg-terracotta-brand/40"
          />
        </div>
      </div>

      <div className="px-6 py-4 bg-terracotta-brand/5 border-t border-terracotta-brand/10 flex justify-between items-center text-[10px]">
        <div className="flex gap-4">
          <span className="text-terracotta-brand">CORE_TEMP: 32°C</span>
          <span className="text-white/20">ENCRYPTION: AES-256</span>
        </div>
        <span className="text-green-500 font-bold uppercase tracking-widest">Safe Environment</span>
      </div>
    </div>
  );
};

const ProctorSection = () => {
  return (
    <section id="proctoring" className="w-full py-32 px-6 lg:px-8 bg-anthropic-near-black relative z-10 overflow-hidden">
      
      {/* Heavy Grid Background Texture */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: `radial-gradient(#fff 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />
      
      {/* Decorative dark ring glow */}
      <div className="absolute top-[10%] -right-[10%] w-[600px] h-[600px] rounded-full border border-white opacity-[0.02]" />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 lg:gap-24 relative z-10">
        
        {/* Text Content */}
        <div className="w-full lg:w-1/2 order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-xs font-sans tracking-[0.3em] uppercase text-terracotta-brand mb-6 block font-bold">Absolute Integrity</span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-7xl text-ivory mb-8 leading-[1.1]">
              Anti-Cheat <br /> Guard System
            </h2>
            <p className="font-sans text-xl text-warm-silver mb-10 leading-relaxed max-w-xl">
              Protect academic integrity with the standalone NexusCode Proctor. Our desktop guardian monitors the environment, prevents unauthorized tab switching, and uses advanced code fingerprinting to detect plagiarism before it happens.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
              <div className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl group/card hover:bg-white/[0.05] transition-colors">
                <Lock className="text-terracotta-brand mb-4 opacity-60 group-hover/card:opacity-100 transition-opacity" size={20} />
                <div className="text-ivory font-serif text-lg mb-1">System Lockdown</div>
                <div className="text-warm-silver/60 text-sm leading-relaxed">Prevents unauthorized background processes and screen sharing.</div>
              </div>
              <div className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl group/card hover:bg-white/[0.05] transition-colors">
                <Globe className="text-terracotta-brand mb-4 opacity-60 group-hover/card:opacity-100 transition-opacity" size={20} />
                <div className="text-ivory font-serif text-lg mb-1">Fingerprint DNA</div>
                <div className="text-warm-silver/60 text-sm leading-relaxed">Advanced similarity tracking to detect cross-platform code copying.</div>
              </div>
            </div>

            <Link 
              to="/download"
              className="group inline-flex items-center gap-4 bg-pure-white text-anthropic-near-black px-10 py-5 rounded-2xl text-lg font-bold hover:bg-warm-sand transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] active:scale-95"
            >
              Download Proctor App
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
            </Link>
          </motion.div>
        </div>

        {/* The Security Vault UI */}
        <div className="w-full lg:w-1/2 order-1 lg:order-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="w-full aspect-[4/3] relative flex items-center justify-center group"
          >
            {/* Outer Glow */}
            <div className="absolute inset-0 bg-terracotta-brand/5 blur-[100px] rounded-full group-hover:bg-terracotta-brand/10 transition-colors duration-1000" />
            
            <div className="w-full h-full relative z-10 transform group-hover:rotate-1 transition-transform duration-1000">
              <SecurityScannerUI />
            </div>

            {/* Floating Technical Decor */}
            <div className="absolute -bottom-6 -left-6 bg-[#111] border border-white/10 px-4 py-2 rounded-lg text-[10px] font-mono text-white/40 z-20">
              ENCRYPTION_MODE: ACTIVE
            </div>
            <div className="absolute -top-6 -right-6 bg-[#111] border border-white/10 px-4 py-2 rounded-lg text-[10px] font-mono text-terracotta-brand z-20 animate-pulse">
              LIVE_DIAGNOSTICS
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
};

export default ProctorSection;
