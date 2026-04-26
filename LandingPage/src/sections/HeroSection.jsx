import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";

const HeroSection = () => {
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const title = titleRef.current;
    const text = textRef.current;
    if (!title || !text) return;

    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      
      const xPos = (clientX / innerWidth - 0.5) * 30;
      const yPos = (clientY / innerHeight - 0.5) * 30;

      gsap.to(title, {
        x: xPos,
        y: yPos,
        duration: 2,
        ease: "power2.out"
      });

      gsap.to(text, {
        x: xPos * 0.5,
        y: yPos * 0.5,
        duration: 2,
        ease: "power2.out"
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section ref={heroRef} className="relative w-full pt-32 pb-20 md:pt-48 md:pb-32 px-6 lg:px-8 bg-parchment flex flex-col items-center justify-center text-center overflow-hidden">
      
      {/* Decorative Warm Blur (Subtle) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-warm-sand rounded-full blur-[100px] opacity-30 pointer-events-none" />

      <div className="max-w-4xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 ref={titleRef} className="font-serif text-5xl md:text-7xl lg:text-[80px] leading-[1.10] text-anthropic-near-black mb-6 select-none">
            The Academic Nexus <br className="hidden md:block"/> of Code.
          </h1>
          
          <div ref={textRef}>
            <p className="font-sans text-lg md:text-xl text-olive-gray max-w-2xl mx-auto leading-[1.60] mb-10">
              A fully autonomous coding platform for institutions. Run secure evaluations, master algorithms, and foster growth through comprehensive problem sets and gamified mock interviews.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href="https://app.nexuscode.codes"
                className="w-full sm:w-auto bg-anthropic-near-black text-ivory px-8 py-4 rounded-xl text-lg font-bold shadow-ring-terracotta hover:bg-terracotta-brand transition-all duration-300 hover:scale-105"
              >
                Enter Platform
              </a>
              <a 
                href="#proctoring"
                className="w-full sm:w-auto bg-warm-sand text-charcoal-warm px-8 py-4 rounded-xl text-lg font-bold shadow-ring-warm hover:bg-[#e2dfd4] transition-all duration-300"
              >
                Explore Proctoring
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Editorial Separator */}
      <motion.div 
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 96 }}
        transition={{ delay: 1, duration: 1.5 }}
        className="mt-24 w-px bg-border-warm relative z-10"
      />
    </section>
  );
};

export default HeroSection;
