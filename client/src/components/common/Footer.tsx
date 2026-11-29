import React from 'react';
import { Link } from 'react-router-dom';
import { Paintbrush, Heart, Mail, Shield, CheckCircle, Palette, Flame, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-forest text-gallery-canvas pt-16 pb-12 border-t-4 border-charcoal relative overflow-hidden">
      {/* Background Graffiti Tag Watermark */}
      <div className="absolute right-4 -bottom-10 pointer-events-none select-none opacity-5 font-graffiti text-9xl text-acid">
        SKILLSYNC
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b-2 border-charcoal/30">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-acid border-2 border-charcoal shadow-brutal-sm flex items-center justify-center text-charcoal">
                <Paintbrush className="w-5 h-5 text-forest" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black font-display text-white tracking-tight">
                  SKILL<span className="text-acid">SYNC</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-tangerine text-white border border-charcoal font-bold">
                  ATELIER
                </span>
              </div>
            </Link>
            <p className="font-sans text-gallery-canvas/80 text-sm max-w-sm leading-relaxed">
              "Discover Skills. Share Talent. Grow Together."
              SkillSync is an open contemporary creative atelier connecting master craftsmen, street artists, and musicians with passionate apprentices worldwide.
            </p>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-acid">
              <span className="flex items-center gap-1 bg-charcoal/40 px-2 py-1 border border-charcoal">
                <Shield className="w-3.5 h-3.5 text-acid" /> VERIFIED CREATIVES
              </span>
              <span className="flex items-center gap-1 bg-charcoal/40 px-2 py-1 border border-charcoal">
                <CheckCircle className="w-3.5 h-3.5 text-tangerine" /> DIRECT ATELIER PASSES
              </span>
            </div>
          </div>

          {/* Explore Skills */}
          <div>
            <h4 className="font-mono text-xs font-bold text-acid uppercase tracking-wider mb-4 border-b border-acid/20 pb-1">
              Curated Mediums
            </h4>
            <ul className="space-y-2 font-mono text-xs text-gallery-canvas/80">
              <li>
                <Link to="/explore?category=Music" className="hover:text-acid transition">
                  → Sonic & Violin Ateliers
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Programming" className="hover:text-acid transition">
                  → Creative Code & Web Architecture
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Dance" className="hover:text-acid transition">
                  → Expressive Dance & Movement
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Cooking" className="hover:text-acid transition">
                  → Artisanal Baking & Culinary
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Fitness" className="hover:text-acid transition">
                  → Somatic & Martial Discipline
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-mono text-xs font-bold text-acid uppercase tracking-wider mb-4 border-b border-acid/20 pb-1">
              Gallery Wings
            </h4>
            <ul className="space-y-2 font-mono text-xs text-gallery-canvas/80">
              <li>
                <Link to="/explore" className="hover:text-acid transition">
                  → The Gallery Wall
                </Link>
              </li>
              <li>
                <Link to="/teachers" className="hover:text-acid transition">
                  → Resident Master Artists
                </Link>
              </li>
              <li>
                <Link to="/showcase" className="hover:text-acid transition">
                  → Graffiti Wall Process Reels
                </Link>
              </li>
              <li>
                <Link to="/live" className="hover:text-acid transition">
                  → Live Studio Masterclasses
                </Link>
              </li>
              <li>
                <Link to="/dashboard/learner" className="hover:text-acid transition">
                  → Apprentice Studio Pass
                </Link>
              </li>
            </ul>
          </div>

          {/* Teacher Program */}
          <div>
            <h4 className="font-mono text-xs font-bold text-acid uppercase tracking-wider mb-4 border-b border-acid/20 pb-1">
              For Artists
            </h4>
            <p className="font-sans text-xs text-gallery-canvas/80 leading-relaxed mb-4">
              Monetize your creative mastery with zero physical studio overhead. Host 1-on-1 critiques and live video classes.
            </p>
            <Link
              to="/register?role=teacher"
              className="inline-block px-4 py-2 font-mono text-xs font-bold uppercase bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition"
            >
              Exhibit Your Craft →
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-gallery-canvas/60">
          <p>© {new Date().getFullYear()} SkillSync Contemporary Atelier. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-acid font-bold">#STREETART</span>
            <span className="text-tangerine font-bold">#CREATIVESTUDIO</span>
            <span className="text-lavender font-bold">#RAWEXPRESSION</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
