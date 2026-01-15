import { useState, useEffect } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <header
        className={`fixed top-3 left-1/2 -translate-x-1/2 z-[100] flex items-center justify-between
      bg-black/30 backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-300
      ${
        isScrolled ? "max-w-4xl" : "max-w-6xl"
      } w-[calc(100%-1.5rem)] md:w-full px-6 md:px-8 py-1.5 rounded-full`}
      >
        {/* Brand */}
        <Link
          to="/"
          className="text-white font-bold text-lg md:text-xl tracking-wide hover:text-nexus-orange transition-colors"
        >
          NEXUSCODE
        </Link>

        {/* Desktop Hover Actions */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/faq"
            className="text-sm text-zinc-300 hover:text-white transition-colors font-medium"
          >
            FAQ
          </Link>
          <a
            href="https://app.nexuscode.codes/login"
            className="text-sm text-zinc-300 hover:text-white transition-colors font-medium"
          >
            Login
          </a>

          <a
            href="https://app.nexuscode.codes/"
            className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-full
          bg-nexus-orange text-black
          shadow-[0_0_20px_rgba(255,107,53,0.3)]
          hover:bg-nexus-coral hover:scale-105 hover:shadow-[0_0_30px_rgba(255,107,53,0.5)]
          active:scale-95 transition-all"
          >
            App
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-white hover:text-nexus-orange transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[90] md:hidden bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center gap-8"
          >
            <Link
              to="/faq"
              onClick={() => setIsOpen(false)}
              className="text-2xl text-white font-medium hover:text-nexus-orange transition-colors"
            >
              FAQ
            </Link>
            <a
              href="https://app.nexuscode.codes/login"
              onClick={() => setIsOpen(false)}
              className="text-2xl text-white font-medium hover:text-nexus-orange transition-colors"
            >
              Login
            </a>
            <a
              href="https://app.nexuscode.codes/"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-10 py-4 text-lg font-bold rounded-2xl
              bg-nexus-orange text-black
              shadow-[0_0_30px_rgba(255,107,53,0.3)]
              hover:bg-nexus-coral transition-all"
            >
              Open Platform
              <ArrowRight className="w-5 h-5" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
