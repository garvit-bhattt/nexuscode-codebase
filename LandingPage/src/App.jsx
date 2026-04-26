import React from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./sections/HeroSection";
import MissionSection from "./sections/MissionSection";
import StatsSection from "./sections/StatsSection";
import AudienceSection from "./sections/AudienceSection";
import FeatureGrid from "./sections/FeatureGrid";
import LanguagesSection from "./sections/LanguagesSection";
import ProctorSection from "./sections/ProctorSection";
import FinalCTA from "./sections/FinalCTA";
import Footer from "./sections/Footer";
import CustomCursor from "./components/CustomCursor";

function App() {
  return (
    <div className="w-full min-h-screen bg-parchment font-sans text-anthropic-near-black selection:bg-terracotta-brand/30">
      <CustomCursor />
      <Navbar />
      
      <main>
        <HeroSection />
        <MissionSection />
        <AudienceSection />
        <FeatureGrid />
        <ProctorSection />
        <LanguagesSection />
        <StatsSection />
        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}

export default App;
