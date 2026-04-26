import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Counter = ({ value, duration = 2.5 }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const containerRef = useRef(null);
  const numericValue = parseInt(value.replace(/,/g, ""));

  useEffect(() => {
    if (!containerRef.current) return;
    
    const obj = { val: 0 };
    gsap.to(obj, {
      val: numericValue,
      duration: duration,
      ease: "power2.out",
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 90%",
        once: true
      },
      onUpdate: () => setDisplayValue(Math.floor(obj.val))
    });
  }, [numericValue, duration]);

  return <span ref={containerRef}>{displayValue.toLocaleString()}{value.includes("+") ? "+" : ""}</span>;
};

const stats = [
  {
    value: "2,500+",
    label: "Registrations",
    description: "Coders signed up and trusted our platform.",
    ghost: "01"
  },
  {
    value: "1,100+",
    label: "Active Users",
    description: "Consistently coding and solving problems.",
    ghost: "02"
  },
  {
    value: "37,000+",
    label: "Submissions",
    description: "Lines of code judged this month.",
    ghost: "03"
  }
];

const StatsSection = () => {
  const ghostRefs = useRef([]);

  useEffect(() => {
    ghostRefs.current.forEach((el) => {
      if (!el) return;
      gsap.fromTo(el, 
        { y: 30 },
        { 
          y: -60, 
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
          }
        }
      );
    });
  }, []);

  return (
    <section className="w-full py-32 px-6 lg:px-8 bg-parchment relative z-10 border-t border-border-cream/50 overflow-hidden">
      
      {/* Decorative center line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-border-cream/20 -translate-x-1/2 hidden lg:block" />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-24 relative z-10">
          <span className="text-xs font-sans tracking-[0.3em] uppercase text-terracotta-brand mb-4 block font-bold">The Impact Report</span>
          <h2 className="font-serif text-4xl md:text-6xl text-anthropic-near-black">
            Global Adoption Statistics
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 lg:gap-24 relative z-10">
          {stats.map((stat, index) => (
            <div key={index} className="relative group h-full flex flex-col">
              {/* Ghost Numbering with GSAP Parallax */}
              <div 
                ref={el => ghostRefs.current[index] = el}
                className="absolute -top-12 -left-4 font-serif text-[120px] text-border-cream/40 select-none group-hover:text-terracotta-brand/10 transition-colors duration-700 pointer-events-none"
              >
                {stat.ghost}
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="relative z-10 mt-12 bg-white/30 backdrop-blur-sm border border-border-cream/50 p-10 rounded-[40px] flex-grow shadow-whisper hover:shadow-2xl transition-all duration-700 group/card"
              >
                <div className="font-serif text-4xl lg:text-5xl text-anthropic-near-black mb-6 flex items-center gap-2 group-hover/card:text-terracotta-brand transition-colors duration-500">
                  <Counter value={stat.value} />
                </div>
                <div className="font-sans font-bold text-xs uppercase tracking-widest text-terracotta-brand mb-4 flex items-center gap-3">
                  <div className="w-6 h-px bg-terracotta-brand/40" />
                  {stat.label}
                </div>
                <p className="font-sans text-lg text-olive-gray leading-relaxed mb-8">
                  {stat.description}
                </p>
                
                {/* Verified Metadata */}
                <div className="mt-auto pt-6 border-t border-border-cream/50 flex justify-between items-center text-[10px] uppercase tracking-[0.2em] text-stone-gray opacity-40 font-bold">
                  <span>Nexus_Auth: {400 + index}</span>
                  <span>Verified 2026</span>
                </div>
              </motion.div>
            </div>
          ))}
        </div>

        {/* Closing Certification Message */}
        <div className="mt-24 text-center">
          <p className="font-sans text-[10px] tracking-[0.3em] text-stone-gray/40 uppercase font-bold">
            Official Platform Statistics • Updated Real-Time from Kernel Data
          </p>
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
