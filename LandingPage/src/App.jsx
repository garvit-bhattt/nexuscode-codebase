import React from "react";
import { motion } from "framer-motion";
import CharacterGrid from "./components/CharacterGrid";
import HeroTypography from "./components/HeroTypography";
import Navbar from "./components/Navbar";
import Features from "./sections/Features";
import FeaturesV2 from "./sections/FeaturesV2";
import HowItWorksAndWhoIsItFor from "./sections/HowItWorksAndWhoIsItFor";
import Footer from "./sections/Footer";

import TubesCursor from "./components/TubesCursor";

function App() {
  return (
    <main className="relative w-full bg-black overflow-x-hidden">
      {/* Background Layer - NEW Tubes Cursor */}
      <TubesCursor />

      {/* Background Layer - PRESERVED (OLD DESIGN) 
      <div className="fixed inset-0 z-0">
        <CharacterGrid />
      </div>
      */}

      {/* Spotlight Effect */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 z-[5] pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[800px]"
          style={{
            background: `
              radial-gradient(ellipse 120% 160% at 50% 0%, rgba(255,255,255,0.08) 0%, transparent 85%),
              radial-gradient(ellipse 80% 120% at 50% 0%, rgba(255,255,255,0.12) 0%, transparent 60%)
            `,
            filter: "blur(40px)",
          }}
        />
      </div>

      {/* Navbar */}
      <Navbar />

      {/* Content Layer */}
      <div className="relative z-10 w-full overflow-x-hidden">
        {/* Hero Section */}
        <motion.section
          className="min-h-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <HeroTypography />
        </motion.section>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: true, margin: "-100px" }}
        >
          <Features />
        </motion.div>

        {/* Features V2 Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: true, margin: "-100px" }}
        >
          <FeaturesV2 />
        </motion.div>

        {/* How It Works + Who Is It For */}
        <HowItWorksAndWhoIsItFor />

        {/* Footer */}
        <Footer />
      </div>

      {/* Scroll Overlay */}
      <div className="pointer-events-none fixed inset-0 z-20 bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
    </main>
  );
}

export default App;
