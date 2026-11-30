import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import { VideoShowcase, Category, Course } from '../types/index.js';
import { VideoCard } from '../components/video/VideoCard.js';
import { VideoModal } from '../components/video/VideoModal.js';
import { VideoUploadModal } from '../components/video/VideoUploadModal.js';
import { useAuth } from '../context/AuthContext.js';
import { Video as VideoIcon, Plus, Search, Sparkles, Flag, Flame, Layers } from 'lucide-react';

export const ShowcaseFeedPage: React.FC = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<VideoShowcase[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [activeVideo, setActiveVideo] = useState<VideoShowcase | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [reportingVideoId, setReportingVideoId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedCategory) params.category = selectedCategory;
      if (search) params.search = search;

      const res = await API.get('/videos', { params });
      if (res.data.success) {
        setVideos(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load showcase videos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await API.get('/categories');
        if (res.data.success) setCategories(res.data.data);
      } catch (e) {
        // ignore
      }
    };
    fetchCats();
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [selectedCategory, search]);

  useEffect(() => {
    if (user && user.role === 'teacher') {
      API.get(`/courses?teacherId=${user.id}`).then((res) => {
        if (res.data.success) setTeacherCourses(res.data.data);
      }).catch(() => {});
    }
  }, [user]);

  const handleToggleLike = async (id: string) => {
    if (!user) {
      alert('Please log in to like street reels.');
      return;
    }
    try {
      const res = await API.post(`/videos/${id}/like`);
      if (res.data.success) {
        setVideos((prev) =>
          prev.map((v) =>
            v._id === id
              ? {
                  ...v,
                  isLiked: res.data.liked,
                  likesCount: res.data.likesCount,
                }
              : v
          )
        );
      }
    } catch (e) {
      // ignore
    }
  };

  const handleToggleSave = async (id: string) => {
    if (!user) {
      alert('Please log in to bookmark street reels.');
      return;
    }
    try {
      const res = await API.post(`/videos/${id}/save`);
      if (res.data.success) {
        setVideos((prev) =>
          prev.map((v) => (v._id === id ? { ...v, isSaved: res.data.saved } : v))
        );
      }
    } catch (e) {
      // ignore
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingVideoId || !reportReason) return;
    try {
      await API.post('/reviews/report', {
        targetType: 'video',
        targetId: reportingVideoId,
        reason: reportReason,
      });
      alert('Thank you. The reel has been submitted for moderation review.');
      setReportingVideoId(null);
      setReportReason('');
    } catch {
      alert('Failed to submit report');
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink py-8 sm:py-12 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-mustard text-ink px-3 py-1 rounded-full border-2 border-ink font-mono text-xs font-bold uppercase tracking-wider shadow-brutal-sm mb-3">
              <Sparkles className="w-4 h-4 text-burgundy" /> COMMUNITY GALLERY • REELS
            </div>
            <h1 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
              GRAFFITI WALL
            </h1>
            <p className="font-sans text-xs sm:text-sm text-ink/80 mt-2 max-w-2xl leading-relaxed">
              Discover work-in-progress reels, craft demonstrations, master techniques, and student achievements from the community.
            </p>
          </div>

          {user && user.role === 'teacher' && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono font-bold text-xs text-softwhite bg-terracotta hover:bg-terracotta-hover border-2 border-ink shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition"
            >
              <Plus className="w-4 h-4 stroke-[3]" /> Share Atelier Reel
            </button>
          )}
        </div>

        {/* Category Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-softwhite p-4 rounded-2xl border-2 border-ink shadow-brutal">
          <div className="flex items-center gap-2 overflow-x-auto w-full pb-2 sm:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 rounded-xl font-mono text-xs font-bold shrink-0 transition-all ${
                selectedCategory === ''
                  ? 'bg-burgundy text-softwhite border-2 border-ink shadow-brutal-sm'
                  : 'bg-cream text-ink border-2 border-ink/20 hover:border-ink'
              }`}
            >
              ALL REELS
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                onClick={() => setSelectedCategory(c._id)}
                className={`px-4 py-2 rounded-xl font-mono text-xs font-bold shrink-0 uppercase transition-all ${
                  selectedCategory === c._id
                    ? 'bg-burgundy text-softwhite border-2 border-ink shadow-brutal-sm'
                    : 'bg-cream text-ink border-2 border-ink/20 hover:border-ink'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 text-ink/40 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reels..."
              className="w-full pl-9 pr-3 py-1.5 bg-cream rounded-xl border border-ink/30 font-sans text-xs text-ink placeholder-ink/40 outline-none"
            />
          </div>
        </div>

        {/* Video Grid */}
        {loading ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
            <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
              Streaming Street Drops...
            </p>
          </div>
        ) : videos.length === 0 ? (
          <div className="p-12 text-center bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal space-y-3">
            <VideoIcon className="w-12 h-12 text-charcoal/40 mx-auto" />
            <h3 className="font-display font-bold text-lg text-charcoal">No Showcase Drops Found</h3>
            <p className="font-mono text-xs text-charcoal/60">
              Check back shortly or drop the first studio reel if you're a resident artist!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {videos.map((vid) => (
              <VideoCard
                key={vid._id}
                video={vid}
                onPlay={(v) => setActiveVideo(v)}
                onToggleLike={handleToggleLike}
                onToggleSave={handleToggleSave}
                onReport={(id) => setReportingVideoId(id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <VideoModal
          isOpen={Boolean(activeVideo)}
          onClose={() => setActiveVideo(null)}
          video={activeVideo}
          onToggleLike={handleToggleLike}
          onToggleSave={handleToggleSave}
        />
      )}

      {/* Upload Video Modal */}
      {showUploadModal && (
        <VideoUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          categories={categories}
          courses={teacherCourses}
          onSuccess={fetchVideos}
        />
      )}

      {/* Report Modal */}
      {reportingVideoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-gallery-canvas rounded-2xl border-2 border-charcoal p-6 shadow-brutal-xl space-y-4">
            <div className="flex items-center gap-2 text-rose font-display font-bold text-base">
              <Flag className="w-5 h-5 text-tangerine" /> Report Content Violation
            </div>
            <p className="font-mono text-xs text-charcoal/70">
              Please inform curatorial moderation why this studio drop violates community guidelines:
            </p>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <textarea
                required
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Inappropriate imagery, intellectual property violation, spam..."
                className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
              />
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReportingVideoId(null)}
                  className="px-4 py-2 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-mono text-xs font-bold text-white bg-charcoal hover:bg-forest rounded-xl border-2 border-charcoal shadow-brutal"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
