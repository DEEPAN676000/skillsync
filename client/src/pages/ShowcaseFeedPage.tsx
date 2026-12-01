import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  Share2,
  Volume2,
  VolumeX,
  Play,
  Pause,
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
      className="snap-start relative w-full max-w-[420px] h-[76vh] min-h-[520px] max-h-[760px] mx-auto bg-ink border-2 border-ink rounded-2xl overflow-hidden shadow-brutal-xl flex items-center justify-center shrink-0"
    >
      {videoError ? (
        <div className="relative w-full h-full flex items-center justify-center">
          <img
            src={reel.thumbnailUrl}
            alt={reel.title}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-ink/50 flex flex-col items-center justify-center p-6 text-center text-softwhite space-y-3">
            <Film className="w-10 h-10 text-mustard" />
            <p className="font-sans text-sm font-bold">Video failed to load</p>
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
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-softwhite/90 border-2 border-ink flex items-center justify-center text-ink shadow-brutal"
        >
          <Play className="w-7 h-7 ml-0.5 fill-ink" />
        </button>
      )}

      {/* Top Controls: Mute/Unmute & Duration */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
        <span className="px-2.5 py-1 bg-ink/80 text-softwhite rounded-full font-mono text-[11px] font-bold">
          {reel.durationSeconds}s • {reel.views} views
        </span>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="pointer-events-auto p-2.5 min-w-[44px] min-h-[44px] rounded-full bg-ink/80 text-softwhite hover:bg-ink border border-softwhite/30 flex items-center justify-center"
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
          className="flex flex-col items-center gap-1 text-softwhite disabled:opacity-50"
        >
          <span
            className={`w-11 h-11 rounded-full border-2 border-ink flex items-center justify-center shadow-brutal-sm transition ${
              isLiked ? 'bg-terracotta text-softwhite' : 'bg-softwhite text-ink hover:bg-mustard'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-softwhite' : ''}`} />
          </span>
          <span className="font-mono text-xs font-bold drop-shadow">{reel.likesCount}</span>
        </button>

        <button
          type="button"
          disabled={isOwnReel}
          onClick={() => onFollow(reel.teacherId)}
          aria-label={isFollowing ? 'Unfollow teacher' : 'Follow teacher'}
          title={isOwnReel ? 'Cannot follow yourself' : isFollowing ? 'Following' : 'Follow'}
          className="flex flex-col items-center gap-1 text-softwhite disabled:opacity-50"
        >
          <span
            className={`w-11 h-11 rounded-full border-2 border-ink flex items-center justify-center shadow-brutal-sm transition ${
              isFollowing ? 'bg-[#2F5D46] text-softwhite' : 'bg-softwhite text-ink hover:bg-sage'
            }`}
          >
            {isFollowing ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
          </span>
          <span className="font-mono text-[10px] font-bold drop-shadow">
            {isFollowing ? 'Following' : 'Follow'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onShare(reel)}
          aria-label="Share reel"
          className="flex flex-col items-center gap-1 text-softwhite"
        >
          <span className="w-11 h-11 rounded-full bg-softwhite text-ink hover:bg-mustard border-2 border-ink flex items-center justify-center shadow-brutal-sm transition">
            <Share2 className="w-5 h-5" />
          </span>
          <span className="font-mono text-[10px] font-bold drop-shadow">Share</span>
        </button>
      </div>

      {/* Bottom Info & Action Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink via-ink/85 to-transparent p-4 pt-12 text-softwhite z-10 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <img
            src={reel.teacherAvatar}
            alt={reel.teacherName}
            className="w-9 h-9 rounded-full border-2 border-softwhite object-cover"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-sans text-sm font-bold truncate">{reel.teacherName}</span>
              {reel.teacherVerified && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#DCFCE7] text-[#166534] rounded-full text-[9px] font-mono font-bold">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="pr-14 space-y-1">
          <h2 className="font-sans font-bold text-sm text-softwhite line-clamp-1">{reel.title}</h2>
          <p className="font-sans text-xs text-softwhite/80 line-clamp-2">{reel.description}</p>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {reel.skillTags.map((tag) => (
              <span key={tag} className="px-2 py-0.5 bg-mustard text-ink rounded font-mono text-[10px] font-bold">
                {tag}
              </span>
            ))}
            {reel.hashtags.map((h) => (
              <span key={h} className="font-mono text-[11px] text-sage-light">
                {h}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            to={`/teachers/${reel.teacherId}`}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] bg-softwhite text-ink hover:bg-mustard border-2 border-ink rounded-xl font-mono text-[11px] font-bold uppercase transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            VIEW PROFILE
          </Link>
          <button
            type="button"
            onClick={() => onBookDemo(reel.teacherId)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] bg-[#2F5D46] text-softwhite hover:bg-[#244A37] border-2 border-ink rounded-xl font-mono text-[11px] font-bold uppercase transition"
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
    <div className="min-h-screen bg-cream py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-mustard border-2 border-ink rounded-full font-mono text-xs font-bold uppercase shadow-brutal-sm mb-2">
              Short Skill Videos
            </span>
            <h1 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
              TEACHER REELS
            </h1>
            <p className="font-sans text-sm text-ink-muted">
              Watch quick 60-second lessons, follow teachers, and book a free demo.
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
        <div className="bg-softwhite border-2 border-ink rounded-2xl p-3 shadow-brutal-sm flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedSkill('ALL')}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl font-mono text-xs font-bold uppercase shrink-0 border-2 transition ${
              selectedSkill === 'ALL'
                ? 'bg-burgundy text-softwhite border-ink'
                : 'bg-cream text-ink border-ink/30 hover:border-ink'
            }`}
          >
            All Skills
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedSkill(tag)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl font-mono text-xs font-bold uppercase shrink-0 border-2 transition ${
                selectedSkill === tag
                  ? 'bg-terracotta text-softwhite border-ink'
                  : 'bg-cream text-ink border-ink/30 hover:border-ink'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Feed Container */}
        {loading ? (
          <div className="min-h-[420px] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-ink border-t-mustard rounded-full animate-spin" />
          </div>
        ) : reels.length === 0 ? (
          <EmptyState
            icon={<Film className="w-6 h-6 text-burgundy" />}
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
                className="p-3 bg-softwhite hover:bg-mustard border-2 border-ink rounded-xl shadow-brutal-sm"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next reel"
                onClick={() => scrollStep(1)}
                className="p-3 bg-softwhite hover:bg-mustard border-2 border-ink rounded-xl shadow-brutal-sm"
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
        <div className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center p-4" onClick={() => setShareReel(null)}>
          <div
            className="bg-softwhite border-2 border-ink rounded-2xl p-5 max-w-sm w-full shadow-brutal-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base text-ink">Share Reel</h3>
              <button type="button" onClick={() => setShareReel(null)} aria-label="Close share dialog">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-sans text-xs text-ink-muted">{shareReel.title}</p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={`https://skillsync.demo/reels/${shareReel.id}`}
                className="flex-1 px-3 py-2 bg-cream border border-ink rounded-lg font-mono text-xs"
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
