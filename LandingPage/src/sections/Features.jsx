import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Typed from "typed.js";

const Features = () => {
  const typedRef = useRef(null);
  const typedInstance = useRef(null);

  useEffect(() => {
    if (typedRef.current) {
      typedInstance.current = new Typed(typedRef.current, {
        strings: [
          'NexusCode is a modern coding platform for <span class="text-gradient">students and institutions</span> built for <span class="text-gradient">practice, contests, evaluations,</span> and real skill growth.',
        ],
        typeSpeed: 5,
        startDelay: 50,
        showCursor: true,
        cursorChar: "|",
        contentType: "html",
      });
    }

    return () => {
      if (typedInstance.current) {
        typedInstance.current.destroy();
      }
    };
  }, []);

  return (
    <section
      id="features"
      className="relative pt-16 md:pt-32 pb-8 bg-nexus-dark/50"
    >
      <div className="container relative z-10 mx-auto px-6">
        <div className="mb-12 md:mb-24 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <div className="text-nexus-orange font-mono text-sm tracking-[0.4em] uppercase mb-4">
              what makes nexuscode unique?
            </div>

            <h2 className="text-3xl md:text-6xl lg:text-7xl font-extrabold text-white mb-8 leading-tight min-h-[160px] md:min-h-[280px]">
              <span ref={typedRef}></span>
            </h2>
          </motion.div>
        </div>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-nexus-orange/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-nexus-purple/5 rounded-full blur-[150px]" />
      </div>

      <style>{`
        .text-gradient {
          /* background: linear-gradient(90deg, #00ff88, #34d399); */
          background: linear-gradient(90deg, #ff6b35, #ff7f50);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .typed-cursor {
          /* color: #00ff88; */
          color: #ff6b35;
          font-weight: 100;
          animation: blink 0.7s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </section>
  );
};

export default Features;
