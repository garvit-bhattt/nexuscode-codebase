import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, MessageSquare, Pin, Lock, Eye, ArrowUp, ArrowDown, Bookmark, Bell, Star, FileText, Send, X, CornerDownRight, Check, Award, AlertCircle, Trash2, Edit3, MoreHorizontal } from 'lucide-react';
import api from '../utils/api';
import useAuthStore from '../store/useAuthStore';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';

// ── HELPERS ──────────────────────────────────────────────────────────────────
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  if (isNaN(diffMs)) return dateStr;
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

// ── NESTED REPLY COMPONENT ──────────────────────────────────────────────────
function ReplyCard({ reply, threadAuthorId, acceptedReplyId, isAuthenticated, user, onVote, onReply, onAccept, onDelete, depth = 0 }) {
  const isAccepted = reply.id === acceptedReplyId;
  const isThreadAuthor = reply.author_id === threadAuthorId;
  const canDelete = user && (reply.author_id === user.id || user.admin_type === 'Super Admin' || user.admin_type === 'Admin');
  const canAccept = user && user.id === threadAuthorId && !acceptedReplyId && !reply.parent_reply;

  const voteColor = (val) => {
    if (reply.user_vote === val) return val === 1 ? 'text-emerald-500' : 'text-rose-500';
    return 'text-[#52525B] hover:text-white';
  };

  return (
    <div className="space-y-3">
      <div className={`p-4 rounded-xl border relative ${
        isAccepted ? 'border-emerald-500/30 bg-emerald-500/[0.02]' : 'border-[#1F1F23] bg-[#070708]'
      }`}>
        {isAccepted && (
          <span className="absolute -top-2 right-4 inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-emerald-500 text-black text-[8px] font-black uppercase tracking-wider shadow">
            <Award size={9} /> Accepted Solution
          </span>
        )}

        <div className="space-y-3">
          {/* Header */}
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-[#1F1F23] border border-[#3A3A40] flex items-center justify-center text-[9px] font-bold text-[#A1A1AA]">
                {reply.author_name?.substring(0, 2).toUpperCase() || 'U'}
              </div>
              <span className="font-bold text-white">{reply.author_name}</span>
              {isThreadAuthor && (
                <span className="text-[8px] px-1 rounded bg-[#6366F1]/10 text-[#8B5CF6] border border-[#6366F1]/20 font-bold uppercase">OP</span>
              )}
              {reply.is_edited && (
                <span className="text-[#52525B] text-[9px] italic" title={`Edited ${timeAgo(reply.edited_at)}`}>(edited)</span>
              )}
              <span className="text-[#52525B] font-mono text-[10px]">{timeAgo(reply.created_at)}</span>
            </div>

            {/* Vote Buttons */}
            <div className="flex items-center bg-[#030303]/40 border border-[#1F1F23] rounded p-0.5 font-mono text-[10px]">
              <button
                onClick={() => onVote(reply.id, reply.user_vote === 1 ? 0 : 1)}
                className={`p-1 rounded cursor-pointer transition-all ${voteColor(1)}`}
              >
                <ArrowUp size={11} />
              </button>
              <span className="px-1.5 font-bold text-white">{(reply.upvote_count || 0) - (reply.downvote_count || 0)}</span>
              <button
                onClick={() => onVote(reply.id, reply.user_vote === -1 ? 0 : -1)}
                className={`p-1 rounded cursor-pointer transition-all ${voteColor(-1)}`}
              >
                <ArrowDown size={11} />
              </button>
            </div>
          </div>

          {/* Content */}
          <p className="text-xs text-[#E4E4E7] leading-relaxed whitespace-pre-line font-sans pl-1">
            {reply.content}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-4 text-[10px] text-[#A1A1AA] pt-1">
            {isAuthenticated && (
              <button onClick={() => onReply(reply.id)} className="hover:text-white transition-all bg-transparent border-none cursor-pointer font-bold">
                Reply
              </button>
            )}
            {canAccept && (
              <button onClick={() => onAccept(reply.id)} className="hover:text-emerald-400 transition-all bg-transparent border-none cursor-pointer font-bold flex items-center gap-0.5">
                <Check size={10} /> Accept
              </button>
            )}
            {canDelete && (
              <button onClick={() => onDelete(reply.id)} className="hover:text-rose-400 transition-all bg-transparent border-none cursor-pointer font-bold flex items-center gap-0.5">
                <Trash2 size={10} /> Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Nested Child Replies */}
      {reply.child_replies && reply.child_replies.length > 0 && depth < 3 && (
        <div className="pl-6 space-y-3">
          {reply.child_replies.map((child) => (
            <div key={child.id} className="flex gap-3 items-start">
              <CornerDownRight size={14} className="text-[#52525B] mt-4 shrink-0" />
              <div className="flex-1">
                <ReplyCard
                  reply={child}
                  threadAuthorId={threadAuthorId}
                  acceptedReplyId={acceptedReplyId}
                  isAuthenticated={isAuthenticated}
                  user={user}
                  onVote={onVote}
                  onReply={onReply}
                  onAccept={onAccept}
                  onDelete={onDelete}
                  depth={depth + 1}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function DiscussionDetailWorkspace({ threadId: propThreadId }) {
  const { user, isAuthenticated } = useAuthStore();

  // Thread state
  const [thread, setThread] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [similarThreads, setSimilarThreads] = useState([]);

  // Vote state for the thread itself
  const [threadVote, setThreadVote] = useState(0); // 1, -1, 0
  const [threadUpvotes, setThreadUpvotes] = useState(0);
  const [threadDownvotes, setThreadDownvotes] = useState(0);

  // Bookmark & Subscription state
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Reply forms
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyingToId, setReplyingToId] = useState(null);
  const [nestedContent, setNestedContent] = useState('');

  // Thread edit/delete
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editReason, setEditReason] = useState('');

  // WebSocket ref
  const wsRef = useRef(null);

  // ── Resolve thread ID from props or hash ─────────────────────────────────
  const resolvedId = propThreadId || (() => {
    const hash = window.location.hash;
    const parts = hash.split('/');
    if (parts.length > 1) {
      const parsed = parseInt(parts[1], 10);
      return isNaN(parsed) ? null : parsed;
    }
    // Also check pathname /discussion/:id
    const path = window.location.pathname;
    if (path.startsWith('/discussion/')) {
      const parsed = parseInt(path.split('/')[2], 10);
      return isNaN(parsed) ? null : parsed;
    }
    return null;
  })();

  // ── Fetch thread detail ──────────────────────────────────────────────────
  const fetchThread = useCallback(async () => {
    if (!resolvedId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDiscussionThread(resolvedId);
      if (!data) throw new Error('Thread not found');
      setThread(data);
      setReplies(data.replies || []);
      setThreadUpvotes(data.upvote_count || 0);
      setThreadDownvotes(data.downvote_count || 0);
      setThreadVote(data.user_vote || 0);
      setIsBookmarked(!!data.is_bookmarked);
      setIsSubscribed(!!data.is_subscribed);
    } catch (err) {
      console.error('Failed to load discussion thread:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [resolvedId]);

  useEffect(() => { fetchThread(); }, [fetchThread]);

  // ── Fetch similar threads ────────────────────────────────────────────────
  useEffect(() => {
    if (!resolvedId) return;
    api.getDiscussions({ limit: 5, sort: 'popular' })
      .then(data => {
        const results = data?.results || data || [];
        setSimilarThreads(results.filter(t => t.id !== resolvedId).slice(0, 3));
      })
      .catch(() => {});
  }, [resolvedId]);

  // ── WebSocket for real-time updates ──────────────────────────────────────
  useEffect(() => {
    if (!resolvedId) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/discussion/${resolvedId}/`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'vote_update') {
            const d = msg.data;
            if (d.thread_id) {
              setThreadUpvotes(d.upvote_count ?? 0);
              setThreadDownvotes(d.downvote_count ?? 0);
            } else if (d.reply_id) {
              setReplies(prev => updateReplyVotesRecursive(prev, d.reply_id, d.upvote_count, d.downvote_count));
            }
          }

          if (msg.type === 'reply_created') {
            const newReply = msg.data;
            if (!newReply.parent_reply) {
              setReplies(prev => [...prev, { ...newReply, child_replies: newReply.child_replies || [] }]);
            }
          }
        } catch {}
      };

      ws.onerror = () => {};
      ws.onclose = () => {};

      return () => {
        ws.close();
        wsRef.current = null;
      };
    } catch {
      // WebSocket not available, silent fail
    }
  }, [resolvedId]);

  // ── Recursive vote updater helper ────────────────────────────────────────
  function updateReplyVotesRecursive(replies, replyId, upvotes, downvotes) {
    return replies.map(r => {
      if (r.id === parseInt(replyId)) {
        return { ...r, upvote_count: upvotes, downvote_count: downvotes };
      }
      if (r.child_replies && r.child_replies.length > 0) {
        return { ...r, child_replies: updateReplyVotesRecursive(r.child_replies, replyId, upvotes, downvotes) };
      }
      return r;
    });
  }

  // ── ACTIONS ──────────────────────────────────────────────────────────────

  // Thread Vote
  const handleVoteThread = async (newVote) => {
    if (!isAuthenticated) return;
    const voteValue = threadVote === newVote ? 0 : newVote;
    // Optimistic update
    setThreadVote(voteValue);
    try {
      await api.voteDiscussion({ vote_value: voteValue, thread_id: resolvedId });
      // Refetch to get accurate server counts
      const data = await api.getDiscussionThread(resolvedId);
      if (data) {
        setThreadUpvotes(data.upvote_count || 0);
        setThreadDownvotes(data.downvote_count || 0);
        setThreadVote(data.user_vote || 0);
      }
    } catch (err) {
      console.error('Vote failed:', err.message);
      setThreadVote(threadVote); // rollback
    }
  };

  // Reply Vote
  const handleVoteReply = async (replyId, voteValue) => {
    if (!isAuthenticated) return;
    try {
      await api.voteDiscussion({ vote_value: voteValue, reply_id: replyId });
      // Refetch thread to get accurate counts
      const data = await api.getDiscussionThread(resolvedId);
      if (data) {
        setReplies(data.replies || []);
      }
    } catch (err) {
      console.error('Reply vote failed:', err.message);
    }
  };

  // Bookmark
  const handleBookmark = async () => {
    if (!isAuthenticated || !resolvedId) return;
    try {
      const res = await api.toggleBookmark(resolvedId);
      setIsBookmarked(res?.bookmarked ?? !isBookmarked);
    } catch (err) {
      console.error('Bookmark toggle failed:', err.message);
    }
  };

  // Subscribe
  const handleSubscribe = async () => {
    if (!isAuthenticated || !resolvedId) return;
    try {
      const res = await api.toggleSubscription(resolvedId);
      setIsSubscribed(res?.subscribed ?? !isSubscribed);
    } catch (err) {
      console.error('Subscription toggle failed:', err.message);
    }
  };

  // Post Top-Level Reply
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;
    setSubmitting(true);
    try {
      await api.createDiscussionReply(resolvedId, { content: newComment });
      setNewComment('');
      // Refetch to show the new reply (WebSocket may also push it)
      const data = await api.getDiscussionThread(resolvedId);
      if (data) setReplies(data.replies || []);
    } catch (err) {
      alert(`Failed to post reply: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Post Nested Reply
  const handleAddNestedReply = async (parentReplyId) => {
    if (!nestedContent.trim() || submitting) return;
    setSubmitting(true);
    try {
      await api.createDiscussionReply(resolvedId, { content: nestedContent, parent_reply_id: parentReplyId });
      setNestedContent('');
      setReplyingToId(null);
      const data = await api.getDiscussionThread(resolvedId);
      if (data) setReplies(data.replies || []);
    } catch (err) {
      alert(`Failed to post reply: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Accept Answer
  const handleAcceptReply = async (replyId) => {
    if (!isAuthenticated || !resolvedId) return;
    try {
      await api.updateDiscussionThread(resolvedId, { accepted_reply_id: replyId });
      fetchThread();
    } catch (err) {
      alert(`Failed to accept answer: ${err.message}`);
    }
  };

  // Delete Reply
  const handleDeleteReply = async (replyId) => {
    if (!confirm('Delete this reply permanently?')) return;
    try {
      await api.deleteDiscussionReply(replyId);
      const data = await api.getDiscussionThread(resolvedId);
      if (data) {
        setThread(data);
        setReplies(data.replies || []);
      }
    } catch (err) {
      alert(`Failed to delete reply: ${err.message}`);
    }
  };

  // Delete Thread
  const handleDeleteThread = async () => {
    if (!confirm('Delete this discussion permanently? This cannot be undone.')) return;
    try {
      await api.deleteDiscussionThread(resolvedId);
      window.history.pushState(null, '', '/discussions');
    } catch (err) {
      alert(`Failed to delete thread: ${err.message}`);
    }
  };

  // Edit Thread
  const handleEditThread = async (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editContent.trim()) return;
    try {
      await api.updateDiscussionThread(resolvedId, {
        title: editTitle,
        content: editContent,
        edit_reason: editReason
      });
      setShowEditModal(false);
      fetchThread();
    } catch (err) {
      alert(`Failed to update thread: ${err.message}`);
    }
  };

  const canEditThread = thread && user && (thread.author_id === user.id || user.admin_type === 'Super Admin' || user.admin_type === 'Admin');

  // ── RENDER ───────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="h-full w-full bg-[#030303] flex items-center justify-center">
        <Loader title="Loading Thread Details" subtitle="Fetching post and reply hierarchies..." />
      </div>
    );
  }

  if (error || !thread) {
    return (
      <div className="h-full w-full bg-[#030303] text-[#F4F4F5] flex flex-col items-center justify-center gap-4">
        <AlertCircle size={40} className="text-rose-500" />
        <p className="text-sm text-[#A1A1AA]">{error || 'Discussion thread not found.'}</p>
        <button
          onClick={() => window.history.pushState(null, '', '/discussions')}
          className="px-4 py-2 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-bold text-white rounded-xl cursor-pointer"
        >
          Back to Discussions
        </button>
      </div>
    );
  }

  const netVotes = threadUpvotes - threadDownvotes;

  return (
    <div className="h-full w-full bg-[#030303] text-[#F4F4F5] p-6 md:p-8 flex flex-col items-center overflow-y-auto select-none relative pb-20 text-left">
      <div className="absolute top-0 left-1/4 w-[500px] h-[300px] bg-gradient-to-r from-[#6366F1]/5 via-[#06B6D4]/5 to-transparent blur-[120px] pointer-events-none rounded-full" />

      <div className="w-full max-w-6xl space-y-6 z-10 font-sans">
        
        {/* ── BREADCRUMB ────────────────────────────────────────────────── */}
        <button 
          onClick={() => window.history.pushState(null, '', '/discussions')}
          className="flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition-all bg-transparent border-none outline-none cursor-pointer"
        >
          <ArrowLeft size={13} />
          Back to Discussions
        </button>

        {/* ── MAIN GRID ─────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* ── THREAD CARD ─────────────────────────────────────────── */}
            <div className="p-6 md:p-8 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#6366F1]/2 via-transparent to-transparent opacity-50 pointer-events-none" />
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 flex-wrap">
                  {thread.is_pinned && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[9px] font-bold uppercase tracking-wider border border-amber-500/20">
                      <Pin size={9} /> Pinned
                    </span>
                  )}
                  {thread.is_locked && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 text-[9px] font-bold uppercase tracking-wider border border-rose-500/20">
                      <Lock size={9} /> Locked
                    </span>
                  )}
                  <span className="inline-flex px-2.5 py-0.5 rounded border border-[#6366F1]/20 text-[#8B5CF6] text-[9px] font-bold uppercase tracking-wider bg-[#6366F1]/5 font-mono">
                    {thread.discussion_type}
                  </span>
                  {thread.display_id && (
                    <span className="text-[9px] text-[#52525B] font-mono">#{thread.display_id}</span>
                  )}
                </div>

                <h1 className="text-xl md:text-2xl font-black text-white leading-snug tracking-tight">
                  {thread.title}
                </h1>
              </div>

              {/* Content */}
              <div className="text-xs text-[#E4E4E7] leading-relaxed space-y-4 font-sans whitespace-pre-line bg-[#070708] p-5 rounded-xl border border-[#1F1F23]">
                {thread.content}
              </div>

              {/* Linked Problem */}
              {thread.problem_id && (
                <div className="p-4 rounded-xl border border-[#1F1F23]/80 bg-[#070708] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <FileText size={15} className="text-indigo-400" />
                    <div>
                      <span className="text-[10px] text-[#A1A1AA] block font-mono">Linked Problem</span>
                      <span className="text-xs font-bold text-white">{thread.problem_title || `Problem #${thread.problem_id}`}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => window.history.pushState(null, '', `/problem/${thread.problem_id}`)}
                    className="px-4 py-2 bg-[#1F1F23] hover:bg-[#2C2C32] border border-[#3A3A40] text-xs font-bold text-white rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    Go Solve
                  </button>
                </div>
              )}

              {/* Tags */}
              {thread.tags && thread.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {thread.tags.map(t => (
                    <span key={t?.id || t?.name} className="text-[9px] font-bold font-mono text-[#06B6D4] bg-[#06B6D4]/5 border border-[#06B6D4]/10 px-2 py-0.5 rounded">
                      #{t?.name || t}
                    </span>
                  ))}
                </div>
              )}

              {/* Author + Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-[#1F1F23]/60 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-[#1F1F23] border border-[#3A3A40] flex items-center justify-center text-[10px] font-bold text-indigo-400">
                    {thread.author_name?.substring(0, 2).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <span className="font-bold text-[#E4E4E7] block">{thread.author_name}</span>
                    <span className="text-[#A1A1AA] text-[10px] font-mono">{timeAgo(thread.created_at)} • {thread.view_count || 0} views</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Vote Block */}
                  <div className="flex items-center bg-[#070708] border border-[#1F1F23] rounded-lg p-0.5 font-mono text-xs">
                    <button 
                      onClick={() => handleVoteThread(1)}
                      className={`p-1.5 rounded transition-all cursor-pointer ${threadVote === 1 ? 'text-emerald-500 bg-emerald-500/10' : 'text-[#52525B] hover:text-white'}`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <span className={`px-2 font-bold ${threadVote === 1 ? 'text-emerald-500' : threadVote === -1 ? 'text-rose-500' : 'text-white'}`}>
                      {netVotes}
                    </span>
                    <button 
                      onClick={() => handleVoteThread(-1)}
                      className={`p-1.5 rounded transition-all cursor-pointer ${threadVote === -1 ? 'text-rose-500 bg-rose-500/10' : 'text-[#52525B] hover:text-white'}`}
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>

                  {/* Bookmark */}
                  <button 
                    onClick={handleBookmark}
                    className={`p-2 rounded-lg border transition-all cursor-pointer ${
                      isBookmarked ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' : 'border-[#1F1F23] text-[#52525B] hover:text-white'
                    }`}
                    title={isBookmarked ? 'Bookmarked' : 'Add Bookmark'}
                  >
                    <Bookmark size={13} className={isBookmarked ? 'fill-indigo-400' : ''} />
                  </button>

                  {/* Subscribe */}
                  <button 
                    onClick={handleSubscribe}
                    className={`p-2 rounded-lg border transition-all cursor-pointer ${
                      isSubscribed ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' : 'border-[#1F1F23] text-[#52525B] hover:text-white'
                    }`}
                    title={isSubscribed ? 'Notifications Active' : 'Subscribe'}
                  >
                    <Bell size={13} className={isSubscribed ? 'fill-indigo-400' : ''} />
                  </button>

                  {/* Edit / Delete for author/admin */}
                  {canEditThread && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditTitle(thread.title);
                          setEditContent(thread.content);
                          setEditReason('');
                          setShowEditModal(true);
                        }}
                        className="p-2 rounded-lg border border-[#1F1F23] text-[#52525B] hover:text-white hover:border-[#3A3A40] transition-all cursor-pointer"
                        title="Edit Thread"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        onClick={handleDeleteThread}
                        className="p-2 rounded-lg border border-[#1F1F23] text-[#52525B] hover:text-rose-400 hover:border-rose-500/30 transition-all cursor-pointer"
                        title="Delete Thread"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── REPLIES LIST ────────────────────────────────────────── */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-2 border-b border-[#1F1F23]">
                Replies ({thread.reply_count || replies.length})
              </h3>

              {replies.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare size={24} className="text-[#52525B] mx-auto mb-2" />
                  <p className="text-xs text-[#A1A1AA]">No replies yet. Be the first to respond!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {replies.map((reply) => (
                    <div key={reply.id} className="space-y-4">
                      <ReplyCard
                        reply={reply}
                        threadAuthorId={thread.author_id}
                        acceptedReplyId={thread.accepted_reply_id}
                        isAuthenticated={isAuthenticated}
                        user={user}
                        onVote={handleVoteReply}
                        onReply={(id) => { setReplyingToId(replyingToId === id ? null : id); setNestedContent(''); }}
                        onAccept={handleAcceptReply}
                        onDelete={handleDeleteReply}
                      />

                      {/* Inline nested reply form */}
                      {replyingToId === reply.id && (
                        <div className="pl-6 flex gap-3 items-start animate-fadeIn">
                          <CornerDownRight size={14} className="text-[#52525B] mt-3 shrink-0" />
                          <div className="flex-1 flex gap-2">
                            <input 
                              type="text" 
                              placeholder={`Reply to ${reply.author_name}...`}
                              value={nestedContent}
                              onChange={(e) => setNestedContent(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') handleAddNestedReply(reply.id); }}
                              className="flex-1 bg-[#070708] border border-[#1F1F23] rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-[#6366F1] transition-all"
                            />
                            <button 
                              onClick={() => handleAddNestedReply(reply.id)}
                              disabled={submitting}
                              className="px-4 py-2 bg-[#6366F1] hover:bg-[#5254D8] text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                            >
                              Post
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── POST REPLY FORM ─────────────────────────────────────── */}
            {isAuthenticated && !thread.is_locked ? (
              <form 
                onSubmit={handleAddComment}
                className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4"
              >
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Post a Reply</h3>
                
                <textarea 
                  rows={4}
                  placeholder="Share your feedback, ask queries, or propose modifications... (Supports Markdown)"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                  className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl p-4 text-xs text-white outline-none focus:border-[#6366F1] transition-all resize-none font-mono"
                />

                <div className="flex justify-end">
                  <Button 
                    type="submit"
                    variant="primary"
                    size="md"
                    icon={Send}
                    disabled={submitting}
                  >
                    {submitting ? 'Posting...' : 'Post Reply'}
                  </Button>
                </div>
              </form>
            ) : thread.is_locked ? (
              <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-center text-xs text-amber-400 font-semibold">
                <Lock size={14} className="inline mr-1" /> This discussion is locked and no longer accepting replies.
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] text-center text-xs text-[#A1A1AA]">
                Please <button onClick={() => window.history.pushState(null, '', '/login')} className="text-[#6366F1] font-bold underline cursor-pointer bg-transparent border-none">log in</button> to post a reply.
              </div>
            )}
          </div>

          {/* ── SIDEBAR ─────────────────────────────────────────────────── */}
          <div className="space-y-6">
            {/* Author Profile Card */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-mono">Author Profile</span>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/20 flex items-center justify-center text-base font-black shrink-0">
                  {thread.author_name?.substring(0, 2).toUpperCase() || 'U'}
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-sm font-extrabold text-white truncate">{thread.author_name}</h4>
                  <div className="flex items-center gap-1 text-xs text-[#A1A1AA]">
                    <Star size={12} className="text-amber-500 fill-amber-500 shrink-0" />
                    <span className="font-bold text-white font-mono">{thread.author_reputation?.total_points || 0}</span> rep points
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs pt-4 border-t border-[#1F1F23]/60 font-mono">
                <div>
                  <span className="text-[#A1A1AA] block text-[9px]">THREADS</span>
                  <span className="text-white font-bold">{thread.author_reputation?.discussions_created || 0} posts</span>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block text-[9px]">SOLUTIONS</span>
                  <span className="text-emerald-500 font-bold">{thread.author_reputation?.helpful_answers || 0} checks</span>
                </div>
              </div>
            </div>

            {/* Similar Threads */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0F0F11] space-y-4">
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block font-mono">Similar Threads</span>
              
              <div className="space-y-3 text-xs leading-snug">
                {similarThreads.length === 0 ? (
                  <p className="text-[#52525B] text-[10px]">No similar threads found.</p>
                ) : (
                  similarThreads.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => {
                        window.history.pushState(null, '', `/discussion/${item.id}`);
                      }}
                      className="p-3 bg-[#070708] hover:bg-[#0B0B0C] border border-[#1F1F23] hover:border-[#3A3A40] rounded-xl cursor-pointer transition-all space-y-2 group"
                    >
                      <span className="text-[#E4E4E7] group-hover:text-[#6366F1] font-semibold transition-colors block">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-mono text-[#A1A1AA] block">
                        {item.reply_count} replies
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Markdown Cheatsheet */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0B0B0C] space-y-3 text-xs text-[#A1A1AA]">
              <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <AlertCircle size={13} className="text-indigo-400" />
                Markdown CheatSheet
              </span>
              <ul className="list-disc pl-4 space-y-1.5 font-mono text-[10px]">
                <li>**bold** or *italic*</li>
                <li># heading or ## subheading</li>
                <li>`inline code`</li>
                <li>```code block```</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ── EDIT THREAD MODAL ──────────────────────────────────────────── */}
      {showEditModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center animate-fadeIn p-4">
          <div onClick={() => setShowEditModal(false)} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
          <form
            onSubmit={handleEditThread}
            className="w-full max-w-xl bg-[#0F0F11] border border-[#1F1F23] rounded-2xl p-6 z-10 space-y-4 relative shadow-2xl"
          >
            <div className="flex justify-between items-center pb-2 border-b border-[#1F1F23]">
              <h3 className="text-base font-extrabold text-white">Edit Discussion</h3>
              <button type="button" onClick={() => setShowEditModal(false)} className="p-1 rounded bg-transparent border border-[#1F1F23] hover:border-[#3A3A40] text-[#A1A1AA] hover:text-white cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#A1A1AA] uppercase">Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
                className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#6366F1] transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#A1A1AA] uppercase">Content</label>
              <textarea
                rows={8}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                required
                className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl p-4 text-xs text-white outline-none focus:border-[#6366F1] transition-all resize-none font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#A1A1AA] uppercase">Edit Reason (Optional)</label>
              <input
                type="text"
                placeholder="Why are you editing?"
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                className="w-full bg-[#070708] border border-[#1F1F23] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#6366F1] transition-all"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="flex-1 py-3 bg-[#1F1F23] hover:bg-[#2D2D33] border border-[#3A3A40] text-xs font-semibold text-white rounded-xl cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-[#6366F1] hover:bg-[#5254D8] text-white font-bold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-[#6366F1]/10"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
