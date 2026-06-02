import React, { useState } from 'react';
import { MessageSquare, Pin, Lock, Users, Eye, ArrowUp, ArrowDown, Plus, Search, Filter, RefreshCw, Star, Tag, AlertCircle, ChevronRight, HelpCircle, X, Check, Clock, TrendingUp } from 'lucide-react';

export default function DiscussionsWorkspace() {
  const [activeTab, setActiveTab] = useState('all'); // all | general | question | bug | tutorial | announcement
  const [searchQuery, setSearchQuery] = useState('');
  const [sortFilter, setSortFilter] = useState('newest'); // newest | popular | hot | trending
  const [selectedTag, setSelectedTag] = useState('');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('general');
  const [newContent, setNewContent] = useState('');
  const [newProblemId, setNewProblemId] = useState('');
  const [newTags, setNewTags] = useState([]);

  // Mock User Reputation Stats
  const userStats = {
    reputation: 340,
    discussions: 8,
    replies: 45,
    helpful: 5,
  };

  // Mock Tags
  const tags = [
    { id: 1, name: 'dsa', count: 124 },
    { id: 2, name: 'sql', count: 85 },
    { id: 3, name: 'os', count: 42 },
    { id: 4, name: 'networks', count: 31 },
    { id: 5, name: 'editorial', count: 19 },
    { id: 6, name: 'react', count: 56 },
    { id: 7, name: 'docker', count: 28 },
  ];

  // Mock Discussions List
  const [threads, setThreads] = useState([
    {
      id: 248,
      title: 'How to optimize page faults in LRU simulation?',
      author_name: 'coder_pro',
      author_avatar: 'CP',
      created_at: '2 hours ago',
      discussion_type: 'question',
      is_pinned: true,
      is_locked: false,
      upvote_count: 12,
      reply_count: 4,
      view_count: 120,
      tags: ['os', 'lru'],
      content: 'I am building a visual simulation for the LRU Page Replacement algorithm. However, when referencing a large set of random page reference strings, the cache hit rates degrade rapidly. Should I implement a secondary hashing lookup, or is there a way to pre-fetch active frames?'
    },
    {
      id: 249,
      title: 'NexusCode Biweekly Challenge #14 Solutions & Editorial',
      author_name: 'nexus_tutor',
      author_avatar: 'NT',
      created_at: '5 hours ago',
      discussion_type: 'announcement',
      is_pinned: true,
      is_locked: true,
      upvote_count: 48,
      reply_count: 22,
      view_count: 840,
      tags: ['editorial', 'challenge'],
      content: 'Here are the official solution strategies and time complexities for Biweekly Challenge #14. Feel free to review the clean C++ and Python models.'
    },
    {
      id: 250,
      title: 'Why is my TCP 3-Way Handshake getting terminated?',
      author_name: 'student_dev',
      author_avatar: 'SD',
      created_at: '1 day ago',
      discussion_type: 'question',
      is_pinned: false,
      is_locked: false,
      upvote_count: 3,
      reply_count: 2,
      view_count: 45,
      tags: ['networks', 'tcp'],
      content: 'I am tracing packets using the trace panel in the computer networks sandbox. I see the SYN and SYN-ACK sent, but the final ACK from client never reaches the server queue. Any pointers?'
    },
    {
      id: 251,
      title: 'SQL syntax error on Group By average time calculation',
      author_name: 'john_doe',
      author_avatar: 'JD',
      created_at: '2 days ago',
      discussion_type: 'bug',
      is_pinned: false,
      is_locked: false,
      upvote_count: -1,
      reply_count: 1,
      view_count: 32,
      tags: ['sql', 'database'],
      content: 'I am getting a SQL syntax error: "Expression #2 of SELECT list is not in GROUP BY clause". I used GROUP BY machine_id, but select columns are machine_id and average timestamp subtraction.'
    },
    {
      id: 252,
      title: 'Tutorial: Dynamic Programming: Knapsack visual guide',
      author_name: 'algo_expert',
      author_avatar: 'AE',
      created_at: '3 days ago',
      discussion_type: 'tutorial',
      is_pinned: false,
      is_locked: false,
      upvote_count: 35,
      reply_count: 8,
      view_count: 410,
      tags: ['dsa', 'dp'],
      content: 'Dynamic Programming is often hard to grasp. Here is a visual grid breakdown of the 0/1 Knapsack formulation showing step-by-step table updates.'
    }
  ]);

  const handleCreateThread = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newThread = {
      id: threads.length + 253,
      title: newTitle,
      author_name: 'anant_pandey (You)',
      author_avatar: 'AP',
      created_at: 'Just now',
      discussion_type: newType,
      is_pinned: false,
      is_locked: false,
      upvote_count: 1,
      reply_count: 0,
      view_count: 1,
      tags: newTags,
      content: newContent
    };

    setThreads([newThread, ...threads]);
    
    // Reset Form
    setNewTitle('');
    setNewType('general');
    setNewContent('');
    setNewProblemId('');
    setNewTags([]);
    setShowCreateModal(false);
  };

  const handleToggleTag = (tag) => {
    setSelectedTag(prev => prev === tag ? '' : tag);
  };

  // Filtering Logic
  const filteredThreads = threads.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTab = activeTab === 'all' ? true : t.discussion_type === activeTab;
    const matchesTag = selectedTag ? t.tags.includes(selectedTag) : true;

    return matchesSearch && matchesTab && matchesTag;
  }).sort((a, b) => {
    if (sortFilter === 'popular') return b.reply_count - a.reply_count;
    if (sortFilter === 'hot') return b.upvote_count - a.upvote_count;
    if (sortFilter === 'trending') return b.view_count - a.view_count;
    return b.id - a.id; // newest (descending id)
  });

  const getTypeStyle = (type) => {
    const styles = {
      general: 'border-slate-500/20 text-[#A1A1AA] bg-slate-500/5',
      question: 'border-[#6366F1]/20 text-[#8B5CF6] bg-[#6366F1]/5',
      bug: 'border-rose-500/20 text-rose-500 bg-rose-500/5',
      tutorial: 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5',
      announcement: 'border-amber-500/20 text-amber-500 bg-amber-500/5'
    };
    return styles[type] || styles.general;
  };

  return (
    <div className="h-full w-full bg-[#030303] text-[#F4F4F5] p-6 md:p-8 flex flex-col items-center overflow-y-auto select-none relative pb-20">
      {/* Background ambient gradient glow */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[300px] bg-gradient-to-l from-[#6366F1]/5 via-[#06B6D4]/5 to-transparent blur-[120px] pointer-events-none rounded-full" />

      <div className="w-full max-w-6xl space-y-6 z-10">
        
        {/* ── TOP HERO BANNER ────────────────────────────────────────────────── */}
        <div className="p-6 md:p-8 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#6366F1]/3 via-transparent to-transparent opacity-50 pointer-events-none" />
          <div className="space-y-2 max-w-xl">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
              NexusCode <span className="text-[#6366F1]">Discussions</span>
            </h1>
            <p className="text-xs md:text-sm text-[#A1A1AA] leading-relaxed">
              Join the developer forum. Exchange algorithmic designs, ask system engineering questions, debug code logic, and share programming tutorials.
            </p>
          </div>

          <button 
            onClick={() => setShowCreateModal(true)}
            className="px-5 py-3 bg-[#6366F1] hover:bg-[#5254D8] text-white font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer flex items-center gap-2 shrink-0 shadow-lg shadow-[#6366F1]/10"
          >
            <Plus size={13} />
            Start Discussion
          </button>
        </div>

        {/* ── SEARCH & FILTER HUB ────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-[#1F1F23] pb-4">
          {/* Tabs navigation */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#0F0F11] border border-[#1F1F23] p-1 rounded-xl w-full md:w-auto">
            {['all', 'general', 'question', 'bug', 'tutorial', 'announcement'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wide cursor-pointer ${
                  activeTab === tab
                    ? 'bg-[#1F1F23] text-white border border-[#3A3A40]'
                    : 'text-[#A1A1AA] hover:text-white border border-transparent'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Sort & Search Group */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Sort Selector */}
            <div className="flex items-center gap-1.5 bg-[#0F0F11] border border-[#1F1F23] rounded-xl px-3.5 py-2 text-xs text-[#A1A1AA]">
              <TrendingUp size={13} />
              <select
                value={sortFilter}
                onChange={(e) => setSortFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-white cursor-pointer text-xs"
              >
                <option value="newest" className="bg-[#0F0F11]">Newest</option>
                <option value="popular" className="bg-[#0F0F11]">Most Replies</option>
                <option value="hot" className="bg-[#0F0F11]">Top Upvotes</option>
                <option value="trending" className="bg-[#0F0F11]">Trending</option>
              </select>
            </div>

            {/* Search Box */}
            <div className="flex items-center gap-2 bg-[#0F0F11] border border-[#1F1F23] rounded-xl px-3.5 py-2 text-xs w-full md:w-48 focus-within:border-[#6366F1] transition-all">
              <Search size={13} className="text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search forum..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-white w-full placeholder-[#52525B]"
              />
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT GRID ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column: Discussions List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredThreads.length === 0 ? (
              <div className="text-center py-16 bg-[#0B0B0C] border border-[#1F1F23] rounded-2xl flex flex-col justify-center items-center gap-3">
                <MessageSquare size={36} className="text-[#52525B]" />
                <p className="text-xs uppercase text-[#A1A1AA] tracking-wider font-bold">No Discussions Found</p>
                <p className="text-[11px] text-[#52525B]">Try altering search parameters, tags or categories.</p>
              </div>
            ) : (
              filteredThreads.map((thread) => {
                return (
                  <div 
                    key={thread.id}
                    onClick={() => {
                      // Simulating navigating to details
                      window.location.hash = `#discussion/${thread.id}`;
                    }}
                    className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] hover:border-[#6366F1]/50 hover:bg-[#0F0F11]/80 hover:shadow-xl hover:shadow-[#6366F1]/5 transition-all duration-300 flex justify-between items-start gap-4 cursor-pointer group relative"
                  >
                    {/* Glowing status line */}
                    {thread.is_pinned && (
                      <div className="absolute top-0 left-6 right-6 h-[2px] bg-amber-500 rounded-full pointer-events-none" />
                    )}

                    <div className="space-y-3.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {thread.is_pinned && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[9px] font-bold uppercase tracking-wider border border-amber-500/20">
                            <Pin size={9} className="fill-amber-500" />
                            Pinned
                          </span>
                        )}
                        {thread.is_locked && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 text-[9px] font-bold uppercase tracking-wider border border-rose-500/20">
                            <Lock size={9} />
                            Locked
                          </span>
                        )}
                        <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getTypeStyle(thread.discussion_type)}`}>
                          {thread.discussion_type}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-white group-hover:text-[#6366F1] transition-colors leading-snug truncate">
                          {thread.title}
                        </h3>
                        <p className="text-xs text-[#A1A1AA] line-clamp-2 leading-relaxed">
                          {thread.content}
                        </p>
                      </div>

                      {/* Metadata / Tags */}
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#1F1F23]/60">
                        {/* Author Info */}
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-5 h-5 rounded-full bg-[#1F1F23] border border-[#3A3A40] flex items-center justify-center text-[9px] font-bold text-[#A1A1AA]">
                            {thread.author_avatar}
                          </div>
                          <span className="font-semibold text-[#E4E4E7]">{thread.author_name}</span>
                          <span className="text-[#52525B] font-mono">{thread.created_at}</span>
                        </div>

                        {/* Hashtags */}
                        <div className="flex items-center gap-1.5">
                          {thread.tags.map(t => (
                            <span 
                              key={t}
                              className="text-[9px] font-bold font-mono text-[#06B6D4] bg-[#06B6D4]/5 border border-[#06B6D4]/10 px-2 py-0.5 rounded"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Stats metrics */}
                    <div className="flex flex-row md:flex-col gap-3 md:gap-4 md:items-end justify-end pt-2 shrink-0">
                      <div className="flex items-center gap-1 text-[11px] font-mono text-[#A1A1AA]" title="Upvotes">
                        <ArrowUp size={12} className="text-[#A1A1AA]" />
                        <span className="font-bold text-white">{thread.upvote_count}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-mono text-[#A1A1AA]" title="Replies">
                        <MessageSquare size={12} />
                        <span className="font-bold text-[#E4E4E7]">{thread.reply_count}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-mono text-[#A1A1AA]" title="Views">
                        <Eye size={12} />
                        <span className="font-semibold">{thread.view_count}</span>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: User Stats & Popular Tags */}
          <div className="space-y-6">
            
            {/* User Stats Widget */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-mono">Your Forum reputation</span>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-xl text-center">
                  <span className="text-2xl font-black text-[#6366F1] font-mono block">{userStats.reputation}</span>
                  <span className="text-[9px] text-[#A1A1AA] uppercase tracking-wider font-semibold">Rep Points</span>
                </div>
                <div className="p-3 bg-[#070708] border border-[#1F1F23] rounded-xl text-center">
                  <span className="text-2xl font-black text-emerald-500 font-mono block">{userStats.helpful}</span>
                  <span className="text-[9px] text-[#A1A1AA] uppercase tracking-wider font-semibold">Accepted Answers</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-[#1F1F23]/60 font-mono">
                <div>
                  <span className="text-[#A1A1AA] block">Threads Raised</span>
                  <span className="text-white font-bold">{userStats.discussions} posts</span>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block">Comments Logged</span>
                  <span className="text-white font-bold">{userStats.replies} replies</span>
                </div>
              </div>
            </div>

            {/* Popular Tags cloud */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-mono">Trending Hashtags</span>
              
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const isActive = selectedTag === tag.name;
                  return (
                    <button
                      key={tag.id}
                      onClick={() => handleToggleTag(tag.name)}
                      className={`px-3 py-1 rounded-xl text-xs transition-all cursor-pointer font-mono border flex items-center gap-1 ${
                        isActive 
                          ? 'bg-[#6366F1]/10 border-[#6366F1] text-white font-bold shadow-md shadow-[#6366F1]/5'
                          : 'bg-[#070708] border-[#1F1F23] text-[#A1A1AA] hover:text-white hover:border-[#3A3A40]'
                      }`}
                    >
                      <span>#{tag.name}</span>
                      <span className={`text-[9px] font-semibold font-sans px-1 rounded-full ${isActive ? 'bg-[#6366F1] text-white' : 'bg-[#1F1F23] text-[#52525B]'}`}>
                        {tag.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Discussion Guidelines */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0B0B0C] space-y-3 text-xs text-[#A1A1AA]">
              <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <HelpCircle size={13} className="text-indigo-400" />
                Community Conduct
              </span>
              <ul className="list-disc pl-4 space-y-1.5">
                <li>Search similar topics before raising a new thread.</li>
                <li>Write clear, non-clickbait titles.</li>
                <li>Add snippets inside code blocks (supports Markdown).</li>
                <li>Be respectful. Help others debug their code.</li>
              </ul>
            </div>

          </div>

        </div>

      </div>

      {/* ── CREATE DISCUSSION MODAL ────────────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center animate-fadeIn p-4">
          {/* Overlay background */}
          <div 
            onClick={() => setShowCreateModal(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-all"
          />

          {/* Modal Form */}
          <form 
            onSubmit={handleCreateThread}
            className="w-full max-w-xl bg-[#0F0F11] border border-[#1F1F23] rounded-2xl p-6 z-10 space-y-4 relative shadow-2xl animate-scaleUp"
          >
            <div className="flex justify-between items-center pb-2 border-b border-[#1F1F23]">
              <h3 className="text-base font-extrabold text-white">Start New Discussion</h3>
              <button 
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded bg-transparent border border-[#1F1F23] hover:border-[#3A3A40] text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#A1A1AA] uppercase">Discussion Title</label>
              <input 
                type="text" 
                placeholder="What is your discussion about?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#6366F1] transition-all"
              />
            </div>

            {/* Type & Problem ID Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase">Category Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#6366F1] cursor-pointer"
                >
                  <option value="general" className="bg-[#0F0F11]">General</option>
                  <option value="question" className="bg-[#0F0F11]">Question</option>
                  <option value="bug" className="bg-[#0F0F11]">Bug Report</option>
                  <option value="tutorial" className="bg-[#0F0F11]">Tutorial</option>
                  <option value="announcement" className="bg-[#0F0F11]">Announcement</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase">Problem ID (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g., 102"
                  value={newProblemId}
                  onChange={(e) => setNewProblemId(e.target.value)}
                  className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#6366F1] transition-all"
                />
              </div>
            </div>

            {/* Tags Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#A1A1AA] uppercase block">Select Tags (Multiple)</label>
              <div className="flex flex-wrap gap-2">
                {tags.map(t => {
                  const isSel = newTags.includes(t.name);
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => {
                        if (isSel) setNewTags(newTags.filter(x => x !== t.name));
                        else setNewTags([...newTags, t.name]);
                      }}
                      className={`px-3 py-1 rounded-xl text-[10px] font-mono font-bold border transition-all cursor-pointer ${
                        isSel 
                          ? 'bg-[#6366F1]/15 border-[#6366F1] text-white' 
                          : 'bg-[#070708] border-[#1F1F23] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      #{t.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#A1A1AA] uppercase">Post Content</label>
              <textarea 
                placeholder="Describe your discussion... (Supports Markdown)"
                rows={6}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                required
                className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl p-4 text-xs text-white outline-none focus:border-[#6366F1] transition-all resize-none font-mono"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button 
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 py-3 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-semibold text-white rounded-xl active:scale-95 transition-all cursor-pointer text-center"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 py-3 bg-[#6366F1] hover:bg-[#5254D8] text-white font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-[#6366F1]/10"
              >
                Publish Post
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
