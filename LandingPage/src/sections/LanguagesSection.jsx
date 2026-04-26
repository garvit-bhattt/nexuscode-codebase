import React from "react";
import { motion } from "framer-motion";

const languages = [
  { name: "Python", speed: "12ms", color: "#3776AB" },
  { name: "Java", speed: "15ms", color: "#007396" },
  { name: "C++", speed: "02ms", color: "#00599C" },
  { name: "C", speed: "01ms", color: "#A8B9CC" },
  { name: "JavaScript", speed: "08ms", color: "#F7DF1E" },
  { name: "Go", speed: "05ms", color: "#00ADD8" },
  { name: "Rust", speed: "03ms", color: "#DEA584" },
  { name: "Ruby", speed: "18ms", color: "#CC342D" },
];

const LanguagesSection = () => {
  // Triple the languages to ensure seamless infinite scroll
  const doubledLanguages = [...languages, ...languages, ...languages];

  return (
    <section className="w-full py-20 bg-ivory border-y border-border-cream/50 relative z-10 overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-12 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-8 h-px bg-terracotta-brand/30" />
          <span className="text-xs font-sans tracking-[0.3em] uppercase text-stone-gray font-bold">
            Polyglot Architecture
          </span>
        </div>
        <p className="font-serif text-anthropic-near-black italic text-lg opacity-60">
          Engineered for high-performance execution across any stack.
        </p>
      </div>

      {/* Infinite Ticker */}
      <div className="relative flex overflow-hidden group">
        <motion.div 
          className="flex whitespace-nowrap gap-8"
          animate={{ x: [0, -1400] }}
          transition={{ 
            duration: 40, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        >
          {doubledLanguages.map((lang, index) => (
            <div 
              key={index}
              className="flex-shrink-0 flex flex-col justify-center bg-white/40 backdrop-blur-sm border border-border-cream/50 px-8 py-6 rounded-2xl min-w-[200px] hover:bg-white hover:border-terracotta-brand/20 transition-all duration-500 group/card"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xl font-bold text-anthropic-near-black">{lang.name}</span>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: lang.color }} />
              </div>
              <div className="flex items-end gap-2 text-[10px] tracking-widest uppercase text-stone-gray font-bold">
                <span className="opacity-40">Exec Speed:</span>
                <span className="text-terracotta-brand font-mono group-hover/card:scale-110 transition-transform">{lang.speed}</span>
              </div>
            </div>
          ))}
        </motion.div>
        
        {/* Gradient Masks */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-ivory to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-ivory to-transparent z-10 pointer-events-none" />
      </div>
    </section>
  );
};

export default LanguagesSection;
