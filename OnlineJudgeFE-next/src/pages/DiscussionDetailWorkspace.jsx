import React, { useState, useEffect } from 'react';
import { ArrowLeft, MessageSquare, Pin, Lock, Users, Eye, ArrowUp, ArrowDown, Bookmark, Bell, Star, FileText, Send, X, CornerDownRight, Check, Award, AlertCircle, HelpCircle } from 'lucide-react';
import api from '../utils/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import CodeEditor from '../components/ui/CodeEditor';
import Input from '../components/ui/Input';

const STATIC_FALLBACK_THREAD = {
  id: 248,
  title: 'How to optimize page faults in LRU simulation?',
  author_name: 'coder_pro',
  author_avatar: 'CP',
  author_reputation: 1240,
  author_discussions: 14,
  author_helpful: 12,
  created_at: '2 hours ago',
  discussion_type: 'question',
  is_pinned: true,
  is_locked: false,
  view_count: 120,
  tags: ['os', 'lru'],
  problem_id: 'os',
  problem_title: 'LRU Page Replacement Simulation',
  content: `I am building a visual simulation for the LRU Page Replacement algorithm. However, when referencing a large set of random page reference strings, the cache hit rates degrade rapidly. Should I implement a secondary hashing lookup, or is there a way to pre-fetch active frames?

Here is a snippet of my current frame eviction loop:

\`\`\`javascript
function evictLRUFrame(frames) {
  let lruFrame = frames[0];
  for (let f of frames) {
    if (f.lastReferencedTime < lruFrame.lastReferencedTime) {
      lruFrame = f;
    }
  }
  return lruFrame;
}
\`\`\`

Currently, this takes O(F) time to search where F is the physical frames count. Can we do better in constant time?`
};

const STATIC_FALLBACK_REPLIES = [
  {
    id: 1001,
    author_name: 'nexus_tutor',
    author_avatar: 'NT',
    author_role: 'Tutor',
    created_at: '1 hour ago',
    content: `To optimize the LRU eviction lookup, you should use a combination of a **Doubly Linked List** and a **Hash Map** (which is the standard implementation for O(1) LRU Cache operations).

*   The **Hash Map** maps page numbers to nodes in the Doubly Linked List.
*   The **Doubly Linked List** stores the pages. The most recently used page is moved to the head, and the least recently used page remains at the tail.

This avoids the linear O(F) scan entirely! When evicting, you simply evict the tail node and delete it from the map. Both operations execute in O(1) time.`,
    upvotes: 18,
    voted: null,
    is_accepted: true,
    children: [
      {
        id: 1002,
        author_name: 'coder_pro',
        author_avatar: 'CP',
        created_at: '45 mins ago',
        content: 'This makes perfect sense! Hashing the page entries gives constant time lookup, and the linked list pointers handle eviction updates in O(1). Thanks, marking as accepted!'
      }
    ]
  },
  {
    id: 1003,
    author_name: 'student_dev',
    author_avatar: 'SD',
    created_at: '30 mins ago',
    content: `If the frame limit F is very small (like 4 or 8 physical frames), the linear scan might actually perform faster due to CPU cache locality compared to pointer chasing in a doubly linked list. Make sure to profile both configurations before deciding!`,
    upvotes: 5,
    voted: null,
    is_accepted: false,
    children: []
  }
];

export default function DiscussionDetailWorkspace() {
  const [upvotes, setUpvotes] = useState(12);
  const [hasVoted, setHasVoted] = useState(null); // 'up' | 'down' | null
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const [newComment, setNewComment] = useState('');
  const [showNestedReplyId, setShowNestedReplyId] = useState(null);
  const [nestedCommentContent, setNestedCommentContent] = useState('');

  const [thread, setThread] = useState(STATIC_FALLBACK_THREAD);
  const [replies, setReplies] = useState(STATIC_FALLBACK_REPLIES);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [threadId, setThreadId] = useState(null);

  const getThreadIdFromHash = () => {
    const hash = window.location.hash;
    const parts = hash.split('/');
    if (parts.length > 1) {
      const parsedId = parseInt(parts[1], 10);
      return isNaN(parsedId) ? null : parsedId;
    }
    return null;
  };

  const fetchThreadDetail = async (id) => {
    setLoading(true);
    try {
      const data = await api.getDiscussionThread(id);
      setThread(data || STATIC_FALLBACK_THREAD);
      setUpvotes(data?.upvote_count || STATIC_FALLBACK_THREAD.upvote_count);
      setReplies(data?.replies || STATIC_FALLBACK_REPLIES);
      setIsOnline(true);
    } catch (err) {
      console.warn('Discussion detail fetch offline fallback activated:', err.message);
      setThread(STATIC_FALLBACK_THREAD);
      setUpvotes(STATIC_FALLBACK_THREAD.upvote_count);
      setReplies(STATIC_FALLBACK_REPLIES);
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = getThreadIdFromHash();
    setThreadId(id);
    if (id) {
      fetchThreadDetail(id);
    } else {
      setLoading(false);
    }
  }, []);

  const handleVoteThread = (type) => {
    if (hasVoted === type) {
      setHasVoted(null);
      setUpvotes(prev => type === 'up' ? prev - 1 : prev + 1);
    } else {
      const diff = hasVoted ? 2 : 1;
      setHasVoted(type);
      setUpvotes(prev => type === 'up' ? prev + diff : prev - diff);
    }
  };

  const handleReplyVote = (replyId, type) => {
    setReplies(prevReplies => {
      return prevReplies.map(rep => {
        if (rep.id === replyId) {
          if (rep.voted === type) {
            return { ...rep, voted: null, upvotes: type === 'up' ? rep.upvotes - 1 : rep.upvotes + 1 };
          } else {
            const diff = rep.voted ? 2 : 1;
            return { ...rep, voted: type, upvotes: type === 'up' ? rep.upvotes + diff : rep.upvotes - diff };
          }
        }
        return rep;
      });
    });
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const newReply = {
      id: Date.now(),
      author_name: 'anant_pandey (You)',
      author_avatar: 'AP',
      author_role: 'User',
      created_at: 'Just now',
      content: newComment,
      upvotes: 1,
      voted: 'up',
      is_accepted: false,
      children: []
    };

    setReplies([...replies, newReply]);
    setNewComment('');
  };

  const handleAddNestedReply = (replyId) => {
    if (!nestedCommentContent.trim()) return;

    setReplies(prevReplies => {
      return prevReplies.map(rep => {
        if (rep.id === replyId) {
          const newChild = {
            id: Date.now(),
            author_name: 'anant_pandey (You)',
            author_avatar: 'AP',
            created_at: 'Just now',
            content: nestedCommentContent
          };
          return {
            ...rep,
            children: [...rep.children, newChild]
          };
        }
        return rep;
      });
    });

    setNestedCommentContent('');
    setShowNestedReplyId(null);
  };

  if (loading) {
    return (
      <div className="h-full w-full bg-[#030303] flex items-center justify-center">
        <Loader title="Loading Thread Details" subtitle="Fetching user posts and reply hierarchies..." />
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[#030303] text-[#F4F4F5] p-6 md:p-8 flex flex-col items-center overflow-y-auto select-none relative pb-20 text-left">
      <div className="absolute top-0 left-1/4 w-[500px] h-[300px] bg-gradient-to-r from-[#6366F1]/5 via-[#06B6D4]/5 to-transparent blur-[120px] pointer-events-none rounded-full" />

      <div className="w-full max-w-6xl space-y-6 z-10 font-sans">
        
        {/* ── BREADCRUMB NAVIGATION ────────────────────────────────────────── */}
        <button 
          onClick={() => {
            window.location.hash = '#discussions';
          }}
          className="flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition-all bg-transparent border-none outline-none cursor-pointer"
        >
          <ArrowLeft size={13} />
          Back to Discussions
        </button>

        {/* ── MAIN CONTENT GRID ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* Expanded Post Main Card */}
            <div className="p-6 md:p-8 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#6366F1]/2 via-transparent to-transparent opacity-50 pointer-events-none" />
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {thread.is_pinned && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[9px] font-bold uppercase tracking-wider border border-amber-500/20">
                      Pinned
                    </span>
                  )}
                  <span className="inline-flex px-2.5 py-0.5 rounded border border-[#6366F1]/20 text-[#8B5CF6] text-[9px] font-bold uppercase tracking-wider bg-[#6366F1]/5 font-mono">
                    {thread.discussion_type}
                  </span>
                </div>

                <h1 className="text-xl md:text-2xl font-black text-white leading-snug tracking-tight">
                  {thread.title}
                </h1>
              </div>

              <div className="text-xs text-[#E4E4E7] leading-relaxed space-y-4 font-sans whitespace-pre-line bg-[#070708] p-5 rounded-xl border border-[#1F1F23]">
                {thread.content}
              </div>

              {thread.problem_id && (
                <div className="p-4 rounded-xl border border-[#1F1F23]/80 bg-[#070708] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <FileText size={15} className="text-indigo-400" />
                    <div>
                      <span className="text-[10px] text-[#A1A1AA] block font-mono">Linked Task Challenge</span>
                      <span className="text-xs font-bold text-white">{thread.problem_title || 'OS Lab Exercise'}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      window.location.hash = `#${thread.problem_id}`;
                    }}
                    className="px-4 py-2 bg-[#1F1F23] hover:bg-[#2C2C32] border border-[#3A3A40] text-xs font-bold text-white rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    Go Solve
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-[#1F1F23]/60 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-[#1F1F23] border border-[#3A3A40] flex items-center justify-center text-[10px] font-bold text-indigo-400">
                    {thread.author_avatar || thread.author_name?.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <span className="font-bold text-[#E4E4E7] block">{thread.author_name}</span>
                    <span className="text-[#A1A1AA] text-[10px] font-mono">{thread.created_at} • {thread.view_count || 120} views</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-[#070708] border border-[#1F1F23] rounded-lg p-0.5 font-mono text-xs">
                    <button 
                      onClick={() => handleVoteThread('up')}
                      className={`p-1.5 rounded transition-all cursor-pointer ${hasVoted === 'up' ? 'text-emerald-500 bg-emerald-500/10' : 'text-[#52525B] hover:text-white'}`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <span className={`px-2 font-bold ${hasVoted === 'up' ? 'text-emerald-500' : hasVoted === 'down' ? 'text-rose-500' : 'text-white'}`}>
                      {upvotes}
                    </span>
                    <button 
                      onClick={() => handleVoteThread('down')}
                      className={`p-1.5 rounded transition-all cursor-pointer ${hasVoted === 'down' ? 'text-rose-500 bg-rose-500/10' : 'text-[#52525B] hover:text-white'}`}
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>

                  <button 
                    onClick={() => setIsBookmarked(!isBookmarked)}
                    className={`p-2 rounded-lg border transition-all cursor-pointer ${
                      isBookmarked ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' : 'border-[#1F1F23] text-[#52525B] hover:text-white'
                    }`}
                    title={isBookmarked ? 'Bookmarked' : 'Add Bookmark'}
                  >
                    <Bookmark size={13} className={isBookmarked ? 'fill-indigo-400' : ''} />
                  </button>

                  <button 
                    onClick={() => setIsSubscribed(!isSubscribed)}
                    className={`p-2 rounded-lg border transition-all cursor-pointer ${
                      isSubscribed ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' : 'border-[#1F1F23] text-[#52525B] hover:text-white'
                    }`}
                    title={isSubscribed ? 'Notifications Active' : 'Subscribe'}
                  >
                    <Bell size={13} className={isSubscribed ? 'fill-indigo-400' : ''} />
                  </button>
                </div>
              </div>
            </div>

            {/* Replies List */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-2 border-b border-[#1F1F23]">
                Replies ({replies.reduce((sum, r) => sum + 1 + r.children.length, 0)})
              </h3>

              <div className="space-y-6">
                {replies.map((reply) => {
                  return (
                    <div key={reply.id} className="space-y-4">
                      <div className={`p-4 rounded-xl border relative ${
                        reply.is_accepted 
                          ? 'border-emerald-500/30 bg-emerald-500/[0.02]' 
                          : 'border-[#1F1F23] bg-[#070708]'
                      }`}>
                        {reply.is_accepted && (
                          <span className="absolute -top-2 right-4 inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-emerald-500 text-black text-[8px] font-black uppercase tracking-wider shadow">
                            <Award size={9} />
                            Accepted Solution
                          </span>
                        )}

                        <div className="space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-full bg-[#1F1F23] border border-[#3A3A40] flex items-center justify-center text-[9px] font-bold text-[#A1A1AA]">
                                {reply.author_avatar || reply.author_name?.substring(0, 2).toUpperCase()}
                              </div>
                              <span className="font-bold text-white">{reply.author_name}</span>
                              {reply.author_role && (
                                <span className="text-[8px] px-1 rounded bg-[#6366F1]/10 text-[#8B5CF6] border border-[#6366F1]/20 font-bold font-sans uppercase">
                                  {reply.author_role}
                                </span>
                              )}
                              <span className="text-[#52525B] font-mono text-[10px]">{reply.created_at}</span>
                            </div>

                            <div className="flex items-center bg-[#030303]/40 border border-[#1F1F23] rounded p-0.5 font-mono text-[10px]">
                              <button 
                                onClick={() => handleReplyVote(reply.id, 'up')}
                                className={`p-1 rounded cursor-pointer ${reply.voted === 'up' ? 'text-emerald-500' : 'text-[#52525B]'}`}
                              >
                                <ArrowUp size={11} />
                              </button>
                              <span className="px-1.5 font-bold text-white">{reply.upvotes}</span>
                              <button 
                                onClick={() => handleReplyVote(reply.id, 'down')}
                                className={`p-1 rounded cursor-pointer ${reply.voted === 'down' ? 'text-rose-500' : 'text-[#52525B]'}`}
                              >
                                <ArrowDown size={11} />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-[#E4E4E7] leading-relaxed whitespace-pre-line font-sans pl-1">
                            {reply.content}
                          </p>

                          <div className="flex items-center gap-4 text-[10px] text-[#A1A1AA] pt-1">
                            <button 
                              onClick={() => setShowNestedReplyId(showNestedReplyId === reply.id ? null : reply.id)}
                              className="hover:text-white transition-all bg-transparent border-none cursor-pointer font-bold"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      </div>

                      {showNestedReplyId === reply.id && (
                        <div className="pl-6 flex gap-3 items-start animate-fadeIn">
                          <CornerDownRight size={14} className="text-[#52525B] mt-3 shrink-0" />
                          <div className="flex-1 flex gap-2">
                            <input 
                              type="text" 
                              placeholder={`Reply to ${reply.author_name}...`}
                              value={nestedCommentContent}
                              onChange={(e) => setNestedCommentContent(e.target.value)}
                              className="flex-1 bg-[#070708] border border-[#1F1F23] rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-[#6366F1] transition-all"
                            />
                            <button 
                              onClick={() => handleAddNestedReply(reply.id)}
                              className="px-4 py-2 bg-[#6366F1] hover:bg-[#5254D8] text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer"
                            >
                              Post
                            </button>
                          </div>
                        </div>
                      )}

                      {reply.children?.map((child) => {
                        return (
                          <div key={child.id} className="pl-6 flex gap-3 items-start">
                            <CornerDownRight size={14} className="text-[#52525B] mt-4 shrink-0" />
                            <div className="flex-1 p-3.5 rounded-xl border border-[#1F1F23] bg-[#070708]/60 space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-2">
                                  <div className="w-5 h-5 rounded-full bg-[#1F1F23] border border-[#3A3A40] flex items-center justify-center text-[9px] font-bold text-[#A1A1AA]">
                                    {child.author_avatar || child.author_name?.substring(0, 2).toUpperCase()}
                                  </div>
                                  <span className="font-bold text-white">{child.author_name}</span>
                                  <span className="text-[#52525B] font-mono text-[9px]">{child.created_at}</span>
                                </div>
                              </div>
                              <p className="text-xs text-[#A1A1AA] leading-relaxed whitespace-pre-line pl-1 font-sans">
                                {child.content}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            <form 
              onSubmit={handleAddComment}
              className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4"
            >
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Post a Reply</h3>
              
              <div className="space-y-2">
                <textarea 
                  rows={4}
                  placeholder="Share your feedback, ask queries, or propose modifications... (Supports Markdown)"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                  className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl p-4 text-xs text-white outline-none focus:border-[#6366F1] transition-all resize-none font-mono"
                />
              </div>

              <div className="flex justify-end">
                <Button 
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={Send}
                >
                  Post Reply
                </Button>
              </div>
            </form>

          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-mono">Author profile</span>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#6366F1]/10 text-[#6366F1] border-[#6366F1]/20 flex items-center justify-center text-base font-black shrink-0">
                  {thread.author_avatar || thread.author_name?.substring(0, 2).toUpperCase()}
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-sm font-extrabold text-white truncate">{thread.author_name}</h4>
                  <div className="flex items-center gap-1 text-xs text-[#A1A1AA]">
                    <Star size={12} className="text-amber-500 fill-amber-500 shrink-0" />
                    <span className="font-bold text-white font-mono">{thread.author_reputation || 1240}</span> rep points
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs pt-4 border-t border-[#1F1F23]/60 font-mono">
                <div>
                  <span className="text-[#A1A1AA] block text-[9px]">THREADS</span>
                  <span className="text-white font-bold">{thread.author_discussions || 14} posts</span>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block text-[9px]">SOLUTIONS</span>
                  <span className="text-emerald-500 font-bold">{thread.author_helpful || 12} checks</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-mono">Similar threads</span>
              
              <div className="space-y-3 text-xs leading-snug">
                {[
                  { id: 249, title: 'NexusCode Biweekly Challenge #14 Solutions & Editorial', replies: 22 },
                  { id: 252, title: 'Dynamic Programming: Knapsack visual guide', replies: 8 },
                  { id: 250, title: 'TCP 3-Way Handshake connection resets', replies: 3 }
                ].map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => {
                      window.location.hash = `#discussion/${item.id}`;
                      window.location.reload();
                    }}
                    className="p-3 bg-[#070708] hover:bg-[#0B0B0C] border border-[#1F1F23] hover:border-[#3A3A40] rounded-xl cursor-pointer transition-all space-y-2 group"
                  >
                    <span className="text-[#E4E4E7] group-hover:text-[#6366F1] font-semibold transition-colors block">
                      {item.title}
                    </span>
                    <span className="text-[10px] font-mono text-[#A1A1AA] block">
                      {item.replies} replies
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0B0B0C] space-y-3 text-xs text-[#A1A1AA]">
              <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <AlertCircle size={13} className="text-indigo-400" />
                Markdown CheatSheet
              </span>
              <ul className="list-disc pl-4 space-y-1.5 font-mono text-[10px]">
                <li>**bold** or *italic*</li>
                <li># heading or ## subheading</li>
                <li>\`inline code\`</li>
              </ul>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
