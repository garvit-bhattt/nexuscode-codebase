import React from "react";
import { motion } from "framer-motion";

const HeroTypography = () => {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between p-6 md:p-16 lg:p-24 pointer-events-none overflow-hidden">
      {/* Top Section */}
      {/* <div className="flex w-full justify-between items-start">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[30%] pointer-events-auto"
        >
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-sans tracking-tight text-white/90">
            Autonomous
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="text-right pointer-events-auto"
        >
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-sans tracking-tight text-white/90">
            Technologies
          </h1>
        </motion.div>
      </div> */}

      {/* Middle Spacer / Subtle Content could go here */}
      <div className="flex-grow flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 0.15, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="text-[18vw] md:text-[18vw] font-bold text-white tracking-tighter select-none whitespace-nowrap"
        >
          NEXUSCODE
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="flex w-full justify-center md:justify-end items-end">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center md:text-right pointer-events-auto"
        >
          <h1 className="text-4xl md:text-8xl font-sans tracking-[0.05em] text-white/90">
            NexusCode
          </h1>
          <p className="mt-4 text-xs md:text-sm tracking-[0.3em] uppercase text-nexus-orange font-mono">
            The Nexus of Code.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default HeroTypography;
