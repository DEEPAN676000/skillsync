import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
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

// --- CUSTOM HANDMADE & SCRAPBOOK SVGs ---

const DoodleArrowLeft: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 120 70" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M110 55 C80 65, 45 45, 15 25 M15 25 L35 15 M15 25 L30 40"
      stroke="currentColor"
      strokeWidth="3.5"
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
      strokeWidth="3.5"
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
      stroke="#292523"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="10" r="4" fill="#D98778" stroke="#292523" strokeWidth="2" />
    <circle cx="38" cy="28" r="4" fill="#A9B99C" stroke="#292523" strokeWidth="2" />
    <circle cx="62" cy="8" r="4" fill="#E9C66D" stroke="#292523" strokeWidth="2" />
  </svg>
);

const DoodleStar: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M25 4 L30 18 L45 20 L34 30 L38 45 L25 36 L12 45 L16 30 L5 20 L20 18 Z"
      fill="currentColor"
      stroke="#292523"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

const DoodleScribble: React.FC<{ className?: string }> = ({ className = 'w-48 h-8' }) => (
  <svg viewBox="0 0 200 30" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M5 20 Q 30 5, 55 22 T 105 18 T 155 24 T 195 10"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

// Botanical leaf doodle for scrapbook style
const BotanicalLeaf: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M5 35 Q 20 20, 35 5 Q 35 25, 20 30 Z"
      fill="#A9B99C"
      stroke="#292523"
      strokeWidth="2"
    />
    <path d="M5 35 Q 18 22, 35 5" stroke="#292523" strokeWidth="2" />
  </svg>
);

// Unique Scrapbook Illustration: LEARNER (Sage Green & Mustard Motif)
const LearningIllustration: React.FC = () => (
  <div className="relative w-full h-44 sm:h-52 bg-gingham-sage border-2 border-ink rounded-xl overflow-hidden flex items-center justify-center p-4">
    {/* Floating Washi Stamps */}
    <div className="absolute top-3 left-4 bg-sage text-ink border border-ink font-mono text-[10px] font-bold px-2 py-0.5 shadow-brutal-sm -rotate-3 flex items-center gap-1">
      <BotanicalLeaf className="w-3 h-3 text-ink" /> APPRENTICE NOTEBOOK
    </div>
    <div className="absolute bottom-3 right-4 bg-mustard text-ink border border-ink font-mono text-[10px] font-bold px-2 py-0.5 shadow-brutal-sm rotate-2 flex items-center gap-1">
      <Sparkles className="w-3 h-3 text-burgundy" /> FREE DEMO INCLUDED
    </div>

    {/* Center Scrapbook Composition */}
    <div className="relative z-10 flex items-center gap-4">
      {/* Journal with ruled paper lines */}
      <div className="w-26 h-30 sm:w-30 sm:h-34 bg-softwhite border-2 border-ink rounded-lg shadow-brutal p-3 flex flex-col justify-between -rotate-2 hover:rotate-0 transition-transform">
        <div className="flex items-center justify-between border-b border-ink/20 pb-1.5">
          <span className="font-mono text-[9px] uppercase font-bold text-ink-muted">STUDY NOTES</span>
          <div className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-sage inline-block" />
            <span className="w-2 h-2 rounded-full bg-mustard inline-block" />
          </div>
        </div>
        <div className="space-y-1.5 py-1">
          <div className="h-1.5 w-4/5 bg-sage/40 rounded" />
          <div className="h-1.5 w-full bg-ink/15 rounded" />
          <div className="h-1.5 w-3/5 bg-mustard/60 rounded" />
          <div className="h-1.5 w-2/3 bg-ink/15 rounded" />
        </div>
        <div className="bg-sage text-ink font-mono text-[9px] font-bold text-center py-1 rounded border border-ink">
          PRACTICE & LEARN
        </div>
      </div>

      {/* Accompanying icons */}
      <div className="flex flex-col gap-2.5">
        <div className="w-11 h-11 rounded-lg bg-mustard border-2 border-ink shadow-brutal-sm flex items-center justify-center rotate-3">
          <Palette className="w-5 h-5 text-ink" />
        </div>
        <div className="w-11 h-11 rounded-lg bg-softwhite border-2 border-ink shadow-brutal-sm flex items-center justify-center -rotate-3 text-burgundy">
          <Music className="w-5 h-5 text-burgundy" />
        </div>
      </div>
    </div>
  </div>
);

// Unique Scrapbook Illustration: TEACHER (Terracotta & Burgundy Motif)
const TeachingIllustration: React.FC = () => (
  <div className="relative w-full h-44 sm:h-52 bg-gingham-terracotta border-2 border-ink rounded-xl overflow-hidden flex items-center justify-center p-4">
    {/* Floating Elements */}
    <div className="absolute top-3 right-4 bg-terracotta text-softwhite border border-ink font-mono text-[10px] font-bold px-2 py-0.5 shadow-brutal-sm rotate-2">
      MASTER ATELIER
    </div>
    <div className="absolute bottom-3 left-4 bg-burgundy text-softwhite border border-ink font-mono text-[10px] font-bold px-2 py-0.5 shadow-brutal-sm -rotate-2 flex items-center gap-1">
      <Award className="w-3 h-3 text-mustard" /> VERIFIED STUDIO
    </div>

    {/* Center Art Graphic */}
    <div className="relative z-10 flex items-center gap-4">
      {/* Artist Easel / Monograph Frame */}
      <div className="w-26 h-30 sm:w-30 sm:h-34 bg-burgundy text-softwhite border-2 border-ink rounded-lg shadow-brutal p-3 flex flex-col justify-between rotate-2 hover:rotate-0 transition-transform">
        <div className="flex items-center justify-between border-b border-softwhite/20 pb-1.5">
          <span className="font-mono text-[9px] text-mustard font-bold uppercase">LIVE SESSION</span>
          <span className="w-2 h-2 rounded-full bg-mustard animate-pulse inline-block" />
        </div>
        <div className="flex flex-col items-center justify-center py-1 space-y-1">
          <GraduationCap className="w-7 h-7 text-mustard" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-softwhite">INSTRUCTOR</span>
        </div>
        <div className="bg-terracotta text-softwhite font-mono text-[9px] font-bold text-center py-1 rounded border border-ink">
          SHARE YOUR TALENT
        </div>
      </div>

      {/* Tool icons */}
      <div className="flex flex-col gap-2.5">
        <div className="w-11 h-11 rounded-lg bg-terracotta border-2 border-ink shadow-brutal-sm flex items-center justify-center -rotate-3 text-softwhite">
          <Video className="w-5 h-5 text-softwhite" />
        </div>
        <div className="w-11 h-11 rounded-lg bg-softwhite border-2 border-ink shadow-brutal-sm flex items-center justify-center rotate-3 text-burgundy">
          <Paintbrush className="w-5 h-5 text-burgundy" />
        </div>
      </div>
    </div>
  </div>
);

export const RoleSelectPage: React.FC = () => {
  const { user, activeRole, switchRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const viewingEntryExplicitly = searchParams.get('view') === 'entry';

  // If already logged in and not returning via logo, skip entry page and open last used dashboard
  useEffect(() => {
    if (user && !viewingEntryExplicitly) {
      navigate(activeRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner', {
        replace: true,
      });
    }
  }, [user, activeRole, viewingEntryExplicitly, navigate]);

  const handleChooseOption = (targetRole: 'learner' | 'teacher') => {
    if (!user) {
      navigate(targetRole === 'learner' ? '/register/learner' : '/register/teacher');
      return;
    }

    const hasProfile =
      targetRole === 'learner' ? Boolean(user.learnerProfile) : Boolean(user.teacherProfile);

    if (hasProfile) {
      switchRole(targetRole);
      showToast(
        targetRole === 'teacher' ? 'Opened Teacher dashboard' : 'Opened Learner dashboard',
        'success'
      );
      navigate(targetRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner');
    } else {
      // Logged-in user adding second role: go directly to role profile form with details & KYC carried over
      navigate(targetRole === 'learner' ? '/register/learner' : '/register/teacher');
    }
  };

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

  // Popular skills with controlled fixed palette pills
  const popularSkills = [
    { name: 'Classical Violin & Bowing', tag: 'Music', icon: Music, color: 'bg-sage text-ink' },
    { name: 'Watercolor & Gouache Painting', tag: 'Art', icon: Palette, color: 'bg-terracotta text-softwhite' },
    { name: 'Full-Stack Web Development', tag: 'Coding', icon: Code, color: 'bg-mustard text-ink' },
    { name: 'Artisan Baking & Sourdough', tag: 'Cooking', icon: Utensils, color: 'bg-cream-dark text-ink' },
    { name: 'Contemporary & Jazz Dance', tag: 'Dance', icon: Activity, color: 'bg-sage text-ink' },
    { name: 'Street Art & Mural Lettering', tag: 'Art', icon: Paintbrush, color: 'bg-burgundy text-softwhite' },
    { name: 'Studio Portrait Photography', tag: 'Photo', icon: Camera, color: 'bg-terracotta text-softwhite' },
    { name: 'Ceramics & Pottery Throwing', tag: 'Craft', icon: Flame, color: 'bg-mustard text-ink' },
  ];

  // Studio Achievement metrics with fixed palette
  const achievements = [
    { count: '450+', label: 'Skills Shared', sub: 'Across 9 categories', badgeBg: 'bg-mustard text-ink' },
    { count: '1,280+', label: 'Classes Completed', sub: 'Hands-on sessions', badgeBg: 'bg-terracotta text-softwhite' },
    { count: '8,500+', label: 'Active Learners', sub: 'Students & apprentices', badgeBg: 'bg-sage text-ink' },
    { count: '180+', label: 'Verified Teachers', sub: 'Experienced instructors', badgeBg: 'bg-burgundy text-softwhite' },
    { count: '95+', label: 'Specialist Topics', sub: 'Music, code & art', badgeBg: 'bg-mustard text-ink' },
  ];

  // Community Quotes
  const communityQuotes = [
    {
      author: 'Maya Lin',
      role: 'Violin Learner',
      quote: 'The free demo class gave me the confidence to start learning again. The 1-on-1 feedback was friendly, clear and thorough.',
      tag: 'Learner Experience',
    },
    {
      author: 'Elena Rostova',
      role: 'Master Violinist & Instructor',
      quote: 'SkillSync gives me the freedom to mentor passionate students from anywhere in the world while setting my own atelier schedule.',
      tag: 'Teacher Perspective',
    },
    {
      author: 'Kiran Patel',
      role: 'Full-Stack Student',
      quote: 'Direct mentorship with working professionals helped me build my portfolio faster than any standard online tutorial course.',
      tag: 'Student Review',
    },
  ];

  return (
    <div className="min-h-screen bg-cream text-ink relative overflow-hidden">
      {/* ------------------------------------------------------------- */}
      {/* 1. CENTRAL HERO & ROLE SELECTION SECTION                      */}
      {/* ------------------------------------------------------------- */}
      <section className="relative z-10 pt-12 pb-16 sm:pt-16 sm:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Top Placard & Status Badges */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-softwhite border-2 border-ink shadow-brutal-sm font-mono text-xs font-bold uppercase tracking-wider text-ink -rotate-1">
            <Sparkles className="w-4 h-4 text-burgundy" />
            <span>CREATIVE LEARNING STUDIO</span>
            <span className="text-ink/40">/</span>
            <span className="text-burgundy font-black">CHOOSE YOUR PATH</span>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <span className="px-3 py-1 bg-sage text-ink border-2 border-ink shadow-brutal-sm font-mono text-xs font-bold rotate-1 flex items-center gap-1.5">
              <DoodleCrown className="w-4 h-4 text-ink inline" /> VERIFIED TEACHERS
            </span>
            <span className="px-3 py-1 bg-mustard text-ink border-2 border-ink shadow-brutal-sm font-mono text-xs font-bold -rotate-1">
              ★ FREE DEMO CLASSES
            </span>
          </div>
        </div>

        {/* Hero Title & Sub-Manifesto */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12 sm:mb-16">
          <div className="inline-block relative">
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-burgundy bg-mustard px-3 py-0.5 border border-ink shadow-brutal-sm -rotate-1">
                SKILLSYNC ATELIER
              </span>
              <h1 className="font-bungee text-4xl sm:text-6xl md:text-7xl text-ink tracking-tight leading-tight">
                SKILLSYNC
              </h1>
            </div>
            <DoodleCrown className="absolute -top-6 -right-6 sm:-top-8 sm:-right-8 w-12 h-9 text-mustard rotate-12 hidden xs:block" />
          </div>

          <p className="font-sans text-base sm:text-lg text-ink/80 max-w-2xl mx-auto font-medium leading-relaxed">
            A creative studio platform connecting curious learners with experienced teachers. Learn hands-on skills or share your craft with our community.
          </p>

          {/* Hand-drawn scribble underline */}
          <div className="flex justify-center pt-1">
            <DoodleScribble className="text-terracotta w-48 sm:w-64" />
          </div>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* THE TWO CENTRAL INTERACTIVE OPTIONS                         */}
        {/* ----------------------------------------------------------- */}
        <div className="relative max-w-5xl mx-auto">
          {/* Decorative Doodles pointing to each option */}
          <div className="hidden lg:block absolute -left-20 top-1/4 pointer-events-none text-ink/70">
            <DoodleArrowRight className="w-16 h-14 text-sage -rotate-12" />
            <span className="font-handwriting text-base font-bold text-ink block -rotate-6 ml-2">
              Start learning!
            </span>
          </div>
          <div className="hidden lg:block absolute -right-20 top-1/4 pointer-events-none text-ink/70">
            <DoodleArrowLeft className="w-16 h-14 text-terracotta rotate-12" />
            <span className="font-handwriting text-base font-bold text-ink block rotate-6 mr-2 text-right">
              Start teaching!
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 items-stretch">
            {/* ======================================================== */}
            {/* OPTION 1: TAKE A CLASS (LEARNER PATHWAY)                 */}
            {/* SAGE GREEN COLOR IDENTITY                                */}
            {/* ======================================================== */}
            <div className="bg-softwhite border-2 border-ink shadow-[6px_6px_0px_#A9B99C] rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_#A9B99C] transition duration-200 relative group -rotate-0.5 hover:rotate-0">
              {/* Tilted Tape Strip Stamp */}
              <div className="absolute -top-4 left-8 bg-sage text-ink px-4 py-1 border-2 border-ink font-mono text-xs font-bold tracking-widest uppercase shadow-brutal-sm -rotate-2 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-ink" />
                <span>OPTION 01 : LEARNER</span>
              </div>

              {/* Floating Free Demo Badge */}
              <div className="absolute -top-3.5 right-6 bg-mustard text-ink px-3 py-0.5 border-2 border-ink font-mono text-[11px] font-bold uppercase shadow-brutal-sm rotate-3">
                FREE DEMO
              </div>

              <div className="space-y-6 pt-2">
                {/* Visual Sketch Illustration */}
                <LearningIllustration />

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ink bg-sage/30 px-2.5 py-0.5 border border-sage uppercase">
                      ROLE: LEARN
                    </span>
                    <span className="font-mono text-xs font-semibold text-ink-muted uppercase">STUDENT</span>
                  </div>

                  <h2 className="font-bungee text-3xl sm:text-4xl text-ink tracking-tight">
                    LEARN A SKILL
                  </h2>

                  <p className="font-sans text-ink/80 text-sm sm:text-base leading-relaxed">
                    Find teachers and learn something new.
                  </p>
                </div>

                {/* Highlights List */}
                <div className="space-y-2.5 pt-3 border-t-2 border-ink/10 font-mono text-xs text-ink">
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-mustard-dark flex-shrink-0" />
                    <span>Free live demo class before payment</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-sage-dark flex-shrink-0" />
                    <span>1-on-1 practical classes and friendly feedback</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-sage-dark flex-shrink-0" />
                    <span>Pay only if you are satisfied with your demo</span>
                  </div>
                </div>
              </div>

              {/* Action Button: START LEARNING */}
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => handleChooseOption('learner')}
                  className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-[#2F5D46] text-softwhite hover:bg-[#244A37] border-2 border-ink shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition font-mono font-bold text-sm uppercase tracking-wider group/btn rounded-xl min-h-[48px]"
                >
                  <span>START LEARNING</span>
                  <ArrowRight className="w-5 h-5 text-softwhite group-hover/btn:translate-x-1.5 transition-transform" />
                </button>
                <div className="text-center mt-2.5">
                  <span className="font-mono text-[11px] text-ink-muted uppercase">
                    No upfront fees • Free demo included
                  </span>
                </div>
              </div>
            </div>

            {/* ======================================================== */}
            {/* OPTION 2: TEACH A CLASS (INSTRUCTOR PATHWAY)             */}
            {/* TERRACOTTA COLOR IDENTITY                                */}
            {/* ======================================================== */}
            <div className="bg-softwhite border-2 border-ink shadow-[6px_6px_0px_#D98778] rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_#D98778] transition duration-200 relative group rotate-0.5 hover:rotate-0">
              {/* Tilted Tape Strip Stamp */}
              <div className="absolute -top-4 left-8 bg-terracotta text-softwhite px-4 py-1 border-2 border-ink font-mono text-xs font-bold tracking-widest uppercase shadow-brutal-sm rotate-2 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-softwhite" />
                <span>OPTION 02 : TEACHER</span>
              </div>

              {/* Floating Verified Badge */}
              <div className="absolute -top-3.5 right-6 bg-burgundy text-softwhite px-3 py-0.5 border-2 border-ink font-mono text-[11px] font-bold uppercase shadow-brutal-sm -rotate-3">
                VERIFIED TEACHER
              </div>

              <div className="space-y-6 pt-2">
                {/* Visual Sketch Illustration */}
                <TeachingIllustration />

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-softwhite bg-terracotta px-2.5 py-0.5 border border-ink uppercase">
                      ROLE: TEACH
                    </span>
                    <span className="font-mono text-xs font-semibold text-ink-muted uppercase">INSTRUCTOR</span>
                  </div>

                  <h2 className="font-bungee text-3xl sm:text-4xl text-ink tracking-tight">
                    TEACH A SKILL
                  </h2>

                  <p className="font-sans text-ink/80 text-sm sm:text-base leading-relaxed">
                    Share your skills and earn money by teaching.
                  </p>
                </div>

                {/* Highlights List */}
                <div className="space-y-2.5 pt-3 border-t-2 border-ink/10 font-mono text-xs text-ink">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-terracotta-dark flex-shrink-0" />
                    <span>Create your verified teacher atelier profile</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Video className="w-4 h-4 text-terracotta-dark flex-shrink-0" />
                    <span>Host free demos and live video learning sessions</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-terracotta-dark flex-shrink-0" />
                    <span>Set your own rate and receive direct payouts</span>
                  </div>
                </div>
              </div>

              {/* Action Button: START TEACHING */}
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => handleChooseOption('teacher')}
                  className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-terracotta text-softwhite hover:bg-terracotta-hover border-2 border-ink shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition font-mono font-bold text-sm uppercase tracking-wider group/btn rounded-xl min-h-[48px]"
                >
                  <span>START TEACHING</span>
                  <ArrowRight className="w-5 h-5 text-softwhite group-hover/btn:translate-x-1.5 transition-transform" />
                </button>
                <div className="text-center mt-2.5">
                  <span className="font-mono text-[11px] text-ink-muted uppercase">
                    Set your own rates • Reach learners worldwide
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* ALREADY HAVE AN ACCOUNT? LOG IN                             */}
        {/* ----------------------------------------------------------- */}
        <div className="mt-10 text-center space-y-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-softwhite border-2 border-ink rounded-xl px-5 py-3 shadow-brutal-sm">
            <LogIn className="w-4 h-4 text-burgundy" />
            <span className="font-sans text-sm text-ink">Already have an account?</span>
            <Link
              to="/login"
              className="font-mono text-xs font-bold uppercase text-burgundy hover:text-terracotta underline tracking-wider px-2 py-1"
            >
              LOG IN →
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 2. SKILLSYNC ACHIEVEMENTS SECTION                             */}
      {/* ------------------------------------------------------------- */}
      <section className="py-14 bg-burgundy text-softwhite border-y-2 border-ink relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-softwhite/20 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-mustard text-ink font-mono text-[10px] font-bold uppercase tracking-widest border border-ink shadow-brutal-sm mb-2">
                <Flame className="w-3.5 h-3.5 text-burgundy" /> OUR NUMBERS
              </div>
              <h3 className="font-bungee text-2xl sm:text-4xl text-softwhite tracking-tight">
                SKILLSYNC ACHIEVEMENTS
              </h3>
            </div>
            <div className="font-mono text-xs text-mustard bg-burgundy-dark px-3 py-1 border border-mustard/40 rounded">
              COMMUNITY STATS
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 lg:gap-6">
            {achievements.map((item, idx) => (
              <div
                key={idx}
                className="bg-softwhite text-ink border-2 border-ink p-5 shadow-brutal-sm hover:shadow-brutal hover:translate-x-[-1px] hover:translate-y-[-1px] transition flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <span className={`inline-block px-2 py-0.5 ${item.badgeBg} border border-ink font-mono text-[10px] font-bold uppercase shadow-brutal-sm mb-2`}>
                    #{idx + 1}
                  </span>
                  <div className="text-3xl sm:text-4xl font-bungee tracking-tight text-burgundy">
                    {item.count}
                  </div>
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                    {item.label}
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-ink/10 text-[11px] font-sans text-ink-muted">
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
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-sage text-ink border-2 border-ink shadow-brutal-sm font-mono text-xs font-bold uppercase tracking-wider">
            <TrendingUp className="w-4 h-4 text-ink" />
            POPULAR SUBJECTS
          </div>
          <h2 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
            POPULAR SKILLS
          </h2>
          <p className="font-sans text-ink/80 text-sm sm:text-base">
            Explore hands-on crafts and techniques taught by verified instructors.
          </p>
        </div>

        {/* Gallery Wall of Popular Skills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularSkills.map((skill, index) => {
            const Icon = skill.icon;
            return (
              <div
                key={index}
                className="bg-softwhite border-2 border-ink shadow-brutal-sm hover:shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition p-5 rounded-xl flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase border border-ink ${skill.color}`}>
                      {skill.tag}
                    </span>
                    <span className="font-mono text-xs text-ink/40">#{index + 1}</span>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-cream border-2 border-ink flex items-center justify-center text-ink group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5 text-burgundy" />
                  </div>
                  <h4 className="font-sans font-bold text-base text-ink group-hover:text-terracotta transition-colors">
                    {skill.name}
                  </h4>
                </div>
                <div className="mt-4 pt-3 border-t border-ink/10 flex items-center justify-between text-xs font-mono text-ink/70">
                  <span>Free demo available</span>
                  <span className="text-burgundy font-bold">→</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 4. FEATURED TEACHERS & CLASSES                                */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 bg-cream-dark/50 border-y-2 border-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-terracotta text-softwhite font-mono text-xs font-bold uppercase tracking-widest border-2 border-ink shadow-brutal-sm">
                <Award className="w-3.5 h-3.5 text-mustard" /> RESIDENT ARTISTS
              </div>
              <h2 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
                FEATURED TEACHERS
              </h2>
            </div>
            <Link
              to="/explore"
              className="font-mono text-xs font-bold uppercase tracking-wider text-ink hover:text-terracotta inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4"
            >
              Browse All Classes →
            </Link>
          </div>

          {/* Exhibition Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {courses.length > 0 ? (
              courses.slice(0, 3).map((course, idx) => (
                <div
                  key={course._id || idx}
                  className="bg-softwhite border-2 border-ink shadow-brutal rounded-xl overflow-hidden flex flex-col justify-between group hover:shadow-brutal-lg transition"
                >
                  <div className="relative aspect-[16/10] bg-cream border-b-2 border-ink overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-mustard text-ink border border-ink font-mono text-[10px] font-bold px-2 py-0.5 shadow-brutal-sm uppercase">
                      {course.category?.name || 'Class'}
                    </div>
                    {(course as any).hasDemo && (
                      <div className="absolute top-3 right-3 bg-sage text-ink border border-ink font-mono text-[10px] font-bold px-2 py-0.5 shadow-brutal-sm uppercase">
                        Free Demo
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-sans font-bold text-lg text-ink group-hover:text-terracotta transition-colors line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="font-sans text-xs text-ink/70 mt-1 line-clamp-2">
                        {course.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-ink/10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img
                          src={course.teacher?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                          alt={course.teacher?.name || 'Instructor'}
                          className="w-7 h-7 rounded-full border border-ink object-cover"
                        />
                        <span className="font-mono text-xs font-bold text-ink truncate max-w-[120px]">
                          {course.teacher?.name || 'Verified Teacher'}
                        </span>
                      </div>
                      <Link
                        to={`/courses/${course._id}`}
                        className="px-3 py-1 bg-cream hover:bg-mustard border border-ink font-mono text-xs font-bold uppercase transition"
                      >
                        View Class
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // Resilient Fallback Exhibition Cards
              <>
                <div className="bg-softwhite border-2 border-ink shadow-brutal rounded-xl p-6 space-y-4">
                  <div className="h-40 bg-gingham-sage border-2 border-ink rounded-lg flex items-center justify-center p-4">
                    <Music className="w-12 h-12 text-sage-dark" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-ink">
                    Classical Violin: Posture, Intonation & Vibrato
                  </h3>
                  <p className="font-sans text-xs text-ink/70">
                    Learn expressive phrasing and acoustic technique through personalized 1-on-1 ateliers.
                  </p>
                  <Link
                    to="/explore"
                    className="block text-center py-2 bg-sage text-ink border-2 border-ink font-mono text-xs font-bold uppercase shadow-brutal-sm hover:bg-sage-hover transition"
                  >
                    Explore Atelier
                  </Link>
                </div>

                <div className="bg-softwhite border-2 border-ink shadow-brutal rounded-xl p-6 space-y-4">
                  <div className="h-40 bg-gingham-terracotta border-2 border-ink rounded-lg flex items-center justify-center p-4">
                    <Code className="w-12 h-12 text-terracotta" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-ink">
                    Full-Stack TypeScript & React Architecture
                  </h3>
                  <p className="font-sans text-xs text-ink/70">
                    Master clean production code and API design with practical weekly project critiques.
                  </p>
                  <Link
                    to="/explore"
                    className="block text-center py-2 bg-terracotta text-softwhite border-2 border-ink font-mono text-xs font-bold uppercase shadow-brutal-sm hover:bg-terracotta-hover transition"
                  >
                    Explore Atelier
                  </Link>
                </div>

                <div className="bg-softwhite border-2 border-ink shadow-brutal rounded-xl p-6 space-y-4">
                  <div className="h-40 bg-gingham-mustard border-2 border-ink rounded-lg flex items-center justify-center p-4">
                    <Utensils className="w-12 h-12 text-burgundy" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-ink">
                    Artisan Sourdough & Fresh Pasta Workshop
                  </h3>
                  <p className="font-sans text-xs text-ink/70">
                    From wild starter fermentation to hand-extruded tagliatelle with traditional methods.
                  </p>
                  <Link
                    to="/explore"
                    className="block text-center py-2 bg-mustard text-ink border-2 border-ink font-mono text-xs font-bold uppercase shadow-brutal-sm hover:bg-mustard-hover transition"
                  >
                    Explore Atelier
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 5. COMMUNITY HIGHLIGHTS (POSTCARD SCRAPBOOK WALL)             */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-mustard text-ink border-2 border-ink shadow-brutal-sm font-mono text-xs font-bold uppercase tracking-wider">
            <MessageCircle className="w-4 h-4 text-burgundy" />
            COMMUNITY VOICES
          </div>
          <h2 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
            COMMUNITY VOICES
          </h2>
          <p className="font-sans text-ink/80 text-sm sm:text-base">
            Read genuine reflections from learners discovering new skills and teachers sharing their craft.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {communityQuotes.map((item, index) => (
            <div
              key={index}
              className="bg-softwhite border-2 border-ink rounded-2xl p-6 shadow-brutal flex flex-col justify-between relative group hover:translate-y-[-2px] transition"
            >
              {/* Decorative paper tape */}
              <div className={`absolute -top-3 left-8 px-3 py-0.5 border border-ink font-mono text-[10px] font-bold uppercase tracking-wider shadow-brutal-sm -rotate-2 ${
                index % 3 === 0 ? 'bg-sage text-ink' : index % 3 === 1 ? 'bg-terracotta text-softwhite' : 'bg-mustard text-ink'
              }`}>
                {item.tag}
              </div>

              <div className="space-y-4 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-handwriting text-2xl text-burgundy font-bold">“</span>
                  <div className="flex items-center text-mustard-dark">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>

                <p className="font-sans text-ink/90 text-sm sm:text-base leading-relaxed italic">
                  "{item.quote}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t-2 border-ink/10 flex items-center justify-between">
                <div>
                  <h4 className="font-sans font-bold text-sm text-ink">{item.author}</h4>
                  <p className="font-mono text-[11px] text-ink-muted">{item.role}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-cream border border-ink flex items-center justify-center font-mono text-xs font-bold text-burgundy">
                  ✓
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 6. CALL TO ACTION BANNER                                      */}
      {/* ------------------------------------------------------------- */}
      <section className="py-20 sm:py-24 bg-burgundy text-softwhite text-center relative overflow-hidden border-t-2 border-ink">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          <div className="w-14 h-14 bg-mustard border-2 border-ink shadow-brutal flex items-center justify-center mx-auto text-ink rotate-3">
            <Paintbrush className="w-7 h-7 text-burgundy" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 bg-softwhite text-ink font-mono text-xs font-bold uppercase tracking-widest border border-ink shadow-brutal-sm">
            <Flame className="w-4 h-4 text-terracotta" /> GET STARTED TODAY
          </div>

          <div className="space-y-3">
            <h2 className="font-bungee text-3xl sm:text-5xl text-softwhite tracking-tight leading-tight">
              JOIN THE SKILLSYNC ATELIER
            </h2>
          </div>

          <p className="font-sans text-softwhite/80 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Every skilled teacher was once a beginner. Choose your role and start your journey today.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register/learner"
              className="px-8 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-ink bg-sage hover:bg-sage-hover border-2 border-ink shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition flex items-center gap-2"
            >
              <span>Take a Class</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register/teacher"
              className="px-8 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-softwhite bg-terracotta hover:bg-terracotta-hover border-2 border-ink shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition flex items-center gap-2"
            >
              <span>Teach a Class</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
export default RoleSelectPage;
