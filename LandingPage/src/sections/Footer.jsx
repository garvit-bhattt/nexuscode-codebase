import React from "react";
import { motion } from "framer-motion";
import { Github, Twitter, Linkedin, Mail, Code2 } from "lucide-react";

const Footer = () => {
  return (
    <footer className="relative bg-black pt-16 md:pt-32 pb-12 md:pb-16 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-[300px] bg-[radial-gradient(circle_at_50%_100%,rgba(255,107,53,0.05)_0%,transparent_70%)] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6">
        {/* Future-Ready Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Growing with you.
          </h2>
          <div className="text-zinc-400 text-lg max-w-2xl mx-auto mb-8 flex flex-col items-center gap-1">
            <span>NexusCode is designed to evolve —</span>
            <span>from daily practice to national-level contests,</span>
            <span>from classrooms to trusted developer communities.</span>
          </div>
        </motion.div>

        {/* Footer Links & Info */}
        <div className="flex flex-col md:flex-row justify-between gap-12 mb-20 border-t border-white/5 pt-20">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 text-white font-bold text-xl mb-6">
              <div className="w-8 h-8 rounded-lg bg-nexus-orange flex items-center justify-center">
                <Code2 className="w-5 h-5 text-black" />
              </div>
              NexusCode
            </div>
            <p className="text-zinc-500 text-sm leading-relaxed mb-8">
              High-performance systems for the <br /> next generation of
              algorithmic <br />
              competition. Engineered for speed, <br /> stability, and growth.
            </p>
            <div className="flex gap-4">
              {[Twitter, Github, Linkedin, Mail].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-nexus-orange hover:border-nexus-orange/30 transition-all"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Right side columns wrapper */}
          <div className="flex flex-wrap gap-12 md:gap-16">
            {/* Explore Column */}
            <div>
              <h4 className="text-white font-bold mb-6">Explore</h4>
              <ul className="space-y-4 text-zinc-500 text-sm">
                <li>
                  <a
                    href="http://app.nexuscode.codes/problem"
                    className="hover:text-nexus-orange transition-colors"
                  >
                    Problems
                  </a>
                </li>
                <li>
                  <a
                    href="http://app.nexuscode.codes/contest"
                    className="hover:text-nexus-orange transition-colors"
                  >
                    Contests
                  </a>
                </li>
                <li>
                  <a
                    href="/faq"
                    className="hover:text-nexus-orange transition-colors"
                  >
                    FAQ
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-nexus-orange transition-colors"
                  >
                    Docs
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal Column */}
            <div>
              <h4 className="text-white font-bold mb-6">Legal</h4>
              <ul className="space-y-4 text-zinc-500 text-sm">
                <li>
                  <a
                    href="#"
                    className="hover:text-nexus-orange transition-colors"
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-nexus-orange transition-colors"
                  >
                    Privacy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-nexus-orange transition-colors"
                  >
                    Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 text-zinc-600 text-xs font-mono uppercase tracking-[0.15em] md:tracking-[0.2em] gap-4">
          <p>© 2026 NexusCode Technologies </p>
          <div className="flex gap-8 mt-4 md:mt-0">
            <span>Ver. 4.0.21-Stable</span>
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-nexus-orange animate-pulse" />
              All Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
