import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  BookOpen,
  GraduationCap,
  Trophy,
  Cpu,
  LineChart,
  Gamepad2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import BenefitCard from "../components/BenefitCard";
import FloatingCircles from "../components/FloatingCircles";

const features = [
  {
    icon: BookOpen,
    title: "Structured Problem Library",
    description:
      "A curated set of problems organized by difficulty, topic, and learning path, focused on building strong programming fundamentals and job-relevant skills without unnecessary complexity.",
  },
  {
    icon: GraduationCap,
    title: "Academic Evaluation System",
    description:
      "An evaluation framework for internal assessments, mid-semesters, end-semesters, and weekly assignments, allowing institutions to define test cases, control submissions, and assess students at scale.",
  },
  {
    icon: Trophy,
    title: "Practice & Contest Environment",
    description:
      "A unified platform for daily practice and time-bound contests, supporting both individual learning and institution-led private or public competitions.",
  },
  {
    icon: Cpu,
    title: "Automated Code Judging",
    description:
      "A secure judging system that evaluates submissions against predefined test cases, supporting multiple languages with accurate and consistent results.",
  },
  {
    icon: LineChart,
    title: "Performance Tracking & Insights",
    description:
      "Clear submission history and performance analytics for students and educators, enabling progress tracking and data-driven evaluation.",
  },
  {
    icon: Gamepad2,
    title: "Gamified Learning Experience",
    description:
      "Gamification through points, levels, and leaderboards to encourage consistent practice while maintaining academic integrity.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const FeaturesV2 = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const constraintsRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleDragEnd = (event, info) => {
    const threshold = 50;
    if (info.offset.x < -threshold && activeIndex < features.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else if (info.offset.x > threshold && activeIndex > 0) {
      setActiveIndex((prev) => prev - 1);
    }
  };

  return (
    <section
      id="features-v2"
      className="relative py-16 md:py-24 bg-black overflow-hidden"
    >
      {/* Paper.js Floating Circles Background */}
      <div className="absolute inset-0 z-0">
        <FloatingCircles />
      </div>

      <div className="container relative z-10 mx-auto px-6">
        {/* Header */}
        <div className="mb-16 md:mb-24 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <div className="text-nexus-orange font-mono text-xs md:text-sm tracking-[0.4em] uppercase mb-4">
              what nexuscode do?
            </div>
          </motion.div>
        </div>

        {/* Responsive Content */}
        {!isMobile ? (
          /* Desktop Grid */
          <motion.div
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {features.map((feature, index) => (
              <BenefitCard key={index} {...feature} index={index} />
            ))}
          </motion.div>
        ) : (
          /* Mobile Carousel */
          <div className="relative overflow-visible px-4">
            <div ref={constraintsRef} className="overflow-visible">
              <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={handleDragEnd}
                animate={{
                  x: `calc(-${activeIndex * 100}% - ${activeIndex * 1.5}rem)`,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="flex gap-6 cursor-grab active:cursor-grabbing"
              >
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    className="min-w-full"
                    animate={{
                      scale: activeIndex === index ? 1 : 0.9,
                      opacity: activeIndex === index ? 1 : 0.5,
                    }}
                    transition={{ duration: 0.4 }}
                  >
                    <BenefitCard {...feature} index={index} />
                  </motion.div>
                ))}
              </motion.div>
            </div>

            {/* Pagination Dots */}
            <div className="flex justify-center gap-2 mt-12">
              {features.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    activeIndex === index
                      ? "bg-nexus-orange w-6"
                      : "bg-white/20 hover:bg-white/40"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            {/* Hint */}
            <div className="text-center mt-6">
              <span className="text-zinc-600 text-[10px] font-mono uppercase tracking-widest animate-pulse">
                Swipe to explore
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Background Subtle Gradient */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-[400px] md:w-[600px] h-[400px] md:h-[600px] bg-nexus-orange/5 rounded-full blur-[100px] md:blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[400px] md:w-[600px] h-[400px] md:h-[600px] bg-nexus-purple/5 rounded-full blur-[100px] md:blur-[150px]" />
      </div>
    </section>
  );
};

export default FeaturesV2;
