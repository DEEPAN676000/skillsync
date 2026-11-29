import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api.js';
import { TeacherProfile, Course, VideoShowcase, Review } from '../types/index.js';
import { StarRating } from '../components/common/StarRating.js';
import { CourseCard } from '../components/course/CourseCard.js';
import { VideoModal } from '../components/video/VideoModal.js';
import { CheckoutModal } from '../components/payment/CheckoutModal.js';
import {
  ShieldCheck,
  Calendar,
  Clock,
  Award,
  Globe,
  Play,
  Video as VideoIcon,
  BookOpen,
  MessageSquare,
  Sparkles,
  Palette,
  ArrowLeft,
  Flame,
} from 'lucide-react';

export const TeacherProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [videos, setVideos] = useState<VideoShowcase[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeVideo, setActiveVideo] = useState<VideoShowcase | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await API.get(`/teachers/${id}`);
      if (res.data.success) {
        setProfile(res.data.profile);
        setCourses(res.data.courses || []);
        setVideos(res.data.videos || []);
        setReviews(res.data.reviews || []);
      }
    } catch (err) {
      console.error('Failed to load teacher profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gallery">
        <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
          Curating Artist Monograph...
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 bg-gallery text-center">
        <div className="p-8 bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal max-w-md">
          <h2 className="text-xl font-display font-extrabold text-charcoal">Artist Monograph Not Found</h2>
          <p className="font-mono text-xs text-charcoal/70 mt-2">
            The resident artist you are looking for has not mounted an exhibition in this wing.
          </p>
          <Link
            to="/teachers"
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest text-acid font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Resident Directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gallery text-charcoal py-8 sm:py-12 relative overflow-hidden">
      {/* Decorative graffiti accent stamps */}
      <div className="absolute top-20 right-8 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-6 block">
          MONOGRAPH
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        {/* Back Link */}
        <Link
          to="/teachers"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-charcoal hover:text-forest transition"
        >
          <ArrowLeft className="w-4 h-4" /> ← Back to Resident Artists Directory
        </Link>

        {/* Profile Header Hero Card */}
        <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal p-6 sm:p-10 shadow-brutal-lg relative overflow-hidden">
          {/* Tape strip top decoration */}
          <div className="absolute -top-3 left-10 bg-acid px-3 py-0.5 border border-charcoal font-mono text-[10px] font-bold tracking-widest uppercase shadow-brutal-sm rotate-[-1deg]">
            RESIDENT ARTIST MONOGRAPH • OFFICIAL FOLIO
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b-2 border-charcoal/10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
              <div className="relative">
                <div className="p-1 bg-white border-2 border-charcoal shadow-brutal rounded-2xl rotate-[-2deg]">
                  <img
                    src={profile.user?.avatar}
                    alt={profile.user?.name}
                    className="w-28 h-28 rounded-xl object-cover"
                  />
                </div>
                {profile.verificationStatus === 'verified' && (
                  <div
                    className="absolute -bottom-2 -right-2 bg-acid text-charcoal p-1.5 rounded-full border-2 border-charcoal shadow-brutal-sm"
                    title="Verified Resident Artist"
                  >
                    <ShieldCheck className="w-5 h-5 text-charcoal" />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight text-charcoal">
                    {profile.user?.name}
                  </h1>
                  {profile.subscriptionTier === 'pro' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-forest text-acid font-mono font-bold text-xs border border-charcoal shadow-brutal-sm">
                      PRO ATELIER
                    </span>
                  )}
                  {profile.verificationStatus === 'verified' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-acid text-charcoal font-mono font-bold text-[11px] border border-charcoal shadow-brutal-sm">
                      ✓ VERIFIED MASTER
                    </span>
                  )}
                </div>

                <p className="font-mono text-sm font-bold text-forest flex items-center justify-center sm:justify-start gap-1.5">
                  <Palette className="w-4 h-4 text-tangerine" /> {profile.title}
                </p>

                <div className="flex items-center justify-center sm:justify-start gap-3 pt-1 font-mono text-xs">
                  <StarRating rating={profile.rating || 5.0} reviewsCount={profile.numReviews} size="md" />
                  <span className="text-charcoal/40">•</span>
                  <span className="text-charcoal/80 font-bold">
                    {profile.experienceYears} Years Studio Practice
                  </span>
                </div>
              </div>
            </div>

            {/* 1-on-1 Studio Critique Booking Card */}
            <div className="w-full md:w-auto p-5 rounded-2xl bg-white border-2 border-charcoal shadow-brutal flex sm:flex-col items-center justify-between sm:justify-center text-center gap-3">
              <div>
                <span className="font-mono text-[11px] font-bold text-forest uppercase tracking-wider block">
                  1-on-1 Studio Critique
                </span>
                <span className="text-2xl sm:text-3xl font-display font-extrabold text-charcoal">
                  ₹{profile.hourlyRate}
                </span>
                <span className="font-mono text-xs text-charcoal/60 ml-1">/ hour</span>
              </div>
              <button
                onClick={() => setShowBookingModal(true)}
                className="px-6 py-2.5 rounded-xl bg-forest hover:bg-forest/90 text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                BOOK STUDIO CRITIQUE
              </button>
            </div>
          </div>

          {/* Details Row: Bio, Skills, Languages, Qualifications */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-charcoal/70 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-tangerine"></span>
                Artistic Philosophy & Atelier Pedagogy
              </h3>
              <p className="font-sans text-xs sm:text-sm text-charcoal/80 leading-relaxed whitespace-pre-line bg-white/50 p-4 rounded-xl border border-charcoal/10">
                {profile.bio}
              </p>

              <div className="pt-2">
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-charcoal/70 mb-2.5">
                  Mediums & Technical Disciplines
                </h4>
                <div className="flex flex-wrap gap-2">
                  {profile.skills?.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-lg bg-gallery-mat border border-charcoal/30 font-mono text-xs font-bold text-charcoal shadow-brutal-sm"
                    >
                      #{skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-5 md:border-l-2 md:border-charcoal/10 md:pl-8">
              {profile.qualifications && profile.qualifications.length > 0 && (
                <div className="p-4 rounded-xl bg-white border-2 border-charcoal shadow-brutal-sm">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-forest" /> Exhibitions & Honors
                  </h4>
                  <ul className="space-y-1.5 font-mono text-xs text-charcoal/80">
                    {profile.qualifications.map((q, i) => (
                      <li key={i}>• {q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {profile.languages && profile.languages.length > 0 && (
                <div className="p-4 rounded-xl bg-white border-2 border-charcoal shadow-brutal-sm">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-forest" /> Studio Languages
                  </h4>
                  <p className="font-mono text-xs text-charcoal font-bold">
                    {profile.languages.join(', ')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Video Showcase Reels by Teacher */}
        {videos.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-forest text-acid border-2 border-charcoal shadow-brutal-sm">
                <VideoIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-display font-extrabold text-charcoal tracking-tight">
                  Studio Process Reels & Street Drops
                </h2>
                <p className="font-mono text-xs text-charcoal/60">Raw WIP captures and workshop demos</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {videos.map((vid) => (
                <div
                  key={vid._id}
                  onClick={() => setActiveVideo(vid)}
                  className="group relative aspect-[9/13] rounded-2xl overflow-hidden bg-charcoal border-2 border-charcoal shadow-brutal cursor-pointer hover:shadow-brutal-lg hover:-translate-y-1 transition duration-300"
                >
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-acid text-charcoal border-2 border-charcoal flex items-center justify-center shadow-brutal pl-0.5 group-hover:scale-110 transition">
                      <Play className="w-5 h-5 fill-charcoal" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-gallery-canvas">
                    <p className="font-display font-bold text-xs line-clamp-2 leading-snug">{vid.title}</p>
                    <span className="font-mono text-[10px] text-acid font-bold block mt-1">
                      {vid.views} views • STREET DROP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Courses Offered */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-extrabold text-charcoal tracking-tight">
                Curated Masterclass Exhibitions ({courses.length})
              </h2>
              <p className="font-mono text-xs text-charcoal/60">Structured apprentice curricula currently mounted</p>
            </div>
          </div>

          {courses.length === 0 ? (
            <div className="p-8 bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal text-center font-mono text-xs text-charcoal/60">
              No published exhibitions currently mounted.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((c) => (
                <CourseCard key={c._id} course={c} />
              ))}
            </div>
          )}
        </div>

        {/* Reviews */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-lavender text-charcoal border-2 border-charcoal shadow-brutal-sm">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-extrabold text-charcoal tracking-tight">
                Peer Critiques & Apprentice Reviews ({reviews.length})
              </h2>
              <p className="font-mono text-xs text-charcoal/60">Feedback verified from studio attendees</p>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="p-8 bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal text-center font-mono text-xs text-charcoal/60">
              No peer critiques recorded yet for this resident master.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="p-6 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-3 relative"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.user?.avatar}
                        alt={rev.user?.name}
                        className="w-9 h-9 rounded-lg object-cover border border-charcoal shadow-brutal-sm"
                      />
                      <div>
                        <span className="font-display font-bold text-sm text-charcoal block">{rev.user?.name}</span>
                        <StarRating rating={rev.rating} size="sm" showCount={false} />
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-charcoal/50">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-sans text-xs text-charcoal/80 leading-relaxed italic bg-white p-3.5 rounded-xl border border-charcoal/10">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Video Modal */}
      {activeVideo && (
        <VideoModal
          isOpen={Boolean(activeVideo)}
          onClose={() => setActiveVideo(null)}
          video={activeVideo}
          onToggleLike={() => {}}
          onToggleSave={() => {}}
        />
      )}

      {/* Booking Checkout Modal */}
      {showBookingModal && (
        <CheckoutModal
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
          itemType="booking"
          itemId={profile._id}
          itemTitle={`1-on-1 Studio Critique with ${profile.user?.name}`}
          itemPrice={profile.hourlyRate}
          onSuccess={() => {
            alert('Your 1-on-1 studio critique session has been confirmed! An invitation has been dispatched to your email.');
          }}
        />
      )}
    </div>
  );
};
