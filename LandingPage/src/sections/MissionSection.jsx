import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MissionSection = () => {
  const containerRef = useRef(null);
  const headlineRef = useRef(null);

  useEffect(() => {
    const el = headlineRef.current;
    if (!el) return;
    
    gsap.fromTo(el, 
      { opacity: 0, y: 30 },
      { 
        opacity: 1, 
        y: 0, 
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      }
    );
  }, []);

  return (
    <section ref={containerRef} className="w-full py-32 md:py-48 px-6 lg:px-8 bg-ivory relative z-10 overflow-hidden">
      <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
        
        <div className="mb-12">
          <span className="text-xs font-sans tracking-[0.3em] uppercase text-stone-gray/60 block font-bold">
            The Philosophy
          </span>
        </div>
        
        <h2 ref={headlineRef} className="font-serif text-4xl md:text-6xl text-anthropic-near-black leading-[1.20] mb-12 max-w-none mx-auto">
          We believe the future of technical <br className="hidden md:block"/> 
          <span className="md:whitespace-nowrap">education is <span className="italic text-terracotta-brand border-b border-terracotta-brand/20">completely autonomous.</span></span>
        </h2>
        
        <motion.div 
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="w-16 h-px bg-terracotta-brand/20 mb-12 origin-center"
        />
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.8 }}
          className="font-sans text-xl lg:text-2xl text-olive-gray max-w-2xl mx-auto leading-relaxed"
        >
          By removing the friction of manual evaluation, we enable institutions and individuals to focus on what truly matters: mastery of logic and the art of solving complex problems.
        </motion.p>

      </div>

      {/* Decorative side elements */}
      <div className="absolute top-0 left-0 w-64 h-full bg-gradient-to-r from-parchment/50 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-parchment/50 to-transparent pointer-events-none" />
    </section>
  );
};

export default MissionSection;
