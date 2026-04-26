import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useInView,
} from "framer-motion";
import {
  MousePointer2,
  Code2,
  Play,
  TrendingUp,
  MessageCircle,
  GraduationCap,
  BookOpen,
  Building2,
} from "lucide-react";
import FloatingCircles from "../components/FloatingCircles";

// ============ HOW IT WORKS DATA ============
const steps = [
  {
    number: 1,
    icon: MousePointer2,
    title: "Choose",
    description: "Pick a problem, contest, or assignment.",
  },
  {
    number: 2,
    icon: Code2,
    title: "Code",
    description: "Write code in a clean editor with multi-language support.",
  },
  {
    number: 3,
    icon: Play,
    title: "Execute",
    description: "Run, submit, and get clear outputs or verdicts.",
  },
  {
    number: 4,
    icon: TrendingUp,
    title: "Improve",
    description: "Learn from results. Iterate. Get better.",
  },
  {
    number: 5,
    icon: MessageCircle,
    title: "Discuss",
    description:
      "Share your logic with other devs. Learn different approaches.",
  },
];

// ============ WHO IS IT FOR DATA ============
const audiences = [
  {
    icon: GraduationCap,
    title: "Students",
    description:
      "A structured platform to practice coding, strengthen fundamentals, and prepare effectively for academic evaluations, internships, and placement interviews.",
  },
  {
    icon: BookOpen,
    title: "Educators",
    description:
      "A reliable system to create and manage assignments, tests, and contests without relying on fragmented or manual tools.",
  },
  {
    icon: Building2,
    title: "Institutions",
    description:
      "A scalable coding and evaluation platform designed to integrate smoothly with existing academic workflows and assessment processes.",
  },
];

// ============ STEP CARD COMPONENT ============
const StepCard = ({ step, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay: index * 0.1 }}
    viewport={{ once: true }}
    className="relative bg-black/50 backdrop-blur-xl border border-nexus-orange/20 rounded-2xl p-8 overflow-hidden shadow-[0_0_40px_rgba(255,107,53,0.08)]"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-nexus-orange/[0.02] to-transparent pointer-events-none" />
    <div className="absolute -top-4 -right-2 pointer-events-none select-none">
      <span className="text-[80px] md:text-[120px] lg:text-[180px] font-black leading-none text-white/[0.06]">
        {step.number}
      </span>
    </div>
    <div className="relative z-10">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-nexus-orange/10">
        <step.icon className="h-7 w-7 text-nexus-orange/80" />
      </div>
      <h3 className="mb-3 text-2xl font-bold tracking-tight text-white">
        {step.title}
      </h3>
      <p className="text-sm leading-relaxed text-zinc-400">
        {step.description}
      </p>
    </div>
  </motion.div>
);

// ============ S-CURVE PATH (Cards → Button → For) ============
const SCurvePath = ({ progress }) => {
  // Path flows: Card1 → Card2 → Card3 → Card4 → Card5 → Button → down to "For"
  const pathD = `
    M 80 40
    C 150 40, 200 28, 280 28
    L 380 28
    C 450 28, 500 40, 520 75
    L 520 140
    C 520 180, 480 210, 420 230
    L 320 230
    C 240 230, 180 210, 100 195
    L 80 270
    C 80 320, 140 355, 220 355
    L 300 355
    L 300 420
    L 300 520
  `;

  return (
    <svg
      className="absolute inset-0 w-full pointer-events-none"
      viewBox="0 0 600 560"
      preserveAspectRatio="xMidYMin meet"
      style={{ overflow: "visible", height: "120%" }}
    >
      {/* Background path (subtle dashed) */}
      <path
        d={pathD}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="8 12"
      />

      {/* Animated path (nexus-orange) */}
      <motion.path
        d={pathD}
        fill="none"
        stroke="rgba(255,107,53,0.35)"
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{
          pathLength: progress,
        }}
      />
    </svg>
  );
};

// ============ AUDIENCE CIRCLE COMPONENT ============
const AudienceCircle = ({ audience, index, scrollProgress }) => {
  // Circles activate at 70%, 73%, 76% scroll - when Phase 3 lines reach them
  const activationStart = 0.65 + index * 0.03;
  const isActive = scrollProgress > activationStart;

  const paths = [
    "M100,12 C118,8 135,22 148,38 C158,52 165,70 162,90 C159,110 150,130 135,145 C120,160 98,170 78,165 C58,160 42,145 32,125 C22,105 20,82 28,62 C36,42 55,25 78,18 C88,15 95,13 100,12 Z",
    "M100,10 C122,14 140,28 152,48 C162,65 168,88 160,108 C152,128 138,148 115,158 C95,166 70,165 52,150 C35,135 25,112 25,90 C25,68 38,45 58,30 C78,18 92,12 100,10 Z",
    "M100,8 C115,12 128,18 138,30 C150,45 158,58 160,78 C162,98 158,118 148,135 C138,152 122,165 102,168 C82,171 62,165 48,150 C34,135 25,115 24,95 C23,75 30,55 45,40 C60,25 80,12 100,8 Z",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      viewport={{ once: true }}
      className="relative group"
    >
      <div className="relative w-[240px] h-[240px] md:w-[320px] md:h-[320px] lg:w-[380px] lg:h-[380px] flex items-center justify-center">
        {/* SVG wavy shape - stays WHITE always */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 w-full h-full"
          fill="none"
        >
          <path
            d={paths[index % 3]}
            stroke="rgba(255,255,255,0.15)"
            fill="transparent"
            strokeWidth="1.5"
          />
        </svg>

        {/* Outer morphing circle - subtle emerald green when active */}
        <motion.div
          className="absolute inset-6 rounded-full border-2"
          style={{
            borderRadius: "60% 40% 50% 50% / 50% 60% 40% 50%",
            borderColor: isActive
              ? "rgba(255,107,53,0.2)"
              : "rgba(255,255,255,0.1)",
            boxShadow: isActive ? "0 0 40px rgba(255,107,53,0.08)" : "none",
            transition: "border-color 1s ease, box-shadow 1s ease",
          }}
          animate={{
            borderRadius: [
              "60% 40% 50% 50% / 50% 60% 40% 50%",
              "50% 60% 40% 60% / 60% 40% 60% 40%",
              "40% 50% 60% 40% / 40% 50% 40% 60%",
              "60% 40% 50% 50% / 50% 60% 40% 50%",
            ],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Content - stays white, no emerald effect */}
        <div className="relative z-10 text-center px-10">
          <div className="mb-4 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/5 border border-white/10">
            <audience.icon className="h-5 w-5 text-white" />
          </div>
          <h3 className="mb-3 text-xl font-bold tracking-tight text-white">
            {audience.title}
          </h3>
          <p className="text-zinc-500 text-xs leading-relaxed">
            {audience.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// ============ BRIDGE LINE (Button → For → Circles) with S-curves ============
// Animations start at 40% scroll (0.4) and progress slower
const BridgeLine = ({ scrollProgress }) => {
  // Phase 1: 40% to 55% scroll (dashed becomes solid, line to For)
  const phase1Progress = Math.min(
    1,
    Math.max(0, (scrollProgress - 0.4) / 0.15),
  );
  // Phase 2: 55% to 70% scroll (For to split point)
  const phase2Progress = Math.min(
    1,
    Math.max(0, (scrollProgress - 0.55) / 0.15),
  );
  // Phase 3: 70% to 90% scroll (split to 3 circles)
  const phase3Progress = Math.min(1, Math.max(0, (scrollProgress - 0.7) / 0.2));

  return (
    <svg
      className="absolute left-1/2 -translate-x-1/2 w-full max-w-4xl pointer-events-none z-30"
      viewBox="0 0 800 500"
      style={{ top: 0, height: "500px" }}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Phase 1: Go almost straight down, then curve RIGHT to "For" word at the heading level */}
      <motion.path
        d="M 334 -249 C 454 40 289 76 419 146 C 542 184 688 45 681 358"
        fill="none"
        stroke="rgba(255,107,53,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: phase1Progress }}
        transition={{ duration: 0.3 }}
      />

      {/* Phase 2: From "For" position, curve back LEFT to center, then down to split */}
      <motion.path
        d="M 683 350 C 660 472 444 342 400 380 C 376 401 371 423 400 444"
        fill="none"
        stroke="rgba(255,107,53,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: phase2Progress }}
        transition={{ duration: 0.3 }}
      />

      {/* Phase 3: Split into 3 curved branches to circles */}
      {/* Left branch - S-curve */}
      <motion.path
        d="M 400 440 C 350 455, 280 470, 200 480 C 150 488, 140 495, 160 500"
        fill="none"
        stroke="rgba(255,107,53,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: phase3Progress }}
        transition={{ duration: 0.3 }}
      />
      {/* Center branch - wavy down */}
      <motion.path
        d="M 400 440 C 390 460, 410 480, 400 500"
        fill="none"
        stroke="rgba(255,107,53,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: phase3Progress }}
        transition={{ duration: 0.3, delay: 0.05 }}
      />
      {/* Right branch - S-curve */}
      <motion.path
        d="M 400 440 C 450 455, 520 470, 600 480 C 650 488, 660 495, 640 500"
        fill="none"
        stroke="rgba(255,107,53,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: phase3Progress }}
        transition={{ duration: 0.3, delay: 0.1 }}
      />
    </svg>
  );
};

// ============ MAIN COMBINED SECTION ============
const HowItWorksAndWhoIsItFor = () => {
  const sectionRef = useRef(null);
  const howItWorksRef = useRef(null);
  const [scrollProgress, setScrollProgress] = React.useState(0);

  const isHowItWorksInView = useInView(howItWorksRef, {
    once: false,
    amount: 0.3,
  });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // For the How It Works S-curve line
  const { scrollYProgress: howItWorksScroll } = useScroll({
    target: howItWorksRef,
    offset: ["start end", "end start"],
  });
  const lineProgress = useTransform(howItWorksScroll, [0.1, 0.4], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setScrollProgress(latest);
  });

  // Button turns green at 40% scroll when line starts
  const buttonActive = scrollProgress > 0.4;
  // "For" turns green at 55% scroll when Phase 1 line reaches it
  const forActive = scrollProgress > 0.55;

  return (
    <section ref={sectionRef} className="relative bg-black overflow-visible">
      {/* Floating Circles Background */}
      <div className="absolute inset-0 z-0">
        <FloatingCircles />
      </div>

      {/* ============ HOW IT WORKS SECTION ============ */}
      <div
        ref={howItWorksRef}
        className="relative py-16 md:py-32 overflow-visible"
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-nexus-orange/[0.02] rounded-full blur-[150px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-nexus-orange/[0.015] rounded-full blur-[120px]" />
        </div>

        <div className="container relative z-10 mx-auto px-6 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12 md:mb-24"
          >
            <h2 className="mb-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              How It Works
            </h2>
            <p className="text-xl text-zinc-500 font-medium tracking-wide">
              Simple. Linear. Familiar.
            </p>
          </motion.div>

          {/* Main content wrapper with SVG spanning everything */}
          <div className="relative">
            {/* S-Curve SVG Path - Spans from cards to button */}
            <div className="hidden md:block absolute left-0 right-0 top-0 h-[calc(100%+150px)] z-0 pointer-events-none">
              <motion.div
                style={{ opacity: isHowItWorksInView ? 1 : 0 }}
                className="w-full h-full"
              >
                <SCurvePath progress={lineProgress} />
              </motion.div>
            </div>

            {/* 2x2 Grid + 1 centered */}
            <div className="relative z-10 space-y-10 md:space-y-20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 lg:gap-28">
                <StepCard step={steps[0]} index={0} />
                <StepCard step={steps[1]} index={1} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 lg:gap-28">
                <div className="order-2 md:order-1">
                  <StepCard step={steps[3]} index={3} />
                </div>
                <div className="order-1 md:order-2">
                  <StepCard step={steps[2]} index={2} />
                </div>
              </div>
              <div className="flex justify-center">
                <div className="w-full md:w-1/2 lg:w-2/5">
                  <StepCard step={steps[4]} index={4} />
                </div>
              </div>
            </div>

            {/* CTA Button - Inside the relative container so SVG can reach it */}
            <motion.div className="mt-24 text-center relative z-20">
              <a
                href="https://app.nexuscode.codes"
                className="inline-block px-10 py-4 text-black font-bold rounded-xl"
                style={{
                  backgroundColor: buttonActive
                    ? "rgb(255,107,53)"
                    : "rgb(255,255,255)",
                  boxShadow: buttonActive
                    ? "0 0 40px rgba(255,107,53,0.5)"
                    : "0 0 0 rgba(255,107,53,0)",
                  transition: "background-color 0.5s, box-shadow 0.5s",
                }}
              >
                Start Coding Now
              </a>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bridge Line connecting sections */}
      <div className="relative h-48 overflow-visible">
        <BridgeLine scrollProgress={scrollProgress} />
      </div>

      {/* ============ WHO IS IT FOR SECTION ============ */}
      <div className="relative py-16 md:py-32 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.01] rounded-full blur-[150px]" />
        </div>

        <div className="container relative z-10 mx-auto px-6 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12 md:mb-24"
          >
            <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Who Is NexusCode{" "}
              <motion.span
                animate={{
                  color: forActive ? "rgb(255,127,80)" : "rgb(255,255,255)",
                }}
                transition={{ duration: 0.5 }}
              >
                For
              </motion.span>
              ?
            </h2>
          </motion.div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-2 lg:gap-6 mb-24">
            {audiences.map((audience, index) => (
              <AudienceCircle
                key={index}
                audience={audience}
                index={index}
                scrollProgress={scrollProgress}
              />
            ))}
          </div>

          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mb-16" />
        </div>
      </div>
    </section>
  );
};

export default HowItWorksAndWhoIsItFor;
