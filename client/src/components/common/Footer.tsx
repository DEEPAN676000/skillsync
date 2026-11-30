import React from 'react';
import { Link } from 'react-router-dom';
import { Paintbrush, Shield, CheckCircle, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-burgundy text-softwhite pt-16 pb-12 border-t-2 border-ink relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b-2 border-softwhite/20">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-mustard border-2 border-ink shadow-brutal-sm flex items-center justify-center text-ink">
                <Paintbrush className="w-5 h-5 text-burgundy" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bungee text-2xl text-softwhite tracking-tight">
                  SKILLSYNC
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-mustard text-ink border border-ink font-bold">
                  ATELIER
                </span>
              </div>
            </Link>
            <p className="font-sans text-softwhite/80 text-sm max-w-sm leading-relaxed">
              SkillSync connects learners with skilled teachers worldwide. Learn hands-on crafts, share what you know, and grow together in our creative atelier.
            </p>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <span className="flex items-center gap-1 bg-burgundy-dark px-2.5 py-1 border border-softwhite/30 text-mustard">
                <Shield className="w-3.5 h-3.5 text-mustard" /> VERIFIED TEACHERS
              </span>
              <span className="flex items-center gap-1 bg-burgundy-dark px-2.5 py-1 border border-softwhite/30 text-sage">
                <CheckCircle className="w-3.5 h-3.5 text-sage" /> FREE DEMO PASSES
              </span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-mono text-xs font-bold text-mustard uppercase tracking-wider mb-4 border-b border-mustard/30 pb-1">
              Categories
            </h4>
            <ul className="space-y-2 font-mono text-xs text-softwhite/80">
              <li>
                <Link to="/explore?category=Music" className="hover:text-mustard transition">
                  → Music & Instruments
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Programming" className="hover:text-mustard transition">
                  → Coding & Tech
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Dance" className="hover:text-mustard transition">
                  → Dance & Movement
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Cooking" className="hover:text-mustard transition">
                  → Cooking & Baking
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-mustard transition">
                  → Visual & Fine Arts
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="font-mono text-xs font-bold text-mustard uppercase tracking-wider mb-4 border-b border-mustard/30 pb-1">
              Atelier Links
            </h4>
            <ul className="space-y-2 font-mono text-xs text-softwhite/80">
              <li>
                <Link to="/explore" className="hover:text-mustard transition">
                  → The Gallery
                </Link>
              </li>
              <li>
                <Link to="/teachers" className="hover:text-mustard transition">
                  → Resident Artists
                </Link>
              </li>
              <li>
                <Link to="/showcase" className="hover:text-mustard transition">
                  → Graffiti Wall
                </Link>
              </li>
              <li>
                <Link to="/live" className="hover:text-mustard transition">
                  → Live Ateliers
                </Link>
              </li>
              <li>
                <Link to="/join" className="hover:text-mustard transition">
                  → Choose Your Path
                </Link>
              </li>
            </ul>
          </div>

          {/* Start Teaching CTA */}
          <div>
            <h4 className="font-mono text-xs font-bold text-mustard uppercase tracking-wider mb-4 border-b border-mustard/30 pb-1">
              Teach With Us
            </h4>
            <p className="font-sans text-xs text-softwhite/80 leading-relaxed mb-4">
              Share your craft, mentor apprentices online, and earn direct income with your own atelier schedule.
            </p>
            <Link
              to="/register/teacher"
              className="inline-block px-4 py-2 font-mono text-xs font-bold uppercase bg-terracotta text-softwhite border-2 border-ink shadow-brutal-sm hover:bg-terracotta-hover transition"
            >
              Start Teaching →
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-softwhite/60">
          <p>© {new Date().getFullYear()} SkillSync Atelier. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-mustard font-bold">#CREATIVE_STUDIO</span>
            <span className="text-sage font-bold">#HANDMADE_LEARNING</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
