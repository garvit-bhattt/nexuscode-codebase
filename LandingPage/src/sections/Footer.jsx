import React from "react";

const Footer = ({ isDark = false }) => {
  return (
    <footer className={`w-full py-16 px-6 lg:px-8 border-t relative z-10 transition-colors duration-500 ${
      isDark 
        ? "bg-[#0a0a0a] border-white/5" 
        : "bg-ivory border-border-cream"
    }`}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        
        <div className="flex flex-col items-center md:items-start">
          <span className={`font-serif text-2xl tracking-tight font-medium mb-2 ${
            isDark ? "text-ivory" : "text-anthropic-near-black"
          }`}>
            NexusCode
          </span>
          <p className={isDark ? "text-warm-silver/40 text-sm" : "text-olive-gray text-sm"}>
            The Academic Nexus of Code.
          </p>
        </div>

        <div className={`flex gap-8 text-sm ${isDark ? "text-warm-silver/30" : "text-charcoal-warm"}`}>
          <a href="#" className={`transition-colors ${isDark ? "hover:text-terracotta-brand" : "hover:text-terracotta-brand"}`}>Documentation</a>
          <a href="#" className={`transition-colors ${isDark ? "hover:text-terracotta-brand" : "hover:text-terracotta-brand"}`}>Privacy Policy</a>
          <a href="#" className={`transition-colors ${isDark ? "hover:text-terracotta-brand" : "hover:text-terracotta-brand"}`}>Terms of Service</a>
        </div>

      </div>
      
      <div className={`max-w-7xl mx-auto mt-12 text-center text-xs ${isDark ? "text-white/10" : "text-stone-gray"}`}>
        © {new Date().getFullYear()} Autonomous Technologies Group. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
