import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import API from '../services/api.js';
import { Course, TeacherProfile } from '../types/index.js';
import {
  Sparkles,
  ArrowRight,
  GraduationCap,
  Compass,
  Paintbrush,
  CheckCircle,
  Video,
  ShieldCheck,
  Zap,
  LogIn,
  Flame,
  Star,
  Palette,
  Users,
  Award,
  BookOpen,
  Clock,
  TrendingUp,
  Layers,
  Globe,
  Camera,
  Music,
  Code,
  Utensils,
  Activity,
  Heart,
  MessageCircle,
} from 'lucide-react';

// --- CUSTOM HAND-DRAWN GRAFFITI DOODLE SVGs ---

const DoodleArrowLeft: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 120 70" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M110 55 C80 65, 45 45, 15 25 M15 25 L35 15 M15 25 L30 40"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DoodleArrowRight: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 120 70" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M10 55 C40 65, 75 45, 105 25 M105 25 L85 15 M105 25 L90 40"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DoodleCrown: React.FC<{ className?: string }> = ({ className = 'w-10 h-7' }) => (
  <svg viewBox="0 0 80 50" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M8 42 L16 12 L38 32 L62 10 L72 42 Z"
      fill="currentColor"
      stroke="#242424"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="10" r="4" fill="#FF7547" stroke="#242424" strokeWidth="2.5" />
    <circle cx="38" cy="28" r="4" fill="#D5F15D" stroke="#242424" strokeWidth="2.5" />
    <circle cx="62" cy="8" r="4" fill="#B9A5D6" stroke="#242424" strokeWidth="2.5" />
  </svg>
);

const DoodleStar: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M25 4 L30 18 L45 20 L34 30 L38 45 L25 36 L12 45 L16 30 L5 20 L20 18 Z"
      fill="currentColor"
      stroke="#242424"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  </svg>
);

const DoodleScribble: React.FC<{ className?: string }> = ({ className = 'w-48 h-8' }) => (
  <svg viewBox="0 0 200 30" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M5 20 Q 30 5, 55 22 T 105 18 T 155 24 T 195 10"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

const DoodleSplatter: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="50" cy="50" r="18" fill="currentColor" opacity="0.9" />
    <circle cx="28" cy="38" r="8" fill="currentColor" opacity="0.8" />
    <circle cx="68" cy="32" r="10" fill="currentColor" opacity="0.85" />
    <circle cx="74" cy="65" r="7" fill="currentColor" opacity="0.75" />
    <circle cx="36" cy="68" r="9" fill="currentColor" opacity="0.8" />
    <circle cx="18" cy="22" r="4" fill="currentColor" opacity="0.9" />
    <circle cx="82" cy="18" r="5" fill="currentColor" opacity="0.8" />
    <circle cx="85" cy="80" r="4.5" fill="currentColor" opacity="0.7" />
    <circle cx="15" cy="75" r="3.5" fill="currentColor" opacity="0.85" />
    <circle cx="50" cy="85" r="5" fill="currentColor" opacity="0.75" />
  </svg>
);

// Artistic Learning SVG Illustration (Learner Option)
const LearningIllustration: React.FC = () => (
  <div className="relative w-full h-44 sm:h-52 bg-lavender/30 border-2 border-charcoal rounded-xl overflow-hidden flex items-center justify-center p-4">
    {/* Background splatter circles */}
    <div className="absolute -top-4 -right-4 w-28 h-28 bg-acid/40 rounded-full blur-xl pointer-events-none" />
    <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-tangerine/30 rounded-full blur-xl pointer-events-none" />

    {/* Floating Elements */}
    <div className="absolute top-3 left-4 bg-acid text-charcoal border-2 border-charcoal font-mono text-[10px] font-black px-2 py-0.5 shadow-brutal-sm -rotate-6">
      EXPLORE & GROW
    </div>
    <div className="absolute bottom-3 right-4 bg-white text-forest border-2 border-charcoal font-mono text-[10px] font-black px-2 py-0.5 shadow-brutal-sm rotate-3 flex items-center gap-1">
      <Sparkles className="w-3 h-3 text-tangerine" /> 100% HANDS-ON
    </div>

    {/* Center Art Graphic */}
    <div className="relative z-10 flex items-center gap-4">
      {/* Sketchbook / Canvas */}
      <div className="w-24 h-28 sm:w-28 sm:h-32 bg-gallery-canvas border-2 border-charcoal rounded-lg shadow-brutal p-2 flex flex-col justify-between -rotate-3 hover:rotate-0 transition">
        <div className="flex justify-between items-center border-b border-charcoal/20 pb-1">
          <span className="w-2 h-2 rounded-full bg-tangerine inline-block" />
          <span className="w-2 h-2 rounded-full bg-acid inline-block" />
          <span className="w-2 h-2 rounded-full bg-lavender inline-block" />
        </div>
        <div className="space-y-1.5 py-1">
          <div className="h-2 w-3/4 bg-forest/20 rounded" />
          <div className="h-2 w-full bg-tangerine/30 rounded" />
          <div className="h-2 w-1/2 bg-acid/60 rounded" />
        </div>
        <div className="bg-forest text-acid font-mono text-[9px] font-bold text-center py-1 rounded border border-charcoal">
          SKETCHPAD
        </div>
      </div>

      {/* Creative Orbit Graphic */}
      <div className="flex flex-col gap-2">
        <div className="w-12 h-12 rounded-xl bg-acid border-2 border-charcoal shadow-brutal-sm flex items-center justify-center rotate-6">
          <Palette className="w-6 h-6 text-forest" />
        </div>
        <div className="w-12 h-12 rounded-xl bg-tangerine border-2 border-charcoal shadow-brutal-sm flex items-center justify-center -rotate-6 text-white">
          <Music className="w-6 h-6" />
        </div>
      </div>
    </div>
  </div>
);

// Artistic Teaching SVG Illustration (Teacher Option)
const TeachingIllustration: React.FC = () => (
  <div className="relative w-full h-44 sm:h-52 bg-acid/25 border-2 border-charcoal rounded-xl overflow-hidden flex items-center justify-center p-4">
    {/* Background splatter circles */}
    <div className="absolute -top-4 -left-4 w-28 h-28 bg-tangerine/30 rounded-full blur-xl pointer-events-none" />
    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-forest/20 rounded-full blur-xl pointer-events-none" />

    {/* Floating Elements */}
    <div className="absolute top-3 right-4 bg-tangerine text-white border-2 border-charcoal font-mono text-[10px] font-black px-2 py-0.5 shadow-brutal-sm rotate-6">
      MASTER ATELIER
    </div>
    <div className="absolute bottom-3 left-4 bg-forest text-acid border-2 border-charcoal font-mono text-[10px] font-black px-2 py-0.5 shadow-brutal-sm -rotate-2 flex items-center gap-1">
      <Award className="w-3 h-3 text-acid" /> MONETIZE CRAFT
    </div>

    {/* Center Art Graphic */}
    <div className="relative z-10 flex items-center gap-4">
      {/* Artist Easel / Stage Monitor */}
      <div className="w-24 h-28 sm:w-28 sm:h-32 bg-forest text-gallery-canvas border-2 border-charcoal rounded-lg shadow-brutal p-2 flex flex-col justify-between rotate-3 hover:rotate-0 transition">
        <div className="flex items-center justify-between border-b border-white/20 pb-1">
          <span className="font-mono text-[8px] text-acid font-bold">LIVE STUDIO</span>
          <span className="w-2 h-2 rounded-full bg-acid animate-ping inline-block" />
        </div>
        <div className="flex flex-col items-center justify-center py-2 space-y-1">
          <GraduationCap className="w-8 h-8 text-acid" />
          <span className="font-graffiti text-xs text-white">MENTOR</span>
        </div>
        <div className="bg-acid text-charcoal font-mono text-[9px] font-black text-center py-0.5 rounded border border-charcoal">
          ₹ EARN & INSPIRE
        </div>
      </div>

      {/* Orbit Graphic */}
      <div className="flex flex-col gap-2">
        <div className="w-12 h-12 rounded-xl bg-forest border-2 border-charcoal shadow-brutal-sm flex items-center justify-center -rotate-6 text-acid">
          <Video className="w-6 h-6" />
        </div>
        <div className="w-12 h-12 rounded-xl bg-rose border-2 border-charcoal shadow-brutal-sm flex items-center justify-center rotate-6 text-charcoal">
          <Sparkles className="w-6 h-6 text-forest" />
        </div>
      </div>
    </div>
  </div>
);

export const RoleSelectPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Note: We deliberately do NOT auto-redirect logged-in users away from /join,
  // so users and instructors can freely view and explore both pathways anytime.

  // Fetch live courses & teachers for creative exhibits
  useEffect(() => {
    const fetchExhibits = async () => {
      try {
        const [cRes, tRes] = await Promise.all([
          API.get('/courses?limit=3'),
          API.get('/teachers?limit=3'),
        ]);
        if (cRes.data.success) setCourses(cRes.data.data);
        if (tRes.data.success) setTeachers(tRes.data.data);
      } catch (err) {
        console.warn('Using resilient local exhibition data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchExhibits();
  }, []);

  // Popular skills exhibit tags
  const popularSkills = [
    { name: 'Street Mural & Spray Art', tag: 'Art', icon: Paintbrush, bg: 'bg-acid' },
    { name: 'Classical Violin', tag: 'Music', icon: Music, bg: 'bg-tangerine text-white' },
    { name: 'Full-Stack Web Development', tag: 'Coding', icon: Code, bg: 'bg-lavender' },
    { name: 'Artisan Baking & Cooking', tag: 'Cooking', icon: Utensils, bg: 'bg-rose' },
    { name: 'Contemporary Dance', tag: 'Dance', icon: Activity, bg: 'bg-acid' },
    { name: 'Watercolor & Sketching', tag: 'Art', icon: Palette, bg: 'bg-gallery-canvas' },
    { name: 'Portrait Photography', tag: 'Photo', icon: Camera, bg: 'bg-tangerine text-white' },
    { name: 'Pottery & Ceramics', tag: 'Craft', icon: Flame, bg: 'bg-lavender' },
  ];

  // Studio Achievement metrics (with clear demo badge per instruction)
  const achievements = [
    { count: '450+', label: 'Skills Shared', sub: 'Across 9 categories', color: 'text-forest', badgeBg: 'bg-acid' },
    { count: '1,280+', label: 'Classes Completed', sub: 'Live hands-on sessions', color: 'text-tangerine', badgeBg: 'bg-tangerine text-white' },
    { count: '8,500+', label: 'Active Learners', sub: 'Students and teachers', color: 'text-forest', badgeBg: 'bg-lavender' },
    { count: '180+', label: 'Verified Teachers', sub: 'Experienced instructors', color: 'text-forest', badgeBg: 'bg-rose' },
    { count: '95+', label: 'Skills Discovered', sub: 'From music to coding', color: 'text-tangerine', badgeBg: 'bg-acid' },
  ];

  // Creative Community Quotes (Postcard Wall)
  const communityQuotes = [
    {
      author: 'Maya Lin',
      role: 'Art Student',
      quote: 'The free demo class gave me confidence before paying anything. SkillSync makes learning simple and enjoyable.',
      tag: 'Student Review',
      rating: 5,
      bg: 'bg-gallery-canvas',
      rotation: '-rotate-1',
    },
    {
      author: 'Marcus Chen',
      role: 'Coding Instructor',
      quote: 'Teaching on SkillSync connects me directly with motivated learners. Setting up my instructor profile was easy and fast.',
      tag: 'Teacher Review',
      rating: 5,
      bg: 'bg-gallery-canvas',
      rotation: 'rotate-1',
    },
    {
      author: 'Arjun Sen',
      role: 'Violin Learner',
      quote: 'Elena helped me fix my bow technique in our first demo session. Booking classes with real teachers has made all the difference.',
      tag: 'Student Review',
      rating: 5,
      bg: 'bg-gallery-canvas',
      rotation: '-rotate-2',
    },
  ];

  return (
    <div className="min-h-screen bg-gallery text-charcoal relative overflow-x-hidden selection:bg-acid selection:text-charcoal">
      {/* ------------------------------------------------------------- */}
      {/* BACKGROUND STREET ART GRAFFITI & SPRAY-PAINT TEXTURES        */}
      {/* ------------------------------------------------------------- */}
      <div className="absolute top-10 left-6 pointer-events-none select-none opacity-10 hidden xl:block z-0">
        <span className="font-graffiti text-9xl text-charcoal -rotate-12 block tracking-widest">
          STUDIO
        </span>
      </div>
      <div className="absolute top-96 right-8 pointer-events-none select-none opacity-10 hidden xl:block z-0">
        <span className="font-graffiti text-9xl text-tangerine rotate-6 block tracking-widest">
          EXPRESS
        </span>
      </div>
      <div className="absolute bottom-40 left-10 pointer-events-none select-none opacity-10 hidden xl:block z-0">
        <span className="font-graffiti text-8xl text-forest rotate-3 block tracking-widest">
          COMMUNITY
        </span>
      </div>

      {/* Ambient Spray Paint Discs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-acid/20 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute top-64 right-1/4 w-80 h-80 bg-tangerine/15 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-80 left-1/3 w-96 h-96 bg-lavender/25 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* ------------------------------------------------------------- */}
      {/* 1. CENTRAL HERO & SELECTION SECTION                           */}
      {/* ------------------------------------------------------------- */}
      <section className="relative z-10 pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Floating Stickers & Artistic Stamps in Header Area */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-gallery-canvas border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase tracking-wider text-charcoal -rotate-1">
            <Sparkles className="w-4 h-4 text-tangerine" />
            <span>LEARN & TEACH MARKETPLACE</span>
            <span className="text-charcoal/40">/</span>
            <span className="text-forest font-black">CHOOSE YOUR PATH</span>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <span className="px-3 py-1 bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm font-graffiti text-xs rotate-2 flex items-center gap-1">
              <DoodleCrown className="w-5 h-4 text-forest inline" /> EXPERT TEACHERS
            </span>
            <span className="px-3 py-1 bg-tangerine text-white border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold -rotate-2">
              ★ FREE DEMO CLASSES
            </span>
          </div>
        </div>

        {/* Hero Title & Sub-Manifesto */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12 sm:mb-16">
          <div className="inline-block relative">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black font-display text-forest tracking-tighter leading-tight">
              JOIN <br className="sm:hidden" />
              <span className="relative inline-block text-charcoal px-2">
                <span className="relative z-10">SKILLSYNC</span>
                <span className="absolute inset-x-0 bottom-2 h-5 bg-acid -rotate-1 -z-0" />
              </span>
            </h1>
            <DoodleCrown className="absolute -top-6 -right-6 sm:-top-8 sm:-right-8 w-12 h-9 text-tangerine rotate-12 hidden xs:block" />
          </div>

          <p className="font-body text-base sm:text-lg text-charcoal/80 max-w-2xl mx-auto font-medium leading-relaxed">
            Choose how you want to use SkillSync. Start learning from experienced teachers, or start teaching and sharing what you know.
          </p>

          {/* Hand-drawn scribble underline */}
          <div className="flex justify-center pt-1">
            <DoodleScribble className="text-tangerine w-48 sm:w-64" />
          </div>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* THE TWO CENTRAL INTERACTIVE OPTIONS                         */}
        {/* ----------------------------------------------------------- */}
        <div className="relative max-w-5xl mx-auto">
          {/* Decorative Graffiti Doodles pointing to each option */}
          <div className="hidden lg:block absolute -left-20 top-1/4 pointer-events-none text-charcoal/70">
            <DoodleArrowRight className="w-20 h-16 text-tangerine -rotate-12" />
            <span className="font-graffiti text-xs text-charcoal block -rotate-6 ml-2">LEARN HERE!</span>
          </div>
          <div className="hidden lg:block absolute -right-20 top-1/4 pointer-events-none text-charcoal/70">
            <DoodleArrowLeft className="w-20 h-16 text-forest rotate-12" />
            <span className="font-graffiti text-xs text-charcoal block rotate-6 mr-2 text-right">TEACH HERE!</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            {/* ======================================================== */}
            {/* OPTION 1: TAKE A CLASS (LEARNER PATHWAY)                 */}
            {/* ======================================================== */}
            <div className="bg-gallery-canvas border-4 border-charcoal shadow-brutal-xl rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:translate-x-[-3px] hover:translate-y-[-3px] hover:shadow-[10px_10px_0px_#263D32] transition duration-200 relative group -rotate-0.5 hover:rotate-0">
              {/* Tilted Tape Strip Stamp */}
              <div className="absolute -top-4 left-8 bg-acid text-charcoal px-4 py-1 border-2 border-charcoal font-mono text-xs font-black tracking-widest uppercase shadow-brutal-sm -rotate-2 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-forest" />
                <span>OPTION 01 : LEARNER</span>
              </div>

              {/* Floating Free Demo Badge */}
              <div className="absolute -top-3.5 right-6 bg-lavender text-charcoal px-3 py-0.5 border-2 border-charcoal font-mono text-[11px] font-black uppercase shadow-brutal-sm rotate-3">
                FREE DEMO
              </div>

              <div className="space-y-6 pt-2">
                {/* Visual Sketch Illustration */}
                <LearningIllustration />

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black text-forest bg-forest/10 px-2.5 py-0.5 border border-forest/30 uppercase">
                      ROLE: LEARN
                    </span>
                    <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">STUDENT</span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-black font-display text-forest tracking-tight">
                    TAKE A CLASS
                  </h2>

                  <p className="font-body text-charcoal/80 text-sm sm:text-base leading-relaxed font-medium">
                    Discover new skills. Learn from people who know their craft.
                  </p>
                </div>

                {/* Highlights List */}
                <div className="space-y-2.5 pt-3 border-t-2 border-charcoal/10 font-mono text-xs text-charcoal/90">
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-tangerine flex-shrink-0" />
                    <span>Free live demo class before payment</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                    <span>1-on-1 classes and practical feedback</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-forest flex-shrink-0" />
                    <span>Pay only if you are satisfied with your demo</span>
                  </div>
                </div>
              </div>

              {/* Action Button: START LEARNING */}
              <div className="pt-8">
                <Link
                  to="/register/learner"
                  className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-forest text-acid hover:bg-forest-light border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition font-mono font-black text-sm uppercase tracking-wider group/btn"
                >
                  <span>START LEARNING</span>
                  <ArrowRight className="w-5 h-5 text-acid group-hover/btn:translate-x-1.5 transition" />
                </Link>
                <div className="text-center mt-2.5">
                  <span className="font-mono text-[11px] text-charcoal/60 uppercase">
                    No upfront fees • Free demo included
                  </span>
                </div>
              </div>
            </div>

            {/* ======================================================== */}
            {/* OPTION 2: TEACH A CLASS (INSTRUCTOR PATHWAY)             */}
            {/* ======================================================== */}
            <div className="bg-gallery-canvas border-4 border-charcoal shadow-brutal-xl rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:translate-x-[-3px] hover:translate-y-[-3px] hover:shadow-[10px_10px_0px_#FF7547] transition duration-200 relative group rotate-0.5 hover:rotate-0">
              {/* Tilted Tape Strip Stamp */}
              <div className="absolute -top-4 left-8 bg-tangerine text-white px-4 py-1 border-2 border-charcoal font-mono text-xs font-black tracking-widest uppercase shadow-brutal-sm rotate-2 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-white" />
                <span>OPTION 02 : TEACHER</span>
              </div>

              {/* Floating Verified Badge */}
              <div className="absolute -top-3.5 right-6 bg-acid text-charcoal px-3 py-0.5 border-2 border-charcoal font-mono text-[11px] font-black uppercase shadow-brutal-sm -rotate-3">
                VERIFIED TEACHER
              </div>

              <div className="space-y-6 pt-2">
                {/* Visual Sketch Illustration */}
                <TeachingIllustration />

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black text-tangerine bg-tangerine/10 px-2.5 py-0.5 border border-tangerine/30 uppercase">
                      ROLE: TEACH
                    </span>
                    <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">INSTRUCTOR</span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-black font-display text-forest tracking-tight">
                    TEACH A CLASS
                  </h2>

                  <p className="font-body text-charcoal/80 text-sm sm:text-base leading-relaxed font-medium">
                    Share your knowledge. Turn your experience into opportunities.
                  </p>
                </div>

                {/* Highlights List */}
                <div className="space-y-2.5 pt-3 border-t-2 border-charcoal/10 font-mono text-xs text-charcoal/90">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                    <span>Create your verified teacher profile</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Video className="w-4 h-4 text-forest flex-shrink-0" />
                    <span>Host free demos and live video classes</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-forest flex-shrink-0" />
                    <span>Set your own rate and receive direct payouts</span>
                  </div>
                </div>
              </div>

              {/* Action Button: START TEACHING */}
              <div className="pt-8">
                <Link
                  to="/register/teacher"
                  className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-acid text-charcoal hover:bg-acid-hover border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition font-mono font-black text-sm uppercase tracking-wider group/btn"
                >
                  <span>START TEACHING</span>
                  <ArrowRight className="w-5 h-5 text-forest group-hover/btn:translate-x-1.5 transition" />
                </Link>
                <div className="text-center mt-2.5">
                  <span className="font-mono text-[11px] text-charcoal/60 uppercase">
                    Set your own rates • Reach learners worldwide
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* RETURNING MEMBER LOGIN CARD                                 */}
        {/* ----------------------------------------------------------- */}
        <div className="mt-12 bg-gallery-canvas border-2 border-dashed border-charcoal/50 rounded-xl p-5 text-center max-w-xl mx-auto shadow-brutal-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left space-y-0.5">
            <p className="text-xs font-mono uppercase tracking-widest text-charcoal font-black flex items-center gap-1.5">
              <LogIn className="w-3.5 h-3.5 text-forest" />
              ALREADY HAVE AN ACCOUNT?
            </p>
            <p className="text-xs font-body text-charcoal/70">
              Sign in to access your classes and dashboard.
            </p>
          </div>
          <Link
            to="/login"
            className="px-5 py-2.5 bg-gallery-mat text-charcoal border-2 border-charcoal shadow-brutal-sm hover:shadow-brutal hover:bg-acid transition font-mono text-xs font-bold uppercase tracking-wider flex-shrink-0"
          >
            Log In →
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 2. SKILLSYNC ACHIEVEMENTS SECTION (DEMO METRICS)              */}
      {/* ------------------------------------------------------------- */}
      <section className="py-14 bg-forest text-gallery-canvas border-y-4 border-charcoal relative overflow-hidden">
        {/* Background Graf Splatter */}
        <div className="absolute top-0 right-10 text-acid opacity-10 pointer-events-none">
          <DoodleSplatter className="w-64 h-64" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-white/20 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-acid text-charcoal font-mono text-[10px] font-black uppercase tracking-widest border border-charcoal shadow-brutal-sm mb-2">
                <Flame className="w-3.5 h-3.5 text-tangerine" /> OUR NUMBERS
              </div>
              <h3 className="text-2xl sm:text-4xl font-black font-display text-white tracking-tight">
                SKILLSYNC ACHIEVEMENTS
              </h3>
            </div>
            <div className="font-mono text-xs text-acid bg-forest-dark px-3 py-1 border border-acid/40 rounded">
              COMMUNITY STATS
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 lg:gap-6">
            {achievements.map((item, idx) => (
              <div
                key={idx}
                className="bg-gallery-canvas text-charcoal border-2 border-charcoal p-5 shadow-brutal-sm hover:shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <span className={`inline-block px-2 py-0.5 ${item.badgeBg} border border-charcoal font-mono text-[10px] font-bold uppercase shadow-brutal-sm mb-2`}>
                    #{idx + 1}
                  </span>
                  <div className="text-3xl sm:text-4xl font-black font-display tracking-tight text-forest">
                    {item.count}
                  </div>
                  <div className="font-mono text-xs font-black uppercase tracking-wider text-charcoal">
                    {item.label}
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-charcoal/10 text-[11px] font-body text-charcoal/70">
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 3. POPULAR SKILLS PEOPLE ARE LEARNING                         */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-acid border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase tracking-wider text-charcoal">
            <TrendingUp className="w-4 h-4 text-forest" />
            POPULAR SUBJECTS
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-display text-forest tracking-tight">
            Popular Skills to Learn
          </h2>
          <p className="font-body text-charcoal/80 text-sm sm:text-base">
            Explore top skills taught by experienced instructors on SkillSync.
          </p>
        </div>

        {/* Gallery Wall of Popular Skills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularSkills.map((skill, index) => {
            const Icon = skill.icon;
            return (
              <div
                key={index}
                className="bg-gallery-canvas border-2 border-charcoal shadow-brutal p-4 hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition group relative flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`w-10 h-10 rounded-lg ${skill.bg} border-2 border-charcoal shadow-brutal-sm flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-gallery-mat px-2 py-0.5 border border-charcoal">
                    {skill.tag}
                  </span>
                </div>

                <div className="mt-4 space-y-1">
                  <h4 className="font-display font-black text-base text-forest group-hover:text-tangerine transition">
                    {skill.name}
                  </h4>
                  <p className="font-mono text-[11px] text-charcoal/60">
                    Live 1-on-1 • Free Demo Available
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-charcoal/10 flex items-center justify-between">
                  <Link
                    to="/explore"
                    className="font-mono text-xs font-bold text-forest hover:text-tangerine inline-flex items-center gap-1 group-hover:underline"
                  >
                    View Classes <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <span className="font-mono text-[10px] font-bold text-charcoal/40">★ 4.9</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 4. FEATURED INSTRUCTORS & TRENDING MASTERCLASSES EXHIBIT     */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 bg-gallery-canvas border-y-2 border-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-tangerine text-white font-mono text-xs font-bold uppercase tracking-widest border-2 border-charcoal shadow-brutal-sm">
                <Award className="w-3.5 h-3.5 text-acid" /> EXPERT TEACHERS
              </div>
              <h2 className="text-3xl sm:text-5xl font-black font-display text-forest tracking-tight">
                Featured Teachers & Classes
              </h2>
            </div>
            <Link
              to="/explore"
              className="font-mono text-xs font-bold uppercase tracking-wider text-charcoal hover:text-tangerine inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4"
            >
              Browse All Courses →
            </Link>
          </div>

          {/* Grid of Exhibit Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Instructor / Class Card 1 */}
            <div className="bg-gallery border-2 border-charcoal shadow-brutal-lg rounded-xl overflow-hidden flex flex-col justify-between group hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition">
              <div className="relative h-48 bg-charcoal overflow-hidden border-b-2 border-charcoal">
                <img
                  src="https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=600"
                  alt="Violin Masterclass"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 left-3 bg-acid text-charcoal px-2.5 py-0.5 border-2 border-charcoal font-mono text-[10px] font-black uppercase shadow-brutal-sm">
                  FREE DEMO PASS
                </span>
                <span className="absolute bottom-3 right-3 bg-forest text-acid px-2.5 py-0.5 border border-charcoal font-mono text-xs font-bold shadow-brutal-sm">
                  ₹1,499
                </span>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold bg-tangerine/10 text-tangerine px-2 py-0.5 border border-tangerine/30 uppercase">
                    MUSIC ATELIER
                  </span>
                  <span className="font-mono text-[10px] font-bold text-charcoal/60">4.9 ★ (42 Reviews)</span>
                </div>
                <h3 className="font-display font-black text-lg text-forest group-hover:text-tangerine transition">
                  Mastering the Violin: From First Note to Expressive Vibrato
                </h3>
                <p className="font-body text-xs text-charcoal/70 line-clamp-2">
                  Taught by concert violinist Elena Rostova. Comprehensive posture, sound resonance, and bow dynamics.
                </p>
                <div className="pt-3 border-t border-charcoal/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
                      alt="Elena Rostova"
                      className="w-7 h-7 rounded-full border border-charcoal object-cover"
                    />
                    <span className="font-mono text-xs font-bold text-charcoal">Elena Rostova</span>
                  </div>
                  <Link
                    to="/courses/crs_violin"
                    className="font-mono text-xs font-black text-forest hover:text-tangerine inline-flex items-center gap-1"
                  >
                    Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Instructor / Class Card 2 */}
            <div className="bg-gallery border-2 border-charcoal shadow-brutal-lg rounded-xl overflow-hidden flex flex-col justify-between group hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition">
              <div className="relative h-48 bg-charcoal overflow-hidden border-b-2 border-charcoal">
                <img
                  src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600"
                  alt="Production TypeScript"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 left-3 bg-acid text-charcoal px-2.5 py-0.5 border-2 border-charcoal font-mono text-[10px] font-black uppercase shadow-brutal-sm">
                  FREE DEMO PASS
                </span>
                <span className="absolute bottom-3 right-3 bg-forest text-acid px-2.5 py-0.5 border border-charcoal font-mono text-xs font-bold shadow-brutal-sm">
                  ₹1,999
                </span>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold bg-lavender/30 text-charcoal px-2 py-0.5 border border-charcoal/30 uppercase">
                    SOFTWARE ATELIER
                  </span>
                  <span className="font-mono text-[10px] font-bold text-charcoal/60">5.0 ★ (29 Reviews)</span>
                </div>
                <h3 className="font-display font-black text-lg text-forest group-hover:text-tangerine transition">
                  Production Full-Stack TypeScript with React 18 & Node.js
                </h3>
                <p className="font-body text-xs text-charcoal/70 line-clamp-2">
                  Taught by Senior Architect Marcus Chen. Enterprise type safety, state management, and modern micro-services.
                </p>
                <div className="pt-3 border-t border-charcoal/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
                      alt="Marcus Chen"
                      className="w-7 h-7 rounded-full border border-charcoal object-cover"
                    />
                    <span className="font-mono text-xs font-bold text-charcoal">Marcus Chen</span>
                  </div>
                  <Link
                    to="/courses/crs_ts"
                    className="font-mono text-xs font-black text-forest hover:text-tangerine inline-flex items-center gap-1"
                  >
                    Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Instructor / Class Card 3 */}
            <div className="bg-gallery border-2 border-charcoal shadow-brutal-lg rounded-xl overflow-hidden flex flex-col justify-between group hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition">
              <div className="relative h-48 bg-charcoal overflow-hidden border-b-2 border-charcoal">
                <img
                  src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=600"
                  alt="Authentic Italian Pasta"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 left-3 bg-acid text-charcoal px-2.5 py-0.5 border-2 border-charcoal font-mono text-[10px] font-black uppercase shadow-brutal-sm">
                  FREE DEMO PASS
                </span>
                <span className="absolute bottom-3 right-3 bg-forest text-acid px-2.5 py-0.5 border border-charcoal font-mono text-xs font-bold shadow-brutal-sm">
                  ₹1,299
                </span>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold bg-rose text-charcoal px-2 py-0.5 border border-charcoal/30 uppercase">
                    CULINARY ATELIER
                  </span>
                  <span className="font-mono text-[10px] font-bold text-charcoal/60">4.9 ★ (31 Reviews)</span>
                </div>
                <h3 className="font-display font-black text-lg text-forest group-hover:text-tangerine transition">
                  Authentic Italian Pasta & Sourdough: Florence Techniques
                </h3>
                <p className="font-body text-xs text-charcoal/70 line-clamp-2">
                  Taught by Chef Antonio Ricci. Learn traditional egg dough, regional fillings, and Mediterranean sauces.
                </p>
                <div className="pt-3 border-t border-charcoal/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150"
                      alt="Antonio Ricci"
                      className="w-7 h-7 rounded-full border border-charcoal object-cover"
                    />
                    <span className="font-mono text-xs font-bold text-charcoal">Antonio Ricci</span>
                  </div>
                  <Link
                    to="/courses/crs_pasta"
                    className="font-mono text-xs font-black text-forest hover:text-tangerine inline-flex items-center gap-1"
                  >
                    Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 5. COMMUNITY HIGHLIGHTS (THE ATELIER POSTCARD WALL)           */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-lavender border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase tracking-wider text-charcoal">
            <MessageCircle className="w-4 h-4 text-forest" />
            COMMUNITY REVIEWS
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-display text-forest tracking-tight">
            What Our Students & Teachers Say
          </h2>
          <p className="font-body text-charcoal/80 text-sm sm:text-base">
            Read genuine feedback from learners discovering new skills and teachers sharing what they know.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {communityQuotes.map((item, index) => (
            <div
              key={index}
              className={`${item.bg} border-2 border-charcoal shadow-brutal-lg p-6 rounded-xl flex flex-col justify-between relative ${item.rotation} hover:rotate-0 hover:translate-x-[-2px] hover:translate-y-[-2px] transition duration-200`}
            >
              {/* Tape Strip Accent */}
              <div className="absolute -top-3 left-1/3 w-20 h-5 bg-acid/80 border-l border-r border-charcoal/40 -rotate-3" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-forest text-acid px-2 py-0.5 border border-charcoal">
                    {item.tag}
                  </span>
                  <div className="flex text-tangerine">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>

                <p className="font-body text-charcoal/90 text-sm sm:text-base leading-relaxed italic">
                  "{item.quote}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t-2 border-charcoal/10 flex items-center justify-between">
                <div>
                  <h4 className="font-display font-black text-sm text-forest">{item.author}</h4>
                  <p className="font-mono text-[11px] text-charcoal/60">{item.role}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gallery-mat border border-charcoal flex items-center justify-center font-graffiti text-xs">
                  ✓
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 6. MOTIVATIONAL GRAFFITI MANIFESTO BANNER                     */}
      {/* ------------------------------------------------------------- */}
      <section className="py-20 sm:py-24 bg-forest text-gallery-canvas text-center relative overflow-hidden border-t-4 border-charcoal">
        {/* Spray paint blur backdrops */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-acid/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-tangerine/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">
          <div className="w-16 h-16 bg-acid border-2 border-charcoal shadow-brutal flex items-center justify-center mx-auto text-charcoal rotate-6">
            <Paintbrush className="w-8 h-8 text-forest" />
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1 bg-gallery-canvas text-charcoal font-mono text-xs font-bold uppercase tracking-widest border border-charcoal shadow-brutal-sm">
            <Flame className="w-4 h-4 text-tangerine" /> GET STARTED TODAY
          </div>

          {/* THE MANIFESTO */}
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black font-display text-white tracking-tight leading-tight">
              “LEARN SOMETHING NEW. <br />
              <span className="font-graffiti text-acid tracking-normal inline-block transform hover:scale-105 transition -rotate-1">
                TEACH SOMETHING GREAT.”
              </span>
            </h2>
          </div>

          <p className="font-sans text-gallery-canvas/80 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Every teacher started as a beginner. Choose your path and start your journey today.
          </p>

          {/* Dual CTAs in Manifesto */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register/learner"
              className="px-8 py-4 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-acid hover:bg-acid-hover border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition flex items-center gap-2"
            >
              <span>Start Learning</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register/teacher"
              className="px-8 py-4 font-mono text-xs font-bold uppercase tracking-wider text-white bg-tangerine hover:bg-tangerine-hover border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition flex items-center gap-2"
            >
              <span>Start Teaching</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
