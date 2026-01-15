import React from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  GraduationCap,
  Trophy,
  Cpu,
  LineChart,
  Gamepad2,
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
  return (
    <section
      id="features-v2"
      className="relative py-16 bg-black overflow-hidden"
    >
      {/* Paper.js Floating Circles Background */}
      <div className="absolute inset-0 z-0">
        <FloatingCircles />
      </div>

      <div className="container relative z-10 mx-auto px-6">
        {/* Header */}
        <div className="mb-24 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <div className="text-nexus-orange font-mono text-sm tracking-[0.4em] uppercase mb-4">
              what nexuscode do?
            </div>
          </motion.div>
        </div>

        {/* Feature Grid with staggered animation */}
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
      </div>

      {/* Background Subtle Gradient */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-nexus-orange/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-nexus-purple/5 rounded-full blur-[150px]" />
      </div>
    </section>
  );
};

export default FeaturesV2;
