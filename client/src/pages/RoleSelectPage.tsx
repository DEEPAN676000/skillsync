import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  Compass,
  CheckCircle,
  Video,
  ShieldCheck,
  Zap,
  LogIn,
} from 'lucide-react';

export const RoleSelectPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect directly to dashboard
  React.useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/dashboard/admin');
      else if (user.role === 'teacher') navigate('/dashboard/teacher');
      else navigate('/dashboard/learner');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-[88vh] bg-gallery py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden flex flex-col justify-center">
      {/* Background Street Art Graffiti Watermark */}
      <div className="absolute top-12 left-10 pointer-events-none opacity-5 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal -rotate-12 block">
          COMMUNITY
        </span>
      </div>
      <div className="absolute bottom-10 right-10 pointer-events-none opacity-5 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal rotate-6 block">
          EXPERTISE
        </span>
      </div>

      <div className="max-w-5xl mx-auto w-full space-y-10 relative z-10">
        {/* Exhibition Header Placard */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-acid border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase tracking-wider text-charcoal rotate-[-1deg]">
            <Sparkles className="w-4 h-4 text-forest" />
            Two-Sided Learning Marketplace
          </div>

          <h1 className="text-3xl sm:text-5xl font-black font-display text-forest tracking-tight">
            Choose Your SkillSync Pathway
          </h1>

          <p className="font-body text-base text-charcoal/80">
            Whether you are sharing your craft with aspiring students or mastering a new discipline through hands-on masterclasses, choose your journey below.
          </p>
        </div>

        {/* Two Core Marketplace Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {/* OPTION 1: TEACH */}
          <div className="bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg rounded-2xl p-8 sm:p-10 flex flex-col justify-between hover:translate-x-[-2px] hover:translate-y-[-2px] transition duration-200 relative group">
            {/* Visual Accent Badge */}
            <div className="absolute -top-3.5 right-6 bg-tangerine text-white px-3.5 py-0.5 border-2 border-charcoal font-mono text-[11px] font-bold tracking-widest uppercase shadow-brutal-sm rotate-2">
              EXHIBITOR / INSTRUCTOR
            </div>

            <div className="space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-forest border-2 border-charcoal shadow-brutal-sm flex items-center justify-center text-acid group-hover:rotate-6 transition">
                <GraduationCap className="w-8 h-8 text-acid" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-widest font-bold text-tangerine bg-tangerine/10 px-2 py-0.5 border border-tangerine/30">
                    Pathway 01
                  </span>
                  <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">Role: Teach</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black font-display text-forest">
                  Share Your Knowledge
                </h2>
                <p className="font-body text-charcoal/80 leading-relaxed text-sm sm:text-base">
                  Turn your expertise into opportunities. Teach your skills, inspire learners and build your professional identity.
                </p>
              </div>

              {/* Highlights */}
              <div className="space-y-2.5 pt-2 border-t-2 border-charcoal/10 font-mono text-xs text-charcoal/90">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                  <span>Verified Instructor badge & official dossier</span>
                </div>
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-forest flex-shrink-0" />
                  <span>Host Free Demos & live video classes via Jitsi</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-forest flex-shrink-0" />
                  <span>Secure automated payouts & student enrollments</span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <Link
                to="/register/teacher"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-acid text-charcoal border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition font-mono font-black text-sm uppercase tracking-wider group/btn"
              >
                <span>Start Teaching</span>
                <ArrowRight className="w-4 h-4 text-forest group-hover/btn:translate-x-1 transition" />
              </Link>
            </div>
          </div>

          {/* OPTION 2: LEARN */}
          <div className="bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg rounded-2xl p-8 sm:p-10 flex flex-col justify-between hover:translate-x-[-2px] hover:translate-y-[-2px] transition duration-200 relative group">
            {/* Visual Accent Badge */}
            <div className="absolute -top-3.5 right-6 bg-lavender text-charcoal px-3.5 py-0.5 border-2 border-charcoal font-mono text-[11px] font-bold tracking-widest uppercase shadow-brutal-sm -rotate-2">
              LEARNER / STUDENT
            </div>

            <div className="space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-lavender border-2 border-charcoal shadow-brutal-sm flex items-center justify-center text-charcoal group-hover:-rotate-6 transition">
                <Compass className="w-8 h-8 text-forest" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-widest font-bold text-forest bg-forest/10 px-2 py-0.5 border border-forest/30">
                    Pathway 02
                  </span>
                  <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">Role: Learn</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black font-display text-forest">
                  Discover Your Potential
                </h2>
                <p className="font-body text-charcoal/80 leading-relaxed text-sm sm:text-base">
                  Explore new skills, connect with experienced instructors and learn something new.
                </p>
              </div>

              {/* Highlights */}
              <div className="space-y-2.5 pt-2 border-t-2 border-charcoal/10 font-mono text-xs text-charcoal/90">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-tangerine flex-shrink-0" />
                  <span>Free Demo Class before any payment or commitment</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                  <span>Personalized learning track matching your schedule</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-forest flex-shrink-0" />
                  <span>100% verified mentors & interactive video critiques</span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <Link
                to="/register/learner"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-forest text-acid border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] transition font-mono font-black text-sm uppercase tracking-wider group/btn"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4 text-acid group-hover/btn:translate-x-1 transition" />
              </Link>
            </div>
          </div>
        </div>

        {/* Returning Users Direct Login Section */}
        <div className="bg-[#FAF7F2] border-2 border-dashed border-charcoal/40 rounded-xl p-6 text-center max-w-xl mx-auto space-y-3 shadow-brutal-sm">
          <p className="text-xs font-mono uppercase tracking-widest text-charcoal/70 font-semibold">
            Already an active studio member?
          </p>
          <p className="text-sm font-body text-charcoal">
            Returning users log in directly to their existing dashboards without repeating registration.
          </p>
          <div className="pt-1">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gallery-canvas text-charcoal border-2 border-charcoal shadow-brutal-sm hover:shadow-brutal hover:bg-acid transition font-mono text-xs font-bold uppercase tracking-wider"
            >
              <LogIn className="w-4 h-4 text-forest" />
              Log In to Studio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
