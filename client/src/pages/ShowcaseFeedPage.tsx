import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  MessageSquare,
  Share2,
  Volume2,
  VolumeX,
  Play,
  UserPlus,
  UserCheck,
  ShieldCheck,
  Calendar,
  ExternalLink,
  Plus,
  RefreshCw,
  Film,
  ChevronUp,
  ChevronDown,
  Copy,
  Send,
  X,
} from 'lucide-react';
import storageService from '../services/storageService.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { ReelItem, TeacherDirectoryItem } from '../types/index.js';
import { ReelUploadModal } from '../components/video/ReelUploadModal.js';
import { DemoBookingModal } from '../components/course/DemoBookingModal.js';
import { EmptyState } from '../components/common/EmptyState.js';
import { Button } from '../components/common/Button.js';

// Track views once per session per reel
const viewedInSession = new Set<string>();

interface SingleReelCardProps {
  reel: ReelItem;
  isActive: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onLike: (reel: ReelItem) => void;
  onOpenComments: (reel: ReelItem) => void;
  onFollow: (teacherId: string) => void;
  onShare: (reel: ReelItem) => void;
  onBookDemo: (teacherId: string) => void;
  isLiked: boolean;
  isFollowing: boolean;
  isOwnReel: boolean;
}

const SingleReelCard: React.FC<SingleReelCardProps> = ({
  reel,
  isActive,
  muted,
  onToggleMute,
  onLike,
  onOpenComments,
  onFollow,
  onShare,
  onBookDemo,
  isLiked,
  isFollowing,
  isOwnReel,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || videoError) return;

    if (isActive) {
      if (!viewedInSession.has(reel.id)) {
        viewedInSession.add(reel.id);
        storageService.incrementReelView(reel.id);
      }
      vid.play().then(() => setPaused(false)).catch(() => {
        // Browser may require mute to autoplay
        vid.muted = true;
        vid.play().then(() => setPaused(false)).catch(() => setPaused(true));
      });
    } else {
      vid.pause();
      setPaused(true);
    }
  }, [isActive, reel.id, videoError]);

  const handleTapToggle = () => {
    const vid = videoRef.current;
    if (!vid || videoError) return;
    if (vid.paused) {
      vid.play().then(() => setPaused(false)).catch(() => {});
    } else {
      vid.pause();
      setPaused(true);
    }
  };

  return (
    <div
      data-reel-id={reel.id}
      className="snap-start relative w-full max-w-[420px] h-[76vh] min-h-[520px] max-h-[760px] mx-auto bg-[#111111] border border-[#111111] rounded-none overflow-hidden flex items-center justify-center shrink-0"
    >
      {videoError ? (
        <div className="relative w-full h-full flex items-center justify-center">
          <img
            src={reel.thumbnailUrl}
            alt={reel.title}
            className="w-full h-full object-cover opacity-60 grayscale"
          />
          <div className="absolute inset-0 bg-[#111111]/60 flex flex-col items-center justify-center p-6 text-center text-[#FFFFFF] space-y-3">
            <Film className="w-10 h-10 text-[#D7FF38]" />
            <p className="font-mono text-xs uppercase font-bold">Video failed to load</p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setVideoError(false)}
              icon={<RefreshCw className="w-4 h-4" />}
            >
              Retry
            </Button>
          </div>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.thumbnailUrl}
          muted={muted}
          loop
          playsInline
          onClick={handleTapToggle}
          onError={() => setVideoError(true)}
          className="w-full h-full object-cover cursor-pointer"
        />
      )}

      {/* Center Play/Pause indicator on tap */}
      {!videoError && paused && (
        <button
          type="button"
          onClick={handleTapToggle}
          aria-label="Play video"
          className="absolute inset-0 m-auto w-16 h-16 rounded-none bg-[#D7FF38] border border-[#111111] flex items-center justify-center text-[#111111]"
        >
          <Play className="w-7 h-7 ml-0.5 fill-[#111111]" />
        </button>
      )}

      {/* Top Controls: Mute/Unmute & Duration */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
        <span className="px-2.5 py-1 bg-[#111111] text-[#D7FF38] border border-[#FFFFFF]/30 rounded-none font-mono text-[10px] font-bold uppercase tracking-widest">
          {reel.durationSeconds}S • {reel.views} VIEWS
        </span>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="pointer-events-auto p-2.5 min-w-[44px] min-h-[44px] rounded-none bg-[#111111] text-[#FFFFFF] hover:bg-[#8655FF] border border-[#FFFFFF]/40 flex items-center justify-center transition"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Right Side Action Rail */}
      <div className="absolute right-3 bottom-28 flex flex-col items-center gap-3 z-20">
        <button
          type="button"
          disabled={isOwnReel}
          onClick={() => onLike(reel)}
          aria-label={isLiked ? 'Unlike reel' : 'Like reel'}
          title={isOwnReel ? 'Teachers cannot like their own reels' : 'Like'}
          className="flex flex-col items-center gap-1 text-[#FFFFFF] disabled:opacity-50"
        >
          <span
            className={`w-11 h-11 rounded-none border border-[#111111] flex items-center justify-center transition ${
              isLiked ? 'bg-[#8655FF] text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#D7FF38]'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-[#FFFFFF]' : ''}`} />
          </span>
          <span className="font-mono text-xs font-bold">{reel.likesCount}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenComments(reel)}
          aria-label="Comments"
          className="flex flex-col items-center gap-1 text-[#FFFFFF]"
        >
          <span className="w-11 h-11 rounded-none bg-[#FFFFFF] text-[#111111] hover:bg-[#D7FF38] border border-[#111111] flex items-center justify-center transition">
            <MessageSquare className="w-5 h-5" />
          </span>
          <span className="font-mono text-xs font-bold">{reel.comments?.length || 0}</span>
        </button>

        <button
          type="button"
          disabled={isOwnReel}
          onClick={() => onFollow(reel.teacherId)}
          aria-label={isFollowing ? 'Unfollow teacher' : 'Follow teacher'}
          title={isOwnReel ? 'Cannot follow yourself' : isFollowing ? 'Following' : 'Follow'}
          className="flex flex-col items-center gap-1 text-[#FFFFFF] disabled:opacity-50"
        >
          <span
            className={`w-11 h-11 rounded-none border border-[#111111] flex items-center justify-center transition ${
              isFollowing ? 'bg-[#D7FF38] text-[#111111]' : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#D7FF38]'
            }`}
          >
            {isFollowing ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
          </span>
          <span className="font-mono text-[10px] font-bold uppercase">
            {isFollowing ? 'Following' : 'Follow'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onShare(reel)}
          aria-label="Share reel"
          className="flex flex-col items-center gap-1 text-[#FFFFFF]"
        >
          <span className="w-11 h-11 rounded-none bg-[#FFFFFF] text-[#111111] hover:bg-[#D7FF38] border border-[#111111] flex items-center justify-center transition">
            <Share2 className="w-5 h-5" />
          </span>
          <span className="font-mono text-[10px] font-bold uppercase">Share</span>
        </button>
      </div>

      {/* Bottom Info & Action Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#111111]/90 border-t border-[#FFFFFF]/20 p-4 text-[#FFFFFF] z-10 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <img
            src={reel.teacherAvatar}
            alt={reel.teacherName}
            className="w-9 h-9 rounded-none border border-[#D7FF38] object-cover grayscale"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-sans text-sm font-bold truncate">{reel.teacherName}</span>
              {reel.teacherVerified && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#D7FF38] text-[#111111] rounded-none text-[9px] font-mono font-bold uppercase">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="pr-14 space-y-1.5">
          <h2 className="font-anton uppercase tracking-wide text-lg text-[#FFFFFF] line-clamp-1">{reel.title}</h2>
          <p className="font-sans text-xs sm:text-sm text-[#E5E5E5] line-clamp-2">{reel.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {reel.skillTags.map((tag) => (
              <span key={tag} className="px-2 py-0.5 bg-[#D7FF38] text-[#111111] rounded-none font-mono text-[11px] font-bold uppercase">
                {tag}
              </span>
            ))}
            {reel.hashtags.map((h) => (
              <span key={h} className="font-mono text-xs text-[#8655FF]">
                {h}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Link
            to={`/teachers/${reel.teacherId}`}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] bg-[#FFFFFF] text-[#111111] hover:bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            VIEW PROFILE
          </Link>
          <button
            type="button"
            onClick={() => onBookDemo(reel.teacherId)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] bg-[#8655FF] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#111111] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase transition"
          >
            <Calendar className="w-3.5 h-3.5" />
            BOOK A DEMO
          </button>
        </div>
      </div>
    </div>
  );
};

export const ShowcaseFeedPage: React.FC = () => {
  const { user, activeRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [reels, setReels] = useState<ReelItem[]>([]);
  const [selectedSkill, setSelectedSkill] = useState('ALL');
  const [activeReelId, setActiveReelId] = useState<string>('');
  const [muted, setMuted] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [shareReel, setShareReel] = useState<ReelItem | null>(null);
  const [commentReel, setCommentReel] = useState<ReelItem | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [demoTeacher, setDemoTeacher] = useState<TeacherDirectoryItem | null>(null);
  const [loading, setLoading] = useState(true);

  const feedRef = useRef<HTMLDivElement>(null);

  const loadReels = () => {
    const list = storageService.getReels(selectedSkill);
    setReels(list);
    if (list.length > 0 && !list.some((r) => r.id === activeReelId)) {
      setActiveReelId(list[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReels();
    const onUpdate = () => loadReels();
    window.addEventListener('skillsync-storage-update', onUpdate);
    return () => window.removeEventListener('skillsync-storage-update', onUpdate);
  }, [selectedSkill]);

  // IntersectionObserver so ONLY the visible reel plays
  useEffect(() => {
    const container = feedRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const id = entry.target.getAttribute('data-reel-id');
            if (id) setActiveReelId(id);
          }
        });
      },
      { root: container, threshold: 0.65 }
    );

    const cards = container.querySelectorAll('[data-reel-id]');
    cards.forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [reels]);

  // Arrow keys Up/Down navigation on desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const idx = reels.findIndex((r) => r.id === activeReelId);
        if (idx === -1) return;
        const nextIdx = e.key === 'ArrowDown' ? Math.min(reels.length - 1, idx + 1) : Math.max(0, idx - 1);
        const el = feedRef.current?.querySelector(`[data-reel-id="${reels[nextIdx].id}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reels, activeReelId]);

  const scrollStep = (dir: -1 | 1) => {
    const idx = reels.findIndex((r) => r.id === activeReelId);
    if (idx === -1) return;
    const nextIdx = Math.max(0, Math.min(reels.length - 1, idx + dir));
    const el = feedRef.current?.querySelector(`[data-reel-id="${reels[nextIdx].id}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLike = (reel: ReelItem) => {
    if (!user) {
      showToast('Please log in to like reels', 'info');
      navigate('/login');
      return;
    }
    try {
      storageService.toggleLikeReel(reel.id, user.id);
      loadReels();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleFollow = (teacherId: string) => {
    if (!user) {
      showToast('Please log in to follow teachers', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = storageService.toggleFollowTeacher(teacherId, user.id);
      showToast(res.following ? 'Following teacher' : 'Unfollowed teacher', 'success');
      loadReels();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleBookDemo = (teacherId: string) => {
    if (!user) {
      showToast('Please log in to book a demo', 'info');
      navigate('/login');
      return;
    }
    const t = storageService.getTeacherById(teacherId);
    if (t) setDemoTeacher(t);
  };

  const allTags = Array.from(new Set(storageService.getReels().flatMap((r) => r.skillTags)));

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#111111]">
          <div>
            <span className="inline-block px-3 py-1 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-[11px] font-bold uppercase tracking-widest text-[#111111] mb-2">
              /01 SHORT SKILL VIDEOS
            </span>
            <h1 className="font-anton text-4xl sm:text-6xl uppercase text-[#111111] tracking-tight leading-none">
              REELS
            </h1>
            <p className="font-sans text-xs sm:text-sm text-[#888888] mt-1">
              Watch quick lessons, like or comment, follow teachers, and book a free online demo.
            </p>
          </div>

          {user && activeRole === 'teacher' && (
            <Button
              variant="teacher"
              onClick={() => setShowUploadModal(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Upload Reel
            </Button>
          )}
        </div>

        {/* Skill Filter Bar */}
        <div className="bg-[#F7F7F7] border border-[#111111] rounded-none p-3 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedSkill('ALL')}
            className={`px-3.5 py-2 min-h-[40px] rounded-none font-mono text-xs font-bold uppercase shrink-0 border transition ${
              selectedSkill === 'ALL'
                ? 'bg-[#111111] text-[#D7FF38] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
            }`}
          >
            All Skills
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedSkill(tag)}
              className={`px-3.5 py-2 min-h-[40px] rounded-none font-mono text-xs font-bold uppercase shrink-0 border transition ${
                selectedSkill === tag
                  ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Feed Container */}
        {loading ? (
          <div className="min-h-[420px] flex items-center justify-center border border-[#E5E5E5] bg-[#F7F7F7]">
            <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] animate-spin" />
          </div>
        ) : reels.length === 0 ? (
          <EmptyState
            icon={<Film className="w-6 h-6 text-[#8655FF]" />}
            title="No reels for this skill yet."
            description="Try viewing all skills or check back soon for new teacher videos."
            actionLabel="Show All Reels"
            onAction={() => setSelectedSkill('ALL')}
          />
        ) : (
          <div className="relative flex items-center justify-center gap-4">
            <div
              ref={feedRef}
              className="w-full h-[78vh] min-h-[540px] max-h-[780px] overflow-y-auto snap-y snap-mandatory space-y-6 py-2 pr-1"
            >
              {reels.map((reel) => (
                <SingleReelCard
                  key={reel.id}
                  reel={reel}
                  isActive={reel.id === activeReelId}
                  muted={muted}
                  onToggleMute={() => setMuted((m) => !m)}
                  onLike={handleLike}
                  onOpenComments={(r) => setCommentReel(r)}
                  onFollow={handleFollow}
                  onShare={(r) => setShareReel(r)}
                  onBookDemo={handleBookDemo}
                  isLiked={storageService.isReelLikedByUser(reel.id, user?.id)}
                  isFollowing={user ? storageService.isFollowingTeacher(user.id, reel.teacherId) : false}
                  isOwnReel={user?.id === reel.teacherId}
                />
              ))}
            </div>

            {/* Desktop Up/Down Scroll Controls */}
            <div className="hidden md:flex flex-col gap-2 shrink-0">
              <button
                type="button"
                aria-label="Previous reel"
                onClick={() => scrollStep(-1)}
                className="p-3 bg-[#FFFFFF] hover:bg-[#D7FF38] border border-[#111111] rounded-none transition"
              >
                <ChevronUp className="w-5 h-5 text-[#111111]" />
              </button>
              <button
                type="button"
                aria-label="Next reel"
                onClick={() => scrollStep(1)}
                className="p-3 bg-[#FFFFFF] hover:bg-[#8655FF] hover:text-[#FFFFFF] border border-[#111111] rounded-none transition"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <ReelUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onSuccess={loadReels}
        />
      )}

      {/* Share Mini Panel */}
      {shareReel && (
        <div className="fixed inset-0 z-50 bg-[#111111]/75 flex items-center justify-center p-4" onClick={() => setShareReel(null)}>
          <div
            className="bg-[#FFFFFF] border border-[#111111] rounded-none p-5 max-w-sm w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-anton uppercase text-xl text-[#111111]">SHARE REEL</h3>
              <button type="button" onClick={() => setShareReel(null)} aria-label="Close share dialog">
                <X className="w-4 h-4 text-[#111111]" />
              </button>
            </div>
            <p className="font-sans text-xs text-[#888888]">{shareReel.title}</p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={`https://skillsync.demo/reels/${shareReel.id}`}
                className="flex-1 px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs"
              />
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  navigator.clipboard?.writeText(`https://skillsync.demo/reels/${shareReel.id}`).catch(() => {});
                  showToast('Reel link copied!', 'success');
                  setShareReel(null);
                }}
                icon={<Copy className="w-3.5 h-3.5" />}
              >
                Copy link
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Comments Drawer Modal */}
      {commentReel && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/75 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setCommentReel(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#111111] rounded-none p-5 max-w-md w-full space-y-4 max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <div>
                <h3 className="font-anton uppercase text-xl text-[#111111]">
                  COMMENTS ({(reels.find((r) => r.id === commentReel.id)?.comments || []).length})
                </h3>
                <p className="font-mono text-xs text-[#888888] truncate">{commentReel.title}</p>
              </div>
              <button type="button" onClick={() => setCommentReel(null)} aria-label="Close comments">
                <X className="w-5 h-5 text-[#111111]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {(reels.find((r) => r.id === commentReel.id)?.comments || []).length === 0 ? (
                <p className="font-sans text-sm text-[#888888] text-center py-6">
                  No comments yet. Share a question or note below.
                </p>
              ) : (
                (reels.find((r) => r.id === commentReel.id)?.comments || []).map((c) => (
                  <div key={c.id} className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[#111111]">{c.authorName}</span>
                      <span className="px-2 py-0.5 rounded-none bg-[#D7FF38] border border-[#111111] text-[10px] font-bold uppercase text-[#111111]">
                        {c.authorRole}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-[#111111]">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!user) {
                  showToast('Please log in to comment', 'info');
                  navigate('/login');
                  return;
                }
                if (!commentInput.trim()) return;
                storageService.addReelComment(commentReel.id, user.id, commentInput);
                setCommentInput('');
                loadReels();
                showToast('Comment posted', 'success');
              }}
              className="flex gap-2 pt-2 border-t border-[#E5E5E5]"
            >
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={user ? 'Write a comment...' : 'Log in to comment'}
                className="flex-1 px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
              />
              <Button type="submit" variant="primary" size="sm" icon={<Send className="w-4 h-4" />}>
                Post
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Book Demo Modal */}
      {demoTeacher && (
        <DemoBookingModal
          teacher={demoTeacher}
          isOpen={Boolean(demoTeacher)}
          onClose={() => setDemoTeacher(null)}
          onSuccess={() => loadReels()}
        />
      )}
    </div>
  );
};
