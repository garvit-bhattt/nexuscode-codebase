import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-3 left-1/2 -translate-x-1/2 z-[100] flex items-center justify-between
      bg-black/30 backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-300
      ${
        isScrolled ? "max-w-4xl" : "max-w-6xl"
      } w-full px-8 py-1.5 rounded-full`}
    >
      {/* Brand */}
      <Link
        to="/"
        className="text-white font-bold text-xl tracking-wide hover:text-nexus-orange transition-colors"
      >
        NEXUSCODE
      </Link>

      {/* Right Side Actions */}
      <div className="flex items-center gap-6">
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
    </header>
  );
}
