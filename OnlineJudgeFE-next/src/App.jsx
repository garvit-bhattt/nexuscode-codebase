import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Flame, Clock, Award, User, LogOut, Code2, Play, Send, ChevronDown } from 'lucide-react';
import useAuthStore from './store/useAuthStore';

// Import the workspaces and mockups
import ProblemDetailLoader from './pages/ProblemDetailLoader';
import DSACodeWorkspace from './pages/DSACodeWorkspace';
import SQLWorkspace from './pages/SQLWorkspace';
import VivaWorkspace from './pages/VivaWorkspace';
import HLDWorkspace from './mockups/HLDWorkspace';
import LLDWorkspace from './mockups/LLDWorkspace';
import OSWorkspace from './pages/OSWorkspace';
import CNWorkspace from './pages/CNWorkspace';
import ContestWorkspace from './mockups/ContestWorkspace';
import ContestLobbyWorkspace from './mockups/ContestLobbyWorkspace';
import DiscussionsWorkspace from './pages/DiscussionsWorkspace';
import DiscussionDetailWorkspace from './pages/DiscussionDetailWorkspace';
import LoginWorkspace from './mockups/LoginWorkspace';
import RegisterWorkspace from './mockups/RegisterWorkspace';
import DashboardWorkspace from './mockups/DashboardWorkspace';
import NavbarMockup from './mockups/NavbarMockup';
import UnifiedWorkspace from './mockups/UnifiedWorkspace';
import ProblemsLobbyWorkspace from './mockups/ProblemsLobbyWorkspace';

export default function App() {
  const checkSession = useAuthStore(state => state.checkSession);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    checkSession();
  }, []);

  const [timeLeft, setTimeLeft] = useState(2700); // 45 minutes in seconds
  const [showDropdown, setShowDropdown] = useState(false);

  // Parse pathnames and hashes to dynamic routes
  const parseRoute = () => {
    const path = window.location.pathname;
    const hash = window.location.hash;

    // Check pathname routing first
    if (path.startsWith('/problem/') || path.startsWith('/nexuscode/')) {
      const segments = path.split('/');
      const id = segments[2];
      if (id) {
        return { page: 'problem-detail', params: { problemId: id } };
      }
    }

    if (path.startsWith('/discussion/')) {
      const segments = path.split('/');
      const id = segments[2];
      if (id) {
        return { page: 'discussion-detail', params: { discussionId: id } };
      }
    }

    if (path === '/discussions') {
      return { page: 'discussions', params: {} };
    }

    if (path === '/login') {
      return { page: 'login', params: {} };
    }

    if (path === '/register') {
      return { page: 'register', params: {} };
    }

    if (path === '/dashboard') {
      return { page: 'dashboard', params: {} };
    }

    if (path === '/contest') {
      return { page: 'contest', params: {} };
    }

    if (path.startsWith('/contest/')) {
      const segments = path.split('/');
      if (segments[3] === 'lobby') {
        return { page: 'contest-lobby', params: { contestId: segments[2] } };
      }
    }

    if (path === '/mockups') {
      return { page: 'mockup-suite', params: {} };
    }

    // Fallback to Hash routing (for backwards compatibility/mockup toggling)
    if (hash && hash !== '#') {
      const cleanHash = hash.replace('#', '');
      const [hashPath, queryStr] = cleanHash.split('?');
      
      const queryParams = {};
      if (queryStr) {
        queryStr.split('&').forEach(part => {
          const [k, v] = part.split('=');
          if (k) queryParams[k] = decodeURIComponent(v || '');
        });
      }

      if (hashPath.startsWith('discussion/')) {
        const id = hashPath.split('/')[1];
        return { page: 'discussion-detail', params: { discussionId: id } };
      }

      if (hashPath === 'problems-lobby' || hashPath === 'problems') {
        return { page: 'problems-lobby', params: {} };
      }

      const id = queryParams.id;
      if (['dsa', 'sql', 'os', 'cn', 'viva'].includes(hashPath)) {
        if (id) {
          return { page: 'problem-detail', params: { problemId: id } };
        } else {
          return { page: hashPath, params: {} };
        }
      }

      return { page: hashPath, params: queryParams };
    }

    // Default route
    if (path === '/' || path === '/problem') {
      return { page: 'problems-lobby', params: {} };
    }

    return { page: 'problems-lobby', params: {} };
  };

  const [route, setRoute] = useState(parseRoute());

  // Listen to path history changes and hash changes
  useEffect(() => {
    const handleLocationChange = () => {
      setRoute(parseRoute());
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    
    // Intercept pushState and replaceState to trigger re-routing
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;

    window.history.pushState = function (...args) {
      originalPushState.apply(this, args);
      handleLocationChange();
    };

    window.history.replaceState = function (...args) {
      originalReplaceState.apply(this, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, []);

  // Auto decrement timer
  useEffect(() => {
    if (route.page === 'problems-lobby' || route.page === 'mockup-suite') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [route.page]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const mockupsList = [
    { id: 'dsa', title: 'Implement Min Stack', category: 'DSA Coding', component: DSACodeWorkspace },
    { id: 'sql', title: 'Average Time of Process per Machine', category: 'Database SQL', component: SQLWorkspace },
    { id: 'viva', title: 'System Architecture Viva #4', category: 'AI Viva Mentor', component: VivaWorkspace },
    { id: 'hld', title: 'Design TinyURL Architecture', category: 'High-Level Design', component: HLDWorkspace },
    { id: 'lld', title: 'Design Parking Lot UML Class', category: 'Low-Level Design', component: LLDWorkspace },
    { id: 'os', title: 'LRU Page Replacement simulation', category: 'Operating Systems', component: OSWorkspace },
    { id: 'cn', title: 'TCP 3-Way Handshake Trace', category: 'Computer Networks', component: CNWorkspace },
    { id: 'contest', title: 'Contests Dashboard & Leaderboards', category: 'Contests Portal', component: ContestWorkspace },
    { id: 'contest-lobby', title: 'Contest Lobby & Live Arena', category: 'Contests Portal', component: ContestLobbyWorkspace },
    { id: 'discussions', title: 'Community Discussions', category: 'Discussions Forum', component: DiscussionsWorkspace },
    { id: 'discussion-detail', title: 'Discussion Details #248', category: 'Discussions Forum', component: DiscussionDetailWorkspace },
    { id: 'login', title: 'Secure Login Portal', category: 'Authentication Portal', component: LoginWorkspace },
    { id: 'register', title: 'Secure Registration Portal', category: 'Authentication Portal', component: RegisterWorkspace },
    { id: 'dashboard', title: 'User Performance Dashboard', category: 'User Dashboard', component: DashboardWorkspace },
    { id: 'navbar-demo', title: 'Interactive Navbar Showcase', category: 'Global Components', component: NavbarMockup },
    { id: 'unified-workspace', title: 'Unified Coding Workspace', category: 'IDE Workspaces', component: UnifiedWorkspace },
    { id: 'problems-lobby', title: 'Problems Lobby & Dashboard', category: 'Portal Dashboards', component: ProblemsLobbyWorkspace }
  ];

  const handlePrev = () => {
    const currentIndex = mockupsList.findIndex(m => m.id === route.page);
    const prevIndex = (currentIndex - 1 + mockupsList.length) % mockupsList.length;
    const targetPage = mockupsList[prevIndex].id;
    if (['problems-lobby', 'login', 'register', 'dashboard', 'discussions'].includes(targetPage)) {
      window.history.pushState(null, '', `/${targetPage === 'problems-lobby' ? 'problem' : targetPage}`);
    } else {
      window.location.hash = `#${targetPage}`;
    }
  };

  const handleNext = () => {
    const currentIndex = mockupsList.findIndex(m => m.id === route.page);
    const nextIndex = (currentIndex + 1) % mockupsList.length;
    const targetPage = mockupsList[nextIndex].id;
    if (['problems-lobby', 'login', 'register', 'dashboard', 'discussions'].includes(targetPage)) {
      window.history.pushState(null, '', `/${targetPage === 'problems-lobby' ? 'problem' : targetPage}`);
    } else {
      window.location.hash = `#${targetPage}`;
    }
  };

  const handleShuffle = () => {
    const remaining = mockupsList.filter(m => m.id !== route.page);
    if (remaining.length === 0) return;
    const randomIndex = Math.floor(Math.random() * remaining.length);
    const targetPage = remaining[randomIndex].id;
    if (['problems-lobby', 'login', 'register', 'dashboard', 'discussions'].includes(targetPage)) {
      window.history.pushState(null, '', `/${targetPage === 'problems-lobby' ? 'problem' : targetPage}`);
    } else {
      window.location.hash = `#${targetPage}`;
    }
  };

  // Render selection dashboard if route.page is mockup-suite
  if (route.page === 'mockup-suite') {
    return (
      <div className="min-h-screen bg-[#030303] text-[#F4F4F5] p-8 md:p-16 flex flex-col items-center select-none relative">
        <div className="absolute top-0 w-full max-w-7xl h-[300px] bg-gradient-to-r from-[#6366F1]/5 via-[#06B6D4]/5 to-[#10B981]/5 blur-[80px] pointer-events-none rounded-full" />
        
        <div className="w-full max-w-6xl text-center space-y-6 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F1F23]/80 border border-[#3A3A40] text-xs font-semibold text-white">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6366F1] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6366F1]"></span>
            </span>
            NexusCode Mockup Suite
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-[#F4F4F5] to-[#A1A1AA]">
            Interactive Problem Workspaces
          </h1>
          
          <p className="text-sm md:text-base text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed">
            Select an interactive workspace card to preview NexusCode's auto-graded MOAT domains for DSA, SQL, AI Viva, HLD, LLD, OS, and Computer Networks.
          </p>
        </div>

        <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 z-10">
          {mockupsList.map((m) => {
            return (
              <div
                key={m.id}
                onClick={() => {
                  if (['problems-lobby', 'login', 'register', 'dashboard', 'discussions'].includes(m.id)) {
                    window.history.pushState(null, '', `/${m.id === 'problems-lobby' ? 'problem' : m.id}`);
                  } else {
                    window.location.hash = `#${m.id}`;
                  }
                }}
                className="group relative p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] hover:border-[#6366F1]/60 hover:bg-[#0F0F11]/80 hover:shadow-2xl hover:shadow-[#6366F1]/5 cursor-pointer transition-all duration-300 flex flex-col justify-between"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-[#6366F1]/0 to-[#06B6D4]/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">{m.category}</span>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold border bg-[#6366F1]/10 text-[#6366F1] border-[#6366F1]/20">
                      View Challenge
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-[#06B6D4] transition-colors">{m.title}</h3>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Click to launch the interactive {m.category} workspace interface.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white group-hover:text-[#6366F1] transition-colors mt-6">
                  Launch Mockup
                  <ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Resolve component to render
  let ActiveComponent = null;
  let componentProps = {};

  if (route.page === 'problem-detail') {
    ActiveComponent = ProblemDetailLoader;
    componentProps = { problemId: route.params.problemId };
  } else if (route.page === 'discussion-detail') {
    ActiveComponent = DiscussionDetailWorkspace;
    componentProps = { threadId: route.params.discussionId };
  } else {
    const match = mockupsList.find(m => m.id === route.page);
    ActiveComponent = match ? match.component : ProblemsLobbyWorkspace;
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#030303] text-[#F4F4F5] overflow-hidden select-none">
      {/* ── COMMON TOP NAVBAR ──────────────────────────────────────────────── */}
      <header className="h-[52px] bg-[#09090B]/85 backdrop-blur-md border-b border-white/8 flex items-center justify-between px-6 z-50 flex-shrink-0 shadow-lg shadow-black/20">
        
        {/* Left Side: Brand Logo (Only Logo, No Branding Text) & Problem Navigation */}
        <div className="flex items-center gap-4">
          <div 
            onClick={() => window.history.pushState(null, '', '/problem')}
            className="cursor-pointer select-none font-extrabold text-[1.4rem] text-white pr-6 animate-pulse"
          >
            N
          </div>

          {/* User-Effort Design Navigation */}
          <div className="flex items-center gap-1 relative">
            {/* Problem List Button */}
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-1.5 border border-white/8 text-[#A1A1AA] hover:text-white bg-transparent hover:bg-white/[0.04] cursor-pointer flex items-center justify-center w-8 h-8 rounded-md transition-all"
              title="Problem List"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="15" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="11" y2="18"></line>
              </svg>
            </button>

            <div className="w-[1px] h-5 bg-white/10 mx-2" />

            {/* Prev Problem Button */}
            <button
              onClick={handlePrev}
              className="p-1.5 border border-white/8 text-[#A1A1AA] hover:text-white bg-transparent hover:bg-white/[0.04] cursor-pointer flex items-center justify-center w-8 h-8 rounded-md transition-all"
              title="Previous Problem"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            {/* Shuffle Button */}
            <button
              onClick={handleShuffle}
              className="p-1.5 border border-white/8 text-[#A1A1AA] hover:text-white bg-transparent hover:bg-white/[0.04] cursor-pointer flex items-center justify-center w-8 h-8 rounded-md transition-all duration-500 hover:rotate-180"
              title="Shuffle"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
                <path d="m18 2 4 4-4 4" />
                <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
                <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" />
                <path d="m18 14 4 4-4 4" />
              </svg>
            </button>

            {/* Next Problem Button */}
            <button
              onClick={handleNext}
              className="p-1.5 border border-white/8 text-[#A1A1AA] hover:text-white bg-transparent hover:bg-white/[0.04] cursor-pointer flex items-center justify-center w-8 h-8 rounded-md transition-all"
              title="Next Problem"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>

            {/* Dropdown list */}
            {showDropdown && (
              <div className="absolute left-0 top-10 mt-1.5 w-72 bg-[#0F0F11] border border-[#1F1F23] rounded-xl shadow-2xl p-2 z-50 animate-fadeIn">
                {mockupsList.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      if (['problems-lobby', 'login', 'register', 'dashboard', 'discussions'].includes(m.id)) {
                        window.history.pushState(null, '', `/${m.id === 'problems-lobby' ? 'problem' : m.id}`);
                      } else {
                        window.location.hash = `#${m.id}`;
                      }
                      setShowDropdown(false);
                    }}
                    className={`p-2.5 rounded-lg cursor-pointer text-xs transition-all duration-200 flex flex-col gap-0.5 ${
                      m.id === route.page
                        ? 'bg-[#6366F1]/10 text-white font-semibold border border-[#6366F1]/30'
                        : 'text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-white'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold text-[#06B6D4]">{m.category}</span>
                    <span>{m.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Live Timer & Streak */}
        <div className="hidden md:flex items-center gap-6 text-xs font-semibold">
          {/* Flame streak */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/[0.02] border border-[#1F1F23] text-orange-500 select-none">
            🔥 12 Day Streak
          </div>
          {/* Clock Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/5 border border-rose-500/20 text-rose-500 font-mono">
            <Clock size={14} />
            Time Left: {formatTime(timeLeft)}
          </div>
        </div>

        {/* Right: Dashboard link & User Profile */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.history.pushState(null, '', '/problem')}
            className="text-xs font-semibold text-[#A1A1AA] hover:text-white hover:underline cursor-pointer"
          >
            Lobby Dashboard
          </button>
          
          <div className="h-4 w-[1px] bg-[#1F1F23]" />
          
          {isAuthenticated && user ? (
            <div 
              onClick={() => window.history.pushState(null, '', '/dashboard')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#1F1F23] bg-white/[0.02] hover:bg-white/[0.05] transition-all cursor-pointer" 
              title="User Profile"
            >
              <div className="w-5 h-5 rounded-full bg-[#6366F1] flex items-center justify-center text-[10px] font-bold text-white uppercase">
                {user.username?.substring(0, 2) || 'NC'}
              </div>
              <span className="text-xs font-semibold text-white">{user.username}</span>
            </div>
          ) : (
            <div 
              onClick={() => window.history.pushState(null, '', '/login')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/[0.05] transition-all cursor-pointer" 
              title="Sign In"
            >
              <span className="text-xs font-semibold text-white">Sign In</span>
            </div>
          )}
        </div>
      </header>

      {/* ── ACTIVE CONTAINER ────────────────────────────────────────── */}
      <div className="flex-1 h-[calc(100vh-52px)] w-full overflow-hidden relative">
        <ActiveComponent {...componentProps} />
      </div>
    </div>
  );
}
