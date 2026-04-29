import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Apple,
  Monitor,
  Terminal,
  Shield,
  Download,
  ArrowLeft,
  CheckCircle,
  Copy,
} from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import Navbar from "../components/Navbar";
import Footer from "../sections/Footer";

const DownloadCard = ({
  os,
  version,
  size,
  icon: Icon,
  checksum,
  link,
  installCommand,
}) => {
  const cardRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    const button = buttonRef.current;
    if (!card || !button) return;

    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const multiplier = 10;
      const xPos = (x / rect.width - 0.5) * multiplier;
      const yPos = (y / rect.height - 0.5) * multiplier;

      gsap.to(card, {
        rotateY: xPos,
        rotateX: -yPos,
        duration: 0.5,
        ease: "power2.out",
      });

      // Magnetic Button
      const btnRect = button.getBoundingClientRect();
      const btnX = e.clientX - btnRect.left - btnRect.width / 2;
      const btnY = e.clientY - btnRect.top - btnRect.height / 2;
      const dist = Math.sqrt(btnX * btnX + btnY * btnY);

      if (dist < 100) {
        gsap.to(button, {
          x: btnX * 0.4,
          y: btnY * 0.4,
          duration: 0.3,
        });
      } else {
        gsap.to(button, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: "elastic.out(1, 0.3)",
        });
      }
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        rotateY: 0,
        rotateX: 0,
        duration: 1,
        ease: "elastic.out(1, 0.3)",
      });
      gsap.to(button, { x: 0, y: 0, duration: 1 });
    };

    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className="group relative bg-[#111] border border-white/10 p-8 rounded-[32px] overflow-hidden transition-all hover:border-terracotta-brand/30 h-full flex flex-col perspective-1000 shadow-2xl"
    >
      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
        <Icon size={120} />
      </div>

      <div className="relative z-10">
        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-6 border border-white/10 group-hover:border-terracotta-brand/30 transition-colors">
          <Icon
            className="text-warm-silver group-hover:text-terracotta-brand transition-colors"
            size={24}
          />
        </div>

        <h3 className="font-serif text-2xl text-ivory mb-2">{os}</h3>
        <div className="flex gap-3 text-[10px] font-mono tracking-widest text-white/40 uppercase mb-8">
          <span className="flex items-center gap-1">
            <CheckCircle size={10} className="text-terracotta-brand" />{" "}
            {version}
          </span>
          <span>•</span>
          <span>{size}</span>
        </div>

        <p className="font-sans text-sm text-warm-silver/60 leading-relaxed mb-8">
          Native build optimized for {os}. Includes the full Nexus Guard
          security suite and kernel monitoring.
        </p>

        <div className="mt-auto flex flex-col gap-3">
          {installCommand ? (
            <div className="w-full bg-black/40 border border-white/10 p-5 rounded-xl relative overflow-hidden group/cmd flex flex-col gap-4">
              <div className="absolute inset-0 bg-terracotta-brand/5 opacity-0 group-hover/cmd:opacity-100 transition-opacity pointer-events-none" />
              <div className="flex items-center gap-2 text-terracotta-brand text-[10px] uppercase tracking-widest font-bold">
                <Terminal size={12} /> Terminal Install
              </div>
              <code className="text-sm font-mono text-warm-silver break-all select-all block leading-relaxed relative z-10 bg-black/50 p-3 rounded-lg border border-white/5">
                {installCommand}
              </code>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  navigator.clipboard.writeText(installCommand);
                  const btn = e.currentTarget;
                  const originalHtml = btn.innerHTML;
                  btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check"><polyline points="20 6 9 17 4 12"/></svg>`;
                  btn.classList.add("bg-terracotta-brand");
                  btn.classList.remove("bg-white/10");
                  setTimeout(() => {
                    btn.innerHTML = originalHtml;
                    btn.classList.remove("bg-terracotta-brand");
                    btn.classList.add("bg-white/10");
                  }, 2000);
                }}
                className="self-end bg-white/10 hover:bg-terracotta-brand text-white p-2.5 rounded-lg transition-all flex items-center justify-center relative z-10 cursor-none"
                title="Copy Command"
              >
                <Copy size={14} />
              </button>
            </div>
          ) : (
            <a
              ref={buttonRef}
              href={link}
              download
              className="w-full bg-white text-anthropic-near-black py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-terracotta-brand hover:text-ivory transition-colors cursor-none no-underline relative z-10 mt-2"
            >
              <Download size={18} />
              Download Installer
            </a>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-white/5">
          <div className="text-[9px] font-mono text-white/20 uppercase tracking-tighter mb-2">
            SHA-256 Checksum
          </div>
          <div className="text-[10px] font-mono text-white/40 truncate bg-black/40 p-2 rounded-md">
            {checksum}
          </div>
        </div>
      </div>
    </div>
  );
};

const DownloadPage = () => {
  const heroRef = useRef(null);
  const artifactsRef = useRef(null);

  useEffect(() => {
    // Parallax background elements
    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const x = (clientX / window.innerWidth - 0.5) * 40;
      const y = (clientY / window.innerHeight - 0.5) * 40;

      gsap.to(artifactsRef.current, {
        x: x,
        y: y,
        duration: 2,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-warm-silver selection:bg-terracotta-brand/30">
      <Navbar isDark={true} />

      <main className="relative pt-32 pb-48 overflow-hidden">
        {/* Technical Background artifacts */}
        <div
          ref={artifactsRef}
          className="absolute inset-0 pointer-events-none opacity-20"
        >
          <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-terracotta-brand/10 blur-[150px] rounded-full" />
          <div className="absolute bottom-[10%] right-[10%] w-[300px] h-[300px] bg-white/5 blur-[100px] rounded-full" />

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[40vh] text-white/[0.02] tracking-tighter select-none">
            GUARD
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.3em] uppercase text-white/40 hover:text-terracotta-brand transition-colors mb-12 hover:-translate-x-2 duration-300"
            >
              <ArrowLeft size={12} />
              Return to Nexus
            </Link>

            <span className="text-xs font-sans tracking-[0.4em] uppercase text-terracotta-brand mb-6 block font-bold underline underline-offset-8">
              Official Distribution
            </span>
            <h1 className="font-serif text-5xl md:text-8xl text-ivory mb-8 leading-tight">
              NexusCode Proctor App.
            </h1>
            <p className="font-sans text-xl text-warm-silver/60 max-w-2xl mx-auto leading-relaxed mb-20 italic">
              Deploy the definitive security shield for high-stakes coding
              evaluations. Built with system-level integrity and low-latency
              performance.
            </p>
          </motion.div>

          {/* Download Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-32 text-left max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <DownloadCard
                os="macOS"
                version="v4.8.5-stable"
                size="6.2 MB"
                icon={Apple}
                checksum="eae1a1c81664ad3efd9d2b1a4ff79ab3ecf238c4f28e3306a4dcafad324ed22b"
                link="https://nexuscode.codes/downloads/nexuscode-proctor-mac.dmg"
                installCommand="curl -sL https://nexuscode.codes/downloads/install-mac.sh | bash"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <DownloadCard
                os="Windows"
                version="v4.8.5-stable"
                size="14.1 MB"
                icon={Monitor}
                checksum="13fcc3bff8c3a1f7bfb22473e11e1916c838156e6d2e75577cde91310d71c5cf"
                link="https://nexuscode.codes/downloads/nexuscode-proctor-windows.exe"
              />
            </motion.div>
          </div>

          {/* Technical Specs */}
          <div className="max-w-4xl mx-auto bg-white/[0.02] border border-white/5 rounded-3xl p-12 text-center md:text-left">
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h4 className="font-serif text-2xl text-ivory mb-6">
                  Security Protocols
                </h4>
                <ul className="space-y-4 text-sm text-warm-white/40 font-mono list-inside">
                  <li className="flex items-center gap-3">
                    <Shield size={14} className="text-terracotta-brand" />{" "}
                    Kernel-level process monitoring
                  </li>
                  <li className="flex items-center gap-3">
                    <Shield size={14} className="text-terracotta-brand" />{" "}
                    AES-256 encrypted diagnostic stream
                  </li>
                  <li className="flex items-center gap-3">
                    <Shield size={14} className="text-terracotta-brand" />{" "}
                    Automated VM & Docker detection
                  </li>
                </ul>
              </div>
              <div className="border-l border-white/5 md:pl-12">
                <h4 className="font-serif text-2xl text-ivory mb-6">
                  System Requirements
                </h4>
                <ul className="space-y-4 text-sm text-warm-white/40 font-mono">
                  <li>RAM: 4GB+ Recommended</li>
                  <li>DISK: 500MB Free Space</li>
                  <li>OS: macOS 11+, Windows 10+</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer isDark={true} />
    </div>
  );
};

export default DownloadPage;
