import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, ChevronRight, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../sections/Footer";

const faqs = [
  {
    id: "01",
    command: "nexus --about",
    question: "What is NexusCode and who can use it?",
    answer:
      "NexusCode is a coding practice and competition platform for programmers of all levels. Beginners, students, and professionals can solve problems, participate in contests, and track their growth.",
  },
  {
    id: "02",
    command: "nexus --pricing",
    question: "Can I try NexusCode before opting for a premium plan?",
    answer:
      "Yes! Most features are free. Premium plans unlock advanced analytics, AI-based recommendations, and early contest access.",
  },
  {
    id: "03",
    command: "nexus --languages",
    question: "What programming languages and problems are supported?",
    answer:
      "NexusCode supports C, C++, Java, Python, and JavaScript. Problems range from basic algorithms and data structures to competitive programming, system design, and interview-style challenges.",
  },
  {
    id: "04",
    command: "nexus --judge",
    question: "How does NexusCode evaluate code and track progress?",
    answer:
      "Submissions run in secure Docker containers and are tested against multiple public and hidden test cases. Users can view their submission history, verdicts, execution time, and memory usage.",
  },
  {
    id: "05",
    command: "nexus --community",
    question: "Can I participate in contests and interact with the community?",
    answer:
      "Yes! NexusCode hosts weekly and monthly contests and provides discussion forums to ask questions, share solutions, and connect with other programmers.",
  },
  {
    id: "06",
    command: "nexus --security",
    question: "How is my data and code secured?",
    answer:
      "All user data and code submissions are encrypted, and every code execution occurs in an isolated environment to ensure complete security.",
  },
  {
    id: "07",
    command: "nexus --profile",
    question: "Can I customize my profile and track my performance?",
    answer:
      "Yes, you can personalize your profile, track solved problems, earn badges, and view your leaderboard rankings.",
  },
  {
    id: "08",
    command: "nexus --account",
    question: "Can I manage my account and subscription easily?",
    answer:
      "You can reset your password, delete your account, and upgrade or change your plan anytime. Refunds for premium subscriptions are also available under policy guidelines.",
  },
];

const FAQ = () => {
  const [selectedId, setSelectedId] = useState("01");
  const selectedFaq = faqs.find((f) => f.id === selectedId);

  return (
    <main className="relative min-h-screen bg-[#0a0a0a]">
      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <div className="relative z-10 pt-28 pb-16 min-h-screen">
        <div className="container mx-auto px-6 max-w-7xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-colors mb-8"
            >
              <ArrowLeft size={16} />
              <span className="text-sm">Back to home</span>
            </Link>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-nexus-orange/10 border border-nexus-orange/20 flex items-center justify-center">
                <Terminal className="w-6 h-6 text-nexus-orange" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">
                  System Protocols
                </h1>
                <p className="text-zinc-500 text-sm">
                  Frequently Asked Questions
                </p>
              </div>
            </div>
          </motion.div>

          {/* Terminal-style Layout */}
          <div className="grid lg:grid-cols-[400px_1fr] gap-6">
            {/* Left: Command List */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#111] rounded-2xl border border-white/10 overflow-hidden"
            >
              {/* Terminal Header */}
              <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-nexus-orange/80" />
                </div>
                <span className="text-zinc-500 text-xs font-mono ml-2">
                  protocols.sh
                </span>
              </div>

              {/* Commands */}
              <div className="p-2">
                {faqs.map((faq, index) => (
                  <motion.button
                    key={faq.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + index * 0.03 }}
                    onClick={() => setSelectedId(faq.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 group flex items-center gap-3 ${
                      selectedId === faq.id
                        ? "bg-nexus-orange/10 border border-nexus-orange/30"
                        : "hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <span
                      className={`text-xs font-mono ${
                        selectedId === faq.id
                          ? "text-nexus-orange"
                          : "text-zinc-600"
                      }`}
                    >
                      $
                    </span>
                    <span
                      className={`font-mono text-sm ${
                        selectedId === faq.id
                          ? "text-nexus-orange"
                          : "text-zinc-400 group-hover:text-zinc-300"
                      }`}
                    >
                      {faq.command}
                    </span>
                    {selectedId === faq.id && (
                      <ChevronRight className="w-4 h-4 text-nexus-orange ml-auto" />
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Right: Answer Panel */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-[#111] rounded-2xl border border-white/10 overflow-hidden"
            >
              {/* Terminal Header */}
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-nexus-orange/80" />
                  </div>
                  <span className="text-zinc-500 text-xs font-mono ml-2">
                    output
                  </span>
                </div>
                <span className="text-zinc-600 text-xs font-mono">v4.0.21</span>
              </div>

              {/* Answer Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 md:p-8"
                >
                  {/* Command Line */}
                  <div className="flex items-center gap-2 mb-6 pb-6 border-b border-white/5">
                    <span className="text-nexus-orange font-mono text-sm">
                      $
                    </span>
                    <span className="text-nexus-orange font-mono text-sm">
                      {selectedFaq?.command}
                    </span>
                    <span className="w-2 h-5 bg-nexus-orange/80 animate-pulse ml-1" />
                  </div>

                  {/* Question */}
                  <div className="mb-6">
                    <span className="text-zinc-500 text-xs font-mono uppercase tracking-wider">
                      Query {selectedFaq?.id}
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold text-white mt-2">
                      {selectedFaq?.question}
                    </h2>
                  </div>

                  {/* Answer */}
                  <div className="bg-white/[0.02] rounded-xl p-6 border border-white/5">
                    <div className="flex gap-3">
                      <div className="w-1 bg-nexus-orange/50 rounded-full flex-shrink-0" />
                      <p className="text-zinc-400 leading-relaxed text-base">
                        {selectedFaq?.answer}
                      </p>
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="mt-8 flex items-center gap-4 text-xs font-mono text-zinc-600">
                    <span>
                      STATUS: <span className="text-nexus-orange">SUCCESS</span>
                    </span>
                    <span>•</span>
                    <span>RESPONSE_TIME: 0.02ms</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Contact CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12 text-center"
          >
            <p className="text-zinc-600 text-sm font-mono mb-4">
              // Can't find what you're looking for?
            </p>
            <a
              href="mailto:support@nexuscode.codes"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-mono text-sm hover:bg-white/10 hover:border-white/20 transition-all"
            >
              <span className="text-nexus-orange">$</span> nexus
              --contact-support
            </a>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </main>
  );
};

export default FAQ;
