import React from 'react';
import { LayoutDashboard, Database, PlusCircle, Server, Home, LogOut, ShieldAlert, Mic, CalendarClock, Sparkles, Users, Megaphone, Trophy, Bot, Shield, BarChart3, Layers, Building2 } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

export default function AdminLayout({ children, activeTab }) {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  const navItems = [
    { id: 'admin-dashboard', label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { id: 'admin-users', label: 'Users List', path: '/admin/users', icon: Users },
    { id: 'admin-announcements', label: 'Announcements', path: '/admin/announcements', icon: Megaphone },
    { id: 'admin-contests', label: 'Contests List', path: '/admin/contests', icon: Trophy },
    { id: 'admin-problems', label: 'Problems List', path: '/admin/problems', icon: Database },
    { id: 'admin-problem-create', label: 'Create Problem', path: '/admin/problem/create', icon: PlusCircle },
    { id: 'admin-viva-dashboard', label: 'Viva Dashboard', path: '/admin/viva', icon: Mic },
    { id: 'admin-viva-create', label: 'Schedule Viva', path: '/admin/viva/create', icon: CalendarClock },
    { id: 'admin-viva-mentors', label: 'Viva Mentors', path: '/admin/viva/mentors', icon: Sparkles },
    { id: 'admin-noid-management', label: 'Noid Management', path: '/admin/noid-management', icon: Bot },
    { id: 'admin-integrity', label: 'Integrity Center', path: '/admin/integrity', icon: Shield },
    { id: 'admin-contest-analysis', label: 'Contest Analysis', path: '/admin/contest-analysis', icon: BarChart3 },
    { id: 'admin-batches', label: 'Batches', path: '/admin/batches', icon: Layers },
    { id: 'admin-organizations', label: 'Organizations', path: '/admin/organizations', icon: Building2 },
    { id: 'admin-servers', label: 'Judge Servers', path: '/admin/servers', icon: Server }
  ];

  const handleNavigate = (path) => {
    window.history.pushState(null, '', path);
  };

  const handleLogout = () => {
    logout().then(() => {
      window.history.pushState(null, '', '/login');
    });
  };

  return (
    <div className="h-screen w-screen flex bg-[#030303] text-[#F4F4F5] overflow-hidden select-none relative font-sans">
      {/* Background ambient blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#6366F1]/5 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#10B981]/5 blur-[120px] pointer-events-none rounded-full" />

      {/* Sidebar navigation */}
      <aside className="w-64 border-r border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md flex flex-col justify-between z-10">
        <div className="flex flex-col">
          {/* Header */}
          <div className="h-14 border-b border-[#1F1F23] flex items-center gap-3 px-6">
            <ShieldAlert size={20} className="text-[#6366F1]" />
            <span className="font-extrabold text-base tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-200 to-zinc-400">
              NEXUS ADMIN
            </span>
          </div>

          {/* Nav list */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    isActive
                      ? 'bg-[#6366F1]/10 text-white border border-[#6366F1]/20 shadow-md shadow-[#6366F1]/5'
                      : 'text-[#A1A1AA] border border-transparent hover:text-white hover:bg-[#151518]'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'text-[#6366F1]' : 'text-[#A1A1AA]'} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-[#1F1F23] bg-[#08080A]/40 flex flex-col gap-2">
          {/* User profile */}
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[#111113]/60 border border-[#1F1F23]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#10B981] flex items-center justify-center font-bold text-xs text-white">
              {user?.username ? user.username.slice(0, 2).toUpperCase() : 'AD'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-white truncate">{user?.username || 'Administrator'}</p>
              <p className="text-[9px] font-medium text-[#A1A1AA]">Admin Session</p>
            </div>
          </div>

          <button
            onClick={() => handleNavigate('/problem')}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold text-[#A1A1AA] hover:text-white hover:bg-[#151518] transition-colors"
          >
            <Home size={15} />
            Return to Lobby
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
          >
            <LogOut size={15} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main content body */}
      <main className="flex-1 h-full overflow-y-auto bg-[#030303]/40 z-10 relative flex flex-col">
        {children}
      </main>
    </div>
  );
}
