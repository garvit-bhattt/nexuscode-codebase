import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Flame, ChevronDown, User, Settings, LogOut, Menu, X, Trophy, ShieldAlert } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import useNotificationStore from '../store/useNotificationStore';

export default function Navbar({ currentPath = window.location.pathname }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleOutsideClick = () => {
      setShowProfileDropdown(false);
      setShowNotificationDropdown(false);
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleNavigate = (path) => {
    window.history.pushState(null, '', path);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setShowProfileDropdown(false);
    handleNavigate('/login');
  };

  // Notifications Store Hook
  const notifications = useNotificationStore(state => state.notifications);
  const unseenCount = useNotificationStore(state => state.unseenCount);
  const unreadCount = useNotificationStore(state => state.unreadCount);
  const markAsRead = useNotificationStore(state => state.markAsRead);
  const markAllAsRead = useNotificationStore(state => state.markAllAsRead);
  const markAllAsSeen = useNotificationStore(state => state.markAllAsSeen);

  const formatNotificationTime = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHrs = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHrs < 24) return `${diffHrs}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch (e) {
      return '';
    }
  };

  const isActive = (path) => {
    if (path === '/problem') {
      return currentPath === '/problem' || currentPath.startsWith('/problem/');
    }
    if (path === '/discussions') {
      return currentPath === '/discussions' || currentPath.startsWith('/discussion/');
    }
    if (path === '/contest') {
      return currentPath === '/contest' || currentPath.startsWith('/contest/');
    }
    if (path === '/admin') {
      return currentPath === '/admin' || currentPath.startsWith('/admin/');
    }
    return currentPath === path;
  };

  const isAdmin = user?.admin_type === 'SuperAdmin' || user?.admin_type === 'Admin';
  
  const navLinks = [
    { label: 'Problems', path: '/problem' },
    { label: 'Contests', path: '/contest' },
    { label: 'Discussions', path: '/discussions' },
  ];

  if (isAuthenticated && isAdmin) {
    navLinks.push(
      { label: 'Status', path: '/status' },
      { label: 'Admin', path: '/admin' }
    );
  }

  // Derive initials for avatar
  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : 'AP';

  return (
    <div className="w-full px-6 pt-4 pb-2 z-40 bg-transparent shrink-0">
      <header className="w-full max-w-7xl mx-auto h-[56px] bg-[#09090B]/90 border border-zinc-800/80 rounded-2xl flex items-center justify-between px-6 backdrop-blur-md shadow-xl transition-all relative">
        
        {/* Left Area: Logo & Navigation */}
        <div className="flex items-center gap-8">
          <div 
            onClick={() => handleNavigate(isAuthenticated ? '/problem' : '/')}
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <div className="w-7 h-7 rounded-[8px] bg-gradient-to-tr from-[#EA580C] to-[#F97316] flex items-center justify-center text-white text-base font-black shadow-lg shadow-orange-500/10">
              N
            </div>
            <span className="text-base font-black text-white tracking-tight leading-none">
              Nexus<span className="text-[#F97316]">Code</span>
            </span>
          </div>

          {/* Nav Menu Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-zinc-400">
            {navLinks.map((link) => (
              <span
                key={link.path}
                onClick={() => handleNavigate(link.path)}
                className={`hover:text-white cursor-pointer transition-colors relative py-1 ${
                  isActive(link.path) ? 'text-white' : ''
                }`}
              >
                {link.label}
                {isActive(link.path) && (
                  <motion.div 
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#F97316]" 
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </span>
            ))}
          </nav>
        </div>

        {/* Right Area: Session State Dependent */}
        <div className="flex items-center gap-4">
          <AnimatePresence mode="wait">
            {!isAuthenticated ? (
              // Guest / Logged Out UI
              <motion.div 
                key="logged-out"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-3.5"
              >
                <button 
                  onClick={() => handleNavigate('/login')}
                  className="text-xs font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer px-1 py-1"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => handleNavigate('/register')}
                  className="text-xs font-bold text-white bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/15 transition-all px-4 py-2 rounded-xl cursor-pointer shadow-md"
                >
                  Register
                </button>
              </motion.div>
            ) : (
              // Authenticated / Logged In UI
              <motion.div 
                key="logged-in"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-4 md:gap-5"
              >
                {/* Streak widget */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/5 border border-orange-500/15 text-[#F97316] text-xs font-bold font-mono">
                  <Flame size={14} className="fill-[#F97316]" />
                  <span>{user?.current_streak !== undefined ? user.current_streak : 0}</span>
                </div>

                {/* Notifications bell */}
                <div className="relative">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      const nextShow = !showNotificationDropdown;
                      setShowNotificationDropdown(nextShow);
                      setShowProfileDropdown(false);
                      if (nextShow) {
                        markAllAsSeen();
                      }
                    }}
                    className="p-2 border border-zinc-800/80 bg-zinc-900/30 hover:bg-zinc-900/80 rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer relative"
                  >
                    <Bell size={15} />
                    {unseenCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EA580C] animate-pulse" />
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  <AnimatePresence>
                    {showNotificationDropdown && (
                      <motion.div 
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        className="absolute right-0 top-11 w-80 bg-[#0F0F12] border border-zinc-850 rounded-2xl shadow-2xl p-3 z-50 flex flex-col gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex justify-between items-center px-1 pb-1.5 border-b border-zinc-900">
                          <span className="text-[10px] uppercase font-bold text-zinc-500 font-mono">Notifications</span>
                          {unreadCount > 0 && (
                            <span 
                              onClick={markAllAsRead}
                              className="text-[9px] text-[#F97316] font-bold font-mono cursor-pointer hover:underline"
                            >
                              Mark all read
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1">
                          {notifications.length === 0 ? (
                            <div className="py-6 text-center text-xs text-zinc-500">
                              No notifications
                            </div>
                          ) : (
                            notifications.map((n) => (
                              <div 
                                key={n.id} 
                                onClick={() => {
                                  markAsRead(n.id);
                                  if (n.action_url) {
                                    handleNavigate(n.action_url);
                                  }
                                  setShowNotificationDropdown(false);
                                }}
                                className={`p-2.5 rounded-xl border transition-colors text-left flex flex-col gap-1 ${
                                  n.is_read 
                                    ? 'bg-zinc-950/20 border-zinc-900/30 text-zinc-400 hover:bg-zinc-900/35' 
                                    : 'bg-zinc-900/60 border-orange-500/10 text-white hover:bg-zinc-900/80 shadow-sm shadow-orange-500/5'
                                }`}
                              >
                                <p className="text-[11px] leading-normal">{n.message}</p>
                                <span className="text-[8px] font-mono text-zinc-500">{formatNotificationTime(n.created_at)}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="hidden sm:block h-5 w-[1px] bg-zinc-800" />

                {/* Profile section with avatar & dropdown trigger */}
                <div className="relative">
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowProfileDropdown(!showProfileDropdown);
                      setShowNotificationDropdown(false);
                    }}
                    className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border border-zinc-800/80 bg-zinc-900/30 hover:bg-zinc-900/80 cursor-pointer transition-all"
                  >
                    <div className="w-6 h-6 rounded-lg bg-[#F97316] flex items-center justify-center text-xs font-bold text-white leading-none">
                      {initials}
                    </div>
                    <span className="hidden sm:inline text-xs font-bold text-zinc-200">
                      {user?.username || 'User'}
                    </span>
                    <ChevronDown size={12} className={`text-zinc-500 transition-transform ${showProfileDropdown ? 'rotate-180' : ''}`} />
                  </div>

                  {/* Profile Dropdown Menu */}
                  <AnimatePresence>
                    {showProfileDropdown && (
                      <motion.div 
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        className="absolute right-0 top-11 w-48 bg-[#0F0F12] border border-zinc-850 rounded-2xl shadow-2xl p-1.5 z-50 flex flex-col gap-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="px-3 py-2 text-left border-b border-zinc-900 mb-1">
                          <p className="text-[10px] text-zinc-500 font-mono uppercase font-bold">Session Account</p>
                          <p className="text-xs font-bold text-white truncate">{user?.real_name || user?.username || 'Account'}</p>
                        </div>
                        
                        <div 
                          onClick={() => {
                            handleNavigate('/dashboard');
                            setShowProfileDropdown(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-zinc-400 hover:bg-zinc-900/60 hover:text-white cursor-pointer transition-colors"
                        >
                          <User size={13} />
                          My Profile
                        </div>

                        {(user?.admin_type === 'SuperAdmin' || user?.admin_type === 'Admin') && (
                          <div 
                            onClick={() => {
                              handleNavigate('/admin');
                              setShowProfileDropdown(false);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-indigo-400 hover:bg-indigo-500/5 hover:text-indigo-300 cursor-pointer transition-colors"
                          >
                            <ShieldAlert size={13} />
                            Admin Panel
                          </div>
                        )}

                        <div className="w-full border-t border-zinc-900 my-1" />
                        
                        <button 
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-rose-500 hover:bg-rose-500/5 cursor-pointer transition-colors"
                        >
                          <LogOut size={13} />
                          Log Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 md:hidden border border-zinc-800 bg-zinc-900/30 text-zinc-400 hover:text-white rounded-xl"
          >
            {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-2 bg-[#09090B] border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-3 shadow-xl backdrop-blur-md"
          >
            {navLinks.map((link) => (
              <div
                key={link.path}
                onClick={() => handleNavigate(link.path)}
                className={`py-2 px-3 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                  isActive(link.path) 
                    ? 'bg-zinc-800 text-white border-l-2 border-[#F97316]' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40'
                }`}
              >
                {link.label}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
