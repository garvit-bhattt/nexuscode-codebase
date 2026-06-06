import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Flame, Clock, Award, User, LogOut, Code2, Play, Send, ChevronDown } from 'lucide-react';
import useAuthStore from './store/useAuthStore';
import useNotificationStore from './store/useNotificationStore';
import Navbar from './components/Navbar';
import Loader from './components/ui/Loader';

// Import the workspaces and mockups
import ProblemDetailLoader from './pages/ProblemDetailLoader';
import DSACodeWorkspace from './pages/DSACodeWorkspace';
import SQLWorkspace from './pages/SQLWorkspace';
import VivaWorkspace from './pages/VivaWorkspace';
import HLDWorkspace from './mockups/HLDWorkspace';
import LLDWorkspace from './mockups/LLDWorkspace';
import OSWorkspace from './pages/OSWorkspace';
import CNWorkspace from './pages/CNWorkspace';
import ContestWorkspace from './pages/ContestWorkspace';
import ContestLobbyWorkspace from './pages/ContestLobbyWorkspace';
import DiscussionsWorkspace from './pages/DiscussionsWorkspace';
import DiscussionDetailWorkspace from './pages/DiscussionDetailWorkspace';
import StatusWorkspace from './pages/StatusWorkspace';

// Import mockup components for the offline sandbox suite
import DSACodeWorkspaceMockup from './mockups/DSACodeWorkspace';
import SQLWorkspaceMockup from './mockups/SQLWorkspace';
import VivaWorkspaceMockup from './mockups/VivaWorkspace';
import OSWorkspaceMockup from './mockups/OSWorkspace';
import CNWorkspaceMockup from './mockups/CNWorkspace';
import DiscussionsWorkspaceMockup from './mockups/DiscussionsWorkspace';
import DiscussionDetailWorkspaceMockup from './mockups/DiscussionDetailWorkspace';
import LoginWorkspace from './mockups/LoginWorkspace';
import RegisterWorkspace from './mockups/RegisterWorkspace';
import DashboardWorkspace from './mockups/DashboardWorkspace';
import NavbarMockup from './mockups/NavbarMockup';
import UnifiedWorkspace from './mockups/UnifiedWorkspace';
import ProblemsLobbyWorkspace from './mockups/ProblemsLobbyWorkspace';
import GlobalLeaderboardMockup from './mockups/GlobalLeaderboardMockup';
import ContestLiveRankingMockup from './mockups/ContestLiveRankingMockup';
import TopicWiseRankingsMockup from './mockups/TopicWiseRankingsMockup';

// Import Admin Workspace Views
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProblemList from './pages/admin/AdminProblemList';
import AdminProblemEditor from './pages/admin/AdminProblemEditor';
import AdminServerMonitor from './pages/admin/AdminServerMonitor';
import AdminUserManagement from './pages/admin/AdminUserManagement';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminContests from './pages/admin/AdminContests';
import AdminContestEditor from './pages/admin/AdminContestEditor';
import VivaDashboard from './pages/admin/viva/VivaDashboard';
import VivaCreate from './pages/admin/viva/VivaCreate';
import VivaMentors from './pages/admin/viva/VivaMentors';
import AdminNoidManagement from './pages/admin/AdminNoidManagement';
import AdminIntegrity from './pages/admin/AdminIntegrity';
import AdminContestAnalysis from './pages/admin/AdminContestAnalysis';
import AdminBatchManagement from './pages/admin/AdminBatchManagement';
import AdminOrganizationManagement from './pages/admin/AdminOrganizationManagement';
import AdminContestProblems from './pages/admin/AdminContestProblems';
import AdminContestAnnouncements from './pages/admin/AdminContestAnnouncements';
import AdminContestLiveMonitor from './pages/admin/AdminContestLiveMonitor';
import AdminContestProctorLogs from './pages/admin/AdminContestProctorLogs';
import NotFound from './pages/NotFound';

// Parse pathnames and hashes to dynamic routes
const parseRoute = () => {
  let path = window.location.pathname;
  const hash = window.location.hash;

  // Clean trailing slash if it is not just '/'
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1);
  }

  // Evaluate Hash routing first (since hash routing is used for mockups)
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

    const validHashPages = ['dsa', 'sql', 'viva', 'hld', 'lld', 'os', 'cn', 'contest', 'contest-lobby', 'discussions', 'discussion-detail', 'login', 'register', 'dashboard', 'navbar-demo', 'unified-workspace', 'problems-lobby', 'leaderboard', 'contest-live', 'topic-rankings'];
    if (validHashPages.includes(hashPath)) {
      return { page: hashPath, params: queryParams };
    }
  }

  // Check pathname routing first
  if (path.startsWith('/admin')) {
    if (path === '/admin') {
      return { page: 'admin-dashboard', params: {} };
    }
    if (path === '/admin/users') {
      return { page: 'admin-users', params: {} };
    }
    if (path === '/admin/announcements') {
      return { page: 'admin-announcements', params: {} };
    }
    if (path === '/admin/contests') {
      return { page: 'admin-contests', params: {} };
    }
    if (path === '/admin/contest/create') {
      return { page: 'admin-contest-editor', params: { contestId: null } };
    }
    if (path.startsWith('/admin/contest/edit/')) {
      const segments = path.split('/');
      const id = segments[4];
      if (id) {
        return { page: 'admin-contest-editor', params: { contestId: id } };
      }
    }
    if (path === '/admin/problems') {
      return { page: 'admin-problems', params: {} };
    }
    if (path === '/admin/problem/create') {
      return { page: 'admin-problem-editor', params: { problemId: null } };
    }
    if (path.startsWith('/admin/problem/edit/')) {
      const segments = path.split('/');
      const id = segments[4];
      if (id) {
        return { page: 'admin-problem-editor', params: { problemId: id } };
      }
    }
    if (path === '/admin/viva') {
      return { page: 'admin-viva-dashboard', params: {} };
    }
    if (path === '/admin/viva/create') {
      return { page: 'admin-viva-create', params: {} };
    }
    if (path === '/admin/viva/mentors') {
      return { page: 'admin-viva-mentors', params: {} };
    }
    if (path === '/admin/servers') {
      return { page: 'admin-servers', params: {} };
    }
    if (path === '/admin/noid-management') {
      return { page: 'admin-noid-management', params: {} };
    }
    if (path === '/admin/integrity') {
      return { page: 'admin-integrity', params: {} };
    }
    if (path === '/admin/contest-analysis') {
      return { page: 'admin-contest-analysis', params: {} };
    }
    if (path === '/admin/batches') {
      return { page: 'admin-batches', params: {} };
    }
    if (path === '/admin/organizations') {
      return { page: 'admin-organizations', params: {} };
    }
    if (path.match(/^\/admin\/contest\/\d+\/problems$/)) {
      const id = path.split('/')[3];
      return { page: 'admin-contest-problems', params: { contestId: id } };
    }
    if (path.match(/^\/admin\/contest\/\d+\/announcements$/)) {
      const id = path.split('/')[3];
      return { page: 'admin-contest-announcements', params: { contestId: id } };
    }
    if (path.match(/^\/admin\/contest\/\d+\/live-monitor$/)) {
      const id = path.split('/')[3];
      return { page: 'admin-contest-live-monitor', params: { contestId: id } };
    }
    if (path.match(/^\/admin\/contest\/\d+\/proctor-logs$/)) {
      const id = path.split('/')[3];
      return { page: 'admin-contest-proctor-logs', params: { contestId: id } };
    }
  }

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

  if (path === '/mockups' || path === '/') {
    return { page: 'mockup-suite', params: {} };
  }

  if (path === '/status') {
    return { page: 'status', params: {} };
  }

  if (path === '/leaderboard') {
    return { page: 'leaderboard', params: {} };
  }

  if (path === '/problem') {
    return { page: 'problems-lobby', params: {} };
  }

  // Any other pathname is invalid -> 404
  return { page: 'not-found', params: {} };
};

export default function App() {
  const [route, setRoute] = useState(parseRoute());
  const checkSession = useAuthStore(state => state.checkSession);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const user = useAuthStore(state => state.user);

  const fetchNotifications = useNotificationStore(state => state.fetchNotifications);
  const connectWebSocket = useNotificationStore(state => state.connectWebSocket);
  const disconnectWebSocket = useNotificationStore(state => state.disconnectWebSocket);

  const [sessionChecked, setSessionChecked] = useState(false);
  const [runtimeError, setRuntimeError] = useState(null);

  useEffect(() => {
    const handleError = (e) => {
      setRuntimeError(e.error?.stack || e.message);
    };
    const handleRejection = (e) => {
      setRuntimeError(e.reason?.stack || e.reason?.message || String(e.reason));
    };
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  useEffect(() => {
    checkSession().finally(() => {
      setSessionChecked(true);
    });
  }, []);

  // Authentication Guard Redirect Logic
  useEffect(() => {
    if (!sessionChecked) return;

    const isAdmin = user?.admin_type === 'Super Admin' || user?.admin_type === 'SuperAdmin' || user?.admin_type === 'Admin';
    const protectedPages = [
      'problem-detail',
      'problems-lobby',
      'contest',
      'contest-lobby',
      'dashboard',
      'discussions',
      'discussion-detail',
      'status',
      'leaderboard',
      'admin-dashboard',
      'admin-problems',
      'admin-problem-editor',
      'admin-viva-dashboard',
      'admin-viva-create',
      'admin-viva-mentors',
      'admin-servers',
      'admin-noid-management',
      'admin-integrity',
      'admin-contest-analysis',
      'admin-batches',
      'admin-organizations',
      'admin-contest-problems',
      'admin-contest-announcements',
      'admin-contest-live-monitor',
      'admin-contest-proctor-logs'
    ];

    if (protectedPages.includes(route.page) && !isAuthenticated) {
      window.history.replaceState(null, '', '/login');
      setRoute({ page: 'login', params: {} });
    } else if ((route.page === 'login' || route.page === 'register') && isAuthenticated) {
      window.history.replaceState(null, '', '/dashboard');
      setRoute({ page: 'dashboard', params: {} });
    } else if ((route.page.startsWith('admin-') || route.page === 'status') && !isAdmin) {
      window.history.replaceState(null, '', '/dashboard');
      setRoute({ page: 'dashboard', params: {} });
    }
  }, [route.page, isAuthenticated, sessionChecked, user]);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchNotifications();
      connectWebSocket();
    } else {
      disconnectWebSocket();
    }
    return () => {
      disconnectWebSocket();
    };
  }, [isAuthenticated, user, fetchNotifications, connectWebSocket, disconnectWebSocket]);

  const [timeLeft, setTimeLeft] = useState(2700); // 45 minutes in seconds
  const [showDropdown, setShowDropdown] = useState(false);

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
    { id: 'dsa', title: 'Implement Min Stack', category: 'DSA Coding', component: DSACodeWorkspaceMockup },
    { id: 'sql', title: 'Average Time of Process per Machine', category: 'Database SQL', component: SQLWorkspaceMockup },
    { id: 'viva', title: 'System Architecture Viva #4', category: 'AI Viva Mentor', component: VivaWorkspaceMockup },
    { id: 'hld', title: 'Design TinyURL Architecture', category: 'High-Level Design', component: HLDWorkspace },
    { id: 'lld', title: 'Design Parking Lot UML Class', category: 'Low-Level Design', component: LLDWorkspace },
    { id: 'os', title: 'LRU Page Replacement simulation', category: 'Operating Systems', component: OSWorkspaceMockup },
    { id: 'cn', title: 'TCP 3-Way Handshake Trace', category: 'Computer Networks', component: CNWorkspaceMockup },
    { id: 'contest', title: 'Contests Dashboard & Leaderboards', category: 'Contests Portal', component: ContestWorkspace },
    { id: 'contest-lobby', title: 'Contest Lobby & Live Arena', category: 'Contests Portal', component: ContestLobbyWorkspace },
    { id: 'discussions', title: 'Community Discussions', category: 'Discussions Forum', component: DiscussionsWorkspaceMockup },
    { id: 'discussion-detail', title: 'Discussion Details #248', category: 'Discussions Forum', component: DiscussionDetailWorkspaceMockup },
    { id: 'login', title: 'Secure Login Portal', category: 'Authentication Portal', component: LoginWorkspace },
    { id: 'register', title: 'Secure Registration Portal', category: 'Authentication Portal', component: RegisterWorkspace },
    { id: 'dashboard', title: 'User Performance Dashboard', category: 'User Dashboard', component: DashboardWorkspace },
    { id: 'navbar-demo', title: 'Interactive Navbar Showcase', category: 'Global Components', component: NavbarMockup },
    { id: 'unified-workspace', title: 'Unified Coding Workspace', category: 'IDE Workspaces', component: UnifiedWorkspace },
    { id: 'problems-lobby', title: 'Problems Lobby & Dashboard', category: 'Portal Dashboards', component: ProblemsLobbyWorkspace },
    { id: 'leaderboard', title: 'Global Leaderboard & Top 10', category: 'Rankings & Leaderboards', component: GlobalLeaderboardMockup },
    { id: 'contest-live', title: 'Live Contest Ranking Board', category: 'Rankings & Leaderboards', component: ContestLiveRankingMockup },
    { id: 'topic-rankings', title: 'Topic-wise Skill Rankings', category: 'Rankings & Leaderboards', component: TopicWiseRankingsMockup }
  ];

  const handlePrev = () => {
    const currentIndex = mockupsList.findIndex(m => m.id === route.page);
    const prevIndex = (currentIndex - 1 + mockupsList.length) % mockupsList.length;
    const targetPage = mockupsList[prevIndex].id;
    window.location.hash = `#${targetPage}`;
  };

  const handleNext = () => {
    const currentIndex = mockupsList.findIndex(m => m.id === route.page);
    const nextIndex = (currentIndex + 1) % mockupsList.length;
    const targetPage = mockupsList[nextIndex].id;
    window.location.hash = `#${targetPage}`;
  };

  const handleShuffle = () => {
    const remaining = mockupsList.filter(m => m.id !== route.page);
    if (remaining.length === 0) return;
    const randomIndex = Math.floor(Math.random() * remaining.length);
    const targetPage = remaining[randomIndex].id;
    window.location.hash = `#${targetPage}`;
  };

  if (runtimeError) {
    return (
      <div className="p-8 bg-zinc-950 text-rose-400 font-mono text-xs overflow-auto h-screen w-screen select-text">
        <h1 className="text-sm font-bold text-rose-500 mb-4">Runtime Error Captured:</h1>
        <pre className="whitespace-pre-wrap">{runtimeError}</pre>
      </div>
    );
  }

  if (!sessionChecked) {
    return (
      <div className="h-screen w-screen bg-[#030303] flex items-center justify-center select-none">
        <Loader title="Authenticating Session" subtitle="Verifying your credentials..." />
      </div>
    );
  }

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
                  window.location.hash = `#${m.id}`;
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
  } else if (route.page === 'discussions') {
    ActiveComponent = DiscussionsWorkspace;
    componentProps = {};
  } else if (route.page === 'contest') {
    ActiveComponent = ContestWorkspace;
    componentProps = { contestId: route.params.contestId };
  } else if (route.page === 'contest-lobby') {
    ActiveComponent = ContestLobbyWorkspace;
    componentProps = { contestId: route.params.contestId };
  } else if (route.page === 'status') {
    ActiveComponent = StatusWorkspace;
    componentProps = {};
  } else if (route.page === 'admin-dashboard') {
    ActiveComponent = AdminDashboard;
    componentProps = {};
  } else if (route.page === 'admin-users') {
    ActiveComponent = AdminUserManagement;
    componentProps = {};
  } else if (route.page === 'admin-announcements') {
    ActiveComponent = AdminAnnouncements;
    componentProps = {};
  } else if (route.page === 'admin-contests') {
    ActiveComponent = AdminContests;
    componentProps = {};
  } else if (route.page === 'admin-contest-editor') {
    ActiveComponent = AdminContestEditor;
    componentProps = { contestId: route.params.contestId };
  } else if (route.page === 'admin-problems') {
    ActiveComponent = AdminProblemList;
    componentProps = {};
  } else if (route.page === 'admin-problem-editor') {
    ActiveComponent = AdminProblemEditor;
    componentProps = { problemId: route.params.problemId };
  } else if (route.page === 'admin-viva-dashboard') {
    ActiveComponent = VivaDashboard;
    componentProps = {};
  } else if (route.page === 'admin-viva-create') {
    ActiveComponent = VivaCreate;
    componentProps = {};
  } else if (route.page === 'admin-viva-mentors') {
    ActiveComponent = VivaMentors;
    componentProps = {};
  } else if (route.page === 'admin-servers') {
    ActiveComponent = AdminServerMonitor;
    componentProps = {};
  } else if (route.page === 'admin-noid-management') {
    ActiveComponent = AdminNoidManagement;
    componentProps = {};
  } else if (route.page === 'admin-integrity') {
    ActiveComponent = AdminIntegrity;
    componentProps = {};
  } else if (route.page === 'admin-contest-analysis') {
    ActiveComponent = AdminContestAnalysis;
    componentProps = {};
  } else if (route.page === 'admin-batches') {
    ActiveComponent = AdminBatchManagement;
    componentProps = {};
  } else if (route.page === 'admin-organizations') {
    ActiveComponent = AdminOrganizationManagement;
    componentProps = {};
  } else if (route.page === 'admin-contest-problems') {
    ActiveComponent = AdminContestProblems;
    componentProps = { contestId: route.params.contestId };
  } else if (route.page === 'admin-contest-announcements') {
    ActiveComponent = AdminContestAnnouncements;
    componentProps = { contestId: route.params.contestId };
  } else if (route.page === 'admin-contest-live-monitor') {
    ActiveComponent = AdminContestLiveMonitor;
    componentProps = { contestId: route.params.contestId };
  } else if (route.page === 'admin-contest-proctor-logs') {
    ActiveComponent = AdminContestProctorLogs;
    componentProps = { contestId: route.params.contestId };
  } else if (route.page === 'not-found') {
    ActiveComponent = NotFound;
    componentProps = {};
  } else {
    const match = mockupsList.find(m => m.id === route.page);
    ActiveComponent = match ? match.component : NotFound;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const hasContestId = !!urlParams.get('contestId');

  const showNavbar = ![
    'login',
    'register',
    'mockup-suite',
    'not-found',
    'contest-lobby',
    'admin-dashboard',
    'admin-users',
    'admin-announcements',
    'admin-contests',
    'admin-contest-editor',
    'admin-problems',
    'admin-problem-editor',
    'admin-viva-dashboard',
    'admin-viva-create',
    'admin-viva-mentors',
    'admin-viva-mentors',
    'admin-servers',
    'admin-noid-management',
    'admin-integrity',
    'admin-contest-analysis',
    'admin-batches',
    'admin-organizations',
    'admin-contest-problems',
    'admin-contest-announcements',
    'admin-contest-live-monitor',
    'admin-contest-proctor-logs'
  ].includes(route.page) && !hasContestId;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#030303] text-[#F4F4F5] overflow-hidden select-none">
      {showNavbar && <Navbar currentPath={window.location.pathname} />}
      {/* ── ACTIVE CONTAINER ────────────────────────────────────────── */}
      <div className={`flex-1 w-full overflow-hidden relative ${showNavbar ? '' : 'h-screen'}`}>
        <ActiveComponent {...componentProps} />
      </div>
    </div>
  );
}
