import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const audiences = [
  {
    title: "Universities & Colleges",
    description: "Move away from manual grading. Run internal lab exams and midterms with massive concurrency, complete with automated grading against edge-case test suites, saving teaching assistants hundreds of hours."
  },
  {
    title: "Coding Bootcamps",
    description: "Track cohort progress with clear metrics. Simulate real-world backend testing environments so students learn to write production-ready code that passes rigorous CI/CD style pipelines."
  },
  {
    title: "Competitive Programmers",
    description: "A robust, low-latency arena for honing algorithmic efficiency. Tackle an extensive, curated suite of challenges covering everything from basic data structures to advanced dynamic programming."
  }
];

const AudienceSection = () => {
  const sectionRef = useRef(null);
  const ghostRefs = useRef([]);

  useEffect(() => {
    ghostRefs.current.forEach((el) => {
      if (!el) return;
      gsap.fromTo(el, 
        { y: 50 },
        { 
          y: -100, 
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5
          }
        }
      );
    });
  }, []);

  return (
    <section ref={sectionRef} id="about" className="w-full py-24 px-6 lg:px-8 bg-ivory relative z-10 border-t border-border-cream/30">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-16 lg:gap-24 relative">
        
        {/* Left Column: Sticky Heading */}
        <div className="w-full lg:w-2/5">
          <div className="lg:sticky lg:top-32 h-fit">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-xs font-sans tracking-[0.2em] uppercase text-terracotta-brand mb-6 block font-bold">Target Audience</span>
              <h2 className="font-serif text-4xl md:text-6xl lg:text-[72px] leading-[1.1] text-anthropic-near-black mb-6">
                Who is <br /> NexusCode <br /> for?
              </h2>
              <p className="font-sans text-xl text-olive-gray leading-[1.6] max-w-sm italic">
                Built from the ground up to support high-stakes academic evaluations and rigorous individual practice.
              </p>
            </motion.div>
          </div>
        </div>

        {/* Right Column: Narrative Audience Cards */}
        <div className="w-full lg:w-3/5">
          <div className="space-y-12 lg:space-y-32">
            {audiences.map((audience, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                className="relative group lg:pt-16 first:pt-0"
              >
                {/* Large Ghost Number Background with GSAP Parallax */}
                <div 
                  ref={el => ghostRefs.current[index] = el}
                  className="absolute -top-4 lg:-top-6 -left-8 font-serif text-[120px] lg:text-[240px] text-anthropic-near-black/[0.03] select-none pointer-events-none transition-colors group-hover:text-terracotta-brand/[0.08]"
                >
                  0{index + 1}
                </div>

                <div className="relative z-10 pl-8 lg:pl-16">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-px w-12 bg-terracotta-brand/30 group-hover:w-20 transition-all duration-700" />
                    <h3 className="font-serif text-3xl md:text-5xl font-medium text-anthropic-near-black group-hover:text-terracotta-brand transition-colors duration-500">
                      {audience.title}
                    </h3>
                  </div>
                  
                  <p className="font-sans text-xl lg:text-2xl text-charcoal-warm leading-relaxed max-w-2xl">
                    {audience.description}
                  </p>

                  <div className="mt-8 flex items-center space-x-2 text-[10px] font-sans tracking-[0.3em] uppercase text-stone-gray opacity-40 group-hover:opacity-100 transition-opacity duration-700 font-bold">
                    <span>Platform Tier 1.2</span>
                    <span>•</span>
                    <span>Verified</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default AudienceSection;
