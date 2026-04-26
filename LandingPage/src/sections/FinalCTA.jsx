import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";

const FinalCTA = () => {
  const containerRef = useRef(null);
  const magneticButtonRef = useRef(null);
  const secondaryButtonRef = useRef(null);

  useEffect(() => {
    const handleMagneticEffect = (e, buttonRef) => {
      const button = buttonRef.current;
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      const distance = Math.sqrt(x * x + y * y);
      
      if (distance < 200) {
        gsap.to(button, {
          x: x * 0.3,
          y: y * 0.3,
          duration: 0.5,
          ease: "power2.out"
        });
      } else {
        gsap.to(button, {
          x: 0,
          y: 0,
          duration: 0.8,
          ease: "elastic.out(1, 0.3)"
        });
      }
    };

    const mouseMoveListener = (e) => {
      handleMagneticEffect(e, magneticButtonRef);
      handleMagneticEffect(e, secondaryButtonRef);
    };

    window.addEventListener("mousemove", mouseMoveListener);
    return () => window.removeEventListener("mousemove", mouseMoveListener);
  }, []);

  return (
    <section ref={containerRef} className="w-full py-48 px-6 lg:px-8 bg-parchment relative z-10 overflow-hidden text-center">
      
      {/* Background large "N" with pulsing aura */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none pointer-events-none">
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.02, 0.05, 0.02]
          }}
          transition={{ 
            duration: 10, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="font-serif text-[75vh] text-anthropic-near-black leading-none"
        >
          N
        </motion.div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2 }}
        >
          <span className="text-xs font-sans tracking-[0.4em] uppercase text-terracotta-brand mb-8 block font-bold">The Next Chapter</span>
          <h2 className="font-serif text-5xl md:text-8xl text-anthropic-near-black leading-tight mb-12">
            Master the <br className="hidden md:block" /> Nexus Ecosystem.
          </h2>
          
          <p className="font-sans text-xl lg:text-2xl text-olive-gray max-w-2xl mx-auto mb-20 leading-relaxed italic">
            Join the world's most advanced autonomous evaluation platform. 
            Engineered for high-stakes integrity and absolute academic excellence.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
            <button
              ref={magneticButtonRef}
              onClick={() => window.location.href = "https://app.nexuscode.codes/register"}
              className="group relative w-full sm:w-auto bg-anthropic-near-black text-ivory px-12 py-6 rounded-2xl text-xl font-bold shadow-2xl hover:bg-terracotta-brand transition-colors duration-500 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-3">
                Get Started for Free
                <motion.span 
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  →
                </motion.span>
              </span>
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            
            <button
              ref={secondaryButtonRef}
              onClick={() => window.location.href = "mailto:contact@nexuscode.codes"}
              className="w-full sm:w-auto bg-white/40 backdrop-blur-md text-anthropic-near-black px-12 py-6 rounded-2xl text-xl font-bold border border-border-cream hover:bg-white transition-all shadow-whisper"
            >
              Contact Sales
            </button>
          </div>

          <div className="mt-28 flex flex-col items-center gap-6">
            <div className="h-px w-20 bg-border-cream/50" />
            <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-stone-gray font-bold opacity-30">
              Institutional Grade • Secure Deployment • Trusted by Thousands
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FinalCTA;
