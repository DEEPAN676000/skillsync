import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { CyberCubeHero } from '../components/home/CyberCubeHero.js';
import {
  ArrowUpRight,
  Box,
  Grid,
  Layers,
  Crosshair,
  Cpu,
  Scan,
  Radio,
  Video,
  BookOpen,
  Users,
} from 'lucide-react';

export const RoleSelectPage: React.FC = () => {
  const { user, activeRole, switchRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const viewingEntryExplicitly = searchParams.get('view') === 'entry';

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
        targetRole === 'teacher' ? 'OPENED TEACHER CONSOLE' : 'OPENED LEARNER DASHBOARD',
        'success'
      );
      navigate(targetRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner');
    } else {
      navigate(targetRole === 'learner' ? '/register/learner' : '/register/teacher');
    }
  };

  const handleSubscribeNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('ENTER A VALID EMAIL', 'error');
      return;
    }
    showToast('SUBSCRIBED TO SKILLSYNC SIGNAL', 'success');
    setNewsletterEmail('');
  };

  const stepsFiveCols = [
    {
      num: '01',
      title: 'DISCOVER SKILLS',
      desc: 'Explore music, visual arts, coding, design, and cooking tracks.',
      meta: 'MODE: ONLINE ONLY',
      icon: Box,
    },
    {
      num: '02',
      title: 'FIND TEACHERS',
      desc: 'Filter instructors by rating, fee, language, and years of experience.',
      meta: 'VERIFIED_ROSTER',
      icon: Grid,
    },
    {
      num: '03',
      title: 'WATCH DEMOS',
      desc: 'Watch 60-second skill reels and book one free online demo class.',
      meta: 'DEMO_FEE: ₹0',
      icon: Layers,
    },
    {
      num: '04',
      title: 'LEARN LIVE',
      desc: 'Join real-time online video classes and subscribe monthly only if satisfied.',
      meta: '1-ON-1 + GROUP',
      icon: Crosshair,
    },
    {
      num: '05',
      title: 'SHARE KNOWLEDGE',
      desc: 'Register as a teacher, upload certificates, host demos, and earn monthly.',
      meta: 'DUAL_ROLE READY',
      icon: Cpu,
    },
  ];

  const galleryCards = [
    {
      title: 'POPULAR TEACHERS',
      category: '1-ON-1 INSTRUCTORS',
      desc: 'Compare verified profiles, ratings, and free demo availability.',
      to: '/teachers',
      tag: 'SYS_DIR // 01',
      icon: Users,
      visual: 'grid',
    },
    {
      title: 'TRENDING REELS',
      category: 'SHORT VIDEO DEMOS',
      desc: 'Watch bite-sized skill tips, like videos, and comment directly.',
      to: '/showcase',
      tag: 'REEL_STREAM // 02',
      icon: Video,
      visual: 'waves',
    },
    {
      title: 'LIVE CLASSES',
      category: 'ONLINE WORKSHOPS',
      desc: 'Join scheduled real-time Q&A classes hosted by teachers.',
      to: '/live',
      tag: 'LIVE_ROOM // 03',
      icon: Radio,
      visual: 'pulse',
    },
    {
      title: 'FEATURED COURSES',
      category: 'STRUCTURED LESSONS',
      desc: 'Browse organized lessons and start with a free online demo.',
      to: '/explore',
      tag: 'CURRICULUM // 04',
      icon: BookOpen,
      visual: 'orbit',
    },
  ];

  const platformMetrics = [
    { label: 'ACTIVE TEACHERS', value: '180+ ONLINE', pct: 84 },
    { label: 'AVAILABLE COURSES', value: '450+ MODULES', pct: 74 },
    { label: 'LIVE SESSIONS', value: '32 / WEEK', pct: 64 },
    { label: 'PLATFORM STATUS', value: 'ONLINE ONLY', pct: 100 },
  ];

  const techArchitectureLabels = [
    'ONLINE_CLASSROOM',
    'LIVE_WORKSHOPS',
    'FREE_DEMO_PASS',
    'VERIFIED_TEACHERS',
    'REEL_FEED_v2',
    'SINGLE_ACCOUNT_ROLES',
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111]">
      <div className="max-w-[1440px] mx-auto flex">
        {/* Thin Left Architectural Rail Matching Reference */}
        <aside
          aria-hidden="true"
          className="hidden xl:flex w-10 shrink-0 border-r border-[#E5E5E5] flex-col items-center justify-between py-8 select-none"
        >
          <span className="font-mono text-[10px] text-[#888888] tracking-widest">+</span>
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#888888] -rotate-90 whitespace-nowrap uppercase">
            2026 &nbsp;&nbsp; SKILLSYNC NETWORK
          </span>
          <span className="font-mono text-[10px] text-[#888888]">2026</span>
        </aside>

        {/* Main Content Grid */}
        <div className="flex-1 min-w-0">
          {/* ========================================================= */}
          {/* SECTION /01 — HERO SPLIT SCREEN                           */}
          {/* ========================================================= */}
          <section className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E5]">
            {/* LEFT HERO COLUMN */}
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col justify-between gap-8 bg-[#FFFFFF]">
              <div className="space-y-5">
                <span className="font-mono text-xs sm:text-sm text-[#777777] block">/01</span>

                <h1 className="font-anton text-5xl sm:text-7xl lg:text-[82px] leading-[0.94] tracking-tight text-[#111111] uppercase">
                  SKILLSYNC
                  <br />
                  LEARN. CREATE. SHARE.
                </h1>

                <p className="font-mono text-xs sm:text-sm font-bold tracking-[0.14em] text-[#8655FF] uppercase">
                  ONLINE. LIVE. PRACTICAL.
                </p>

                <p className="font-sans text-base sm:text-[17px] text-[#333333] max-w-lg leading-relaxed">
                  A platform where people learn new skills from experienced teachers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <button
                  type="button"
                  onClick={() => handleChooseOption('learner')}
                  className="inline-flex items-center justify-between gap-4 px-6 py-4 min-h-[50px] bg-[#111111] hover:bg-[#8655FF] text-[#FFFFFF] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition group"
                >
                  <span>EXPLORE CLASSES</span>
                  <ArrowUpRight className="w-4 h-4 text-[#8655FF] group-hover:text-[#D7FF38] transition" />
                </button>

                <button
                  type="button"
                  onClick={() => handleChooseOption('teacher')}
                  className="inline-flex items-center gap-2.5 py-2.5 font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-[#111111] hover:text-[#8655FF] transition"
                >
                  <span>BECOME A TEACHER</span>
                  <Scan className="w-4 h-4 text-[#111111]" />
                </button>
              </div>
            </div>

            {/* RIGHT HERO COLUMN — 3D VOXEL GEOMETRIC ARTWORK */}
            <div className="lg:col-span-6">
              <CyberCubeHero />
            </div>
          </section>

          {/* ========================================================= */}
          {/* SECTION /02 — HOW SKILLSYNC WORKS (5 COLUMNS)             */}
          {/* ========================================================= */}
          <section className="border-b border-[#E5E5E5] bg-[#FFFFFF]">
            <div className="px-6 sm:px-10 py-5 border-b border-[#E5E5E5] flex items-center justify-between">
              <div className="flex items-center gap-4 font-mono text-xs sm:text-sm uppercase tracking-widest">
                <span className="text-[#777777]">/02</span>
                <span className="font-bold text-[#111111]">HOW SKILLSYNC WORKS</span>
              </div>
              <span className="font-mono text-[11px] text-[#777777] hidden sm:inline">
                05_WORKFLOW_NODES
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5E5]">
              {stepsFiveCols.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.num}
                    className="p-6 sm:p-7 flex flex-col justify-between gap-5 relative hover:bg-[#F7F7F7] transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <Icon className="w-7 h-7 stroke-[1.35] text-[#111111]" />
                      <span className="font-mono text-xs font-bold text-[#777777]">{item.num}</span>
                    </div>
                    <div className="space-y-2.5">
                      <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#111111]">
                        {item.title}
                      </h3>
                      <p className="font-sans text-sm text-[#555555] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-[#8655FF] uppercase pt-3 border-t border-[#E5E5E5]">
                      {item.meta}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ========================================================= */}
          {/* SECTION /03 — EXPLORE SKILLS (4 EQUAL GALLERY CARDS)      */}
          {/* ========================================================= */}
          <section className="px-6 sm:px-10 py-12 border-b border-[#E5E5E5] bg-[#FFFFFF]">
            <div className="flex items-center justify-between mb-7 font-mono text-xs sm:text-sm uppercase tracking-widest">
              <div className="flex items-center gap-4">
                <span className="text-[#777777]">/03</span>
                <span className="font-bold text-[#111111]">EXPLORE SKILLS</span>
              </div>
              <span className="text-[11px] text-[#777777]">ONLINE PLATFORM MODULES</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {galleryCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.title}
                    to={card.to}
                    className="bg-[#F7F7F7] border border-[#E5E5E5] hover:border-[#111111] p-4 flex flex-col justify-between gap-4 transition group"
                  >
                    {/* Rectangular Technical Visual Preview */}
                    <div className="aspect-[16/10] bg-[#111111] relative overflow-hidden p-3.5 flex flex-col justify-between border border-[#111111]">
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#FFFFFF]/80">
                        <span>{card.tag}</span>
                        <span className="px-2 py-0.5 bg-[#D7FF38] text-[#111111] font-bold">ONLINE</span>
                      </div>

                      {/* Minimal Monochrome Architectural Grid Graphic */}
                      <div className="flex items-center justify-center flex-1">
                        <div className="relative flex items-center justify-center w-20 h-20 border border-[#FFFFFF]/25">
                          <Icon className="w-7 h-7 text-[#FFFFFF] stroke-[1.35]" />
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#8655FF]" />
                          <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-[#D7FF38]" />
                        </div>
                      </div>

                      <div className="h-0.5 w-full bg-[#2A2A2A]">
                        <div className="h-full w-2/3 bg-[#8655FF]" />
                      </div>
                    </div>

                    {/* Text & Purple Corner Arrow */}
                    <div className="flex items-end justify-between gap-2 pt-1">
                      <div className="space-y-1.5 min-w-0">
                        <h3 className="font-mono text-sm font-bold uppercase text-[#111111] group-hover:text-[#8655FF] transition truncate">
                          {card.title}
                        </h3>
                        <p className="font-mono text-[11px] uppercase text-[#666666] truncate">
                          {card.category}
                        </p>
                        <p className="font-sans text-xs sm:text-sm text-[#555555] leading-relaxed line-clamp-2 pt-0.5">
                          {card.desc}
                        </p>
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-[#8655FF] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* ========================================================= */}
          {/* SECTIONS /04, /05, /06 — THREE-COLUMN SECTION             */}
          {/* ========================================================= */}
          <section className="grid grid-cols-1 lg:grid-cols-3 border-b border-[#E5E5E5] bg-[#FFFFFF] divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E5]">
            {/* /04 — JOIN SKILLSYNC */}
            <div className="p-7 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-3.5">
                <span className="font-mono text-xs sm:text-sm text-[#777777] block">/04</span>
                <h2 className="font-anton text-3xl sm:text-4xl text-[#111111] uppercase leading-none">
                  JOIN SKILLSYNC
                </h2>
                <p className="font-sans text-sm text-[#555555] leading-relaxed max-w-sm">
                  Book a free live demo before paying anything, or apply as a verified teacher to host online classes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => handleChooseOption('learner')}
                  className="inline-flex items-center gap-3 px-6 py-3.5 bg-[#111111] hover:bg-[#8655FF] text-[#FFFFFF] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition group"
                >
                  <span>START LEARNING</span>
                  <ArrowUpRight className="w-4 h-4 text-[#8655FF] group-hover:text-[#D7FF38]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleChooseOption('teacher')}
                  className="font-mono text-xs sm:text-sm font-bold uppercase text-[#111111] hover:text-[#8655FF] underline underline-offset-4"
                >
                  START TEACHING
                </button>
              </div>
            </div>

            {/* /05 — PLATFORM STATUS */}
            <div className="p-7 sm:p-10 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <span className="font-mono text-xs sm:text-sm text-[#777777] block">/05</span>
                <h2 className="font-anton text-3xl sm:text-4xl text-[#111111] uppercase leading-none">
                  PLATFORM STATUS
                </h2>
              </div>

              <div className="space-y-3 font-mono text-[11px] uppercase">
                {platformMetrics.map((m) => (
                  <div key={m.label} className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-5 text-[#111111] font-bold truncate">{m.label}</span>
                    <div className="col-span-3 h-2 bg-[#E5E5E5]">
                      <div className="h-full bg-[#8655FF]" style={{ width: `${m.pct}%` }} />
                    </div>
                    <span className="col-span-4 text-right text-[#555555] font-bold whitespace-nowrap">{m.value}</span>
                  </div>
                ))}
              </div>

              <div className="bg-[#D7FF38] text-[#111111] px-3.5 py-2.5 flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider">
                <span>ALL SYSTEMS OPERATIONAL</span>
                <span className="w-2 h-2 bg-[#111111]" />
              </div>
            </div>

            {/* /06 — STAY CONNECTED */}
            <div className="p-7 sm:p-10 flex flex-col justify-between gap-5 bg-[#F7F7F7]">
              <div className="space-y-3.5">
                <span className="font-mono text-xs sm:text-sm text-[#777777] block">/06</span>
                <h2 className="font-anton text-3xl sm:text-4xl text-[#111111] uppercase leading-none">
                  STAY CONNECTED
                </h2>
                <p className="font-sans text-sm text-[#555555] leading-relaxed">
                  Updates on new classes, featured teachers, and upcoming live workshops.
                </p>
              </div>

              <form onSubmit={handleSubscribeNewsletter} className="flex flex-col sm:flex-row">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="ENTER EMAIL"
                  aria-label="Email for newsletter updates"
                  className="flex-1 px-4 py-3.5 bg-[#FFFFFF] border border-[#E5E5E5] font-mono text-xs sm:text-sm text-[#111111] placeholder-[#777777] focus:border-[#111111] outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#8655FF] hover:bg-[#6F3DE8] text-[#FFFFFF] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition shrink-0"
                >
                  <span>SUBSCRIBE</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>

              <div className="h-3 w-full cyber-hatch" aria-hidden="true" />
            </div>
          </section>

          {/* ========================================================= */}
          {/* SECTION /07 — PLATFORM TECHNOLOGY STACK                   */}
          {/* ========================================================= */}
          <section className="px-6 sm:px-10 py-10 bg-[#FFFFFF]">
            <div className="flex items-center gap-4 font-mono text-xs sm:text-sm uppercase tracking-widest mb-6">
              <span className="text-[#777777]">/07</span>
              <span className="font-bold text-[#111111]">SYSTEM ARCHITECTURE</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {techArchitectureLabels.map((label) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 px-3.5 py-3 border border-[#E5E5E5] bg-[#F7F7F7] font-mono text-[11px] font-bold uppercase text-[#111111]"
                >
                  <span className="w-2 h-2 bg-[#111111] shrink-0" />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
export default RoleSelectPage;
