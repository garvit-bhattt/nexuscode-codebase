import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Navbar = ({ isDark = false }) => {
  return (
    <div className="fixed top-6 left-0 right-0 w-full z-50 flex justify-center px-4 pointer-events-none">
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-auto backdrop-blur-xl border rounded-full shadow-whisper px-6 py-3 flex items-center justify-between w-full max-w-4xl transition-colors duration-500 ${
          isDark 
            ? "bg-[#111]/80 border-white/10 text-ivory" 
            : "bg-parchment/80 border-border-cream text-anthropic-near-black"
        }`}
      >
        <Link to="/" className="flex-shrink-0 flex items-center cursor-pointer mr-8 no-underline">
          <span className={`font-serif text-xl tracking-tight font-semibold ${isDark ? "text-ivory" : "text-anthropic-near-black"}`}>
            NexusCode
          </span>
        </Link>

        {/* Center Links (Desktop) */}
        <div className={`hidden md:flex items-center space-x-1 flex-grow justify-center rounded-full px-2 py-1 border shadow-inner transition-colors duration-500 ${
          isDark 
            ? "bg-black/20 border-white/5" 
            : "bg-white/40 border-border-cream/50"
        }`}>
          <a href="#platform" className={`text-[14px] font-medium transition-all px-4 py-1.5 rounded-full ${
            isDark ? "text-warm-silver/60 hover:text-ivory hover:bg-white/5" : "text-olive-gray hover:text-anthropic-near-black hover:bg-white"
          }`}>Platform</a>
          <a href="#proctoring" className={`text-[14px] font-medium transition-all px-4 py-1.5 rounded-full ${
            isDark ? "text-warm-silver/60 hover:text-ivory hover:bg-white/5" : "text-olive-gray hover:text-anthropic-near-black hover:bg-white"
          }`}>Security</a>
          <a href="#about" className={`text-[14px] font-medium transition-all px-4 py-1.5 rounded-full ${
            isDark ? "text-warm-silver/60 hover:text-ivory hover:bg-white/5" : "text-olive-gray hover:text-anthropic-near-black hover:bg-white"
          }`}>About</a>
        </div>

        {/* Right CTAs */}
        <div className="flex items-center space-x-3 ml-8">
          <a 
            href="https://app.nexuscode.codes/login" 
            className={`text-[14px] font-medium px-2 py-2 transition-colors hidden sm:block ${
              isDark ? "text-warm-silver/60 hover:text-ivory" : "text-olive-gray hover:text-anthropic-near-black"
            }`}
          >
            Sign In
          </a>
          <a 
            href="https://app.nexuscode.codes/register" 
            className={`px-5 py-2 rounded-full text-[14px] font-medium border transition-all hover:scale-105 shadow-sm active:scale-95 ${
              isDark 
                ? "bg-terracotta-brand text-ivory border-terracotta-brand hover:brightness-110" 
                : "bg-ivory text-anthropic-near-black border-border-cream hover:bg-warm-sand"
            }`}
          >
            Start Coding
          </a>
        </div>
      </motion.nav>
    </div>
  );
};

export default Navbar;
