import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Sparkles, ArrowRight, Play, ShieldCheck, Users, Star, Award, Paintbrush, Palette, Compass, GraduationCap } from 'lucide-react';

export const Hero: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24 bg-cream border-b-2 border-ink">
      {/* Decorative Washi Tape Strips in corners */}
      <div className="hidden lg:block absolute top-16 left-8 rotate-[-6deg] z-10">
        <span className="px-3 py-1 font-mono text-xs font-bold text-ink bg-mustard border-2 border-ink shadow-brutal-sm inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-burgundy" /> CREATIVE ATELIER
        </span>
      </div>
      <div className="hidden lg:block absolute top-20 right-16 rotate-[4deg] z-10">
        <span className="px-3 py-1 font-mono text-xs font-bold text-softwhite bg-burgundy border-2 border-ink shadow-brutal-sm inline-flex items-center gap-1.5">
          ★ HANDMADE LEARNING
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Introduction & Search */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-softwhite border-2 border-ink shadow-brutal-sm text-xs font-mono font-bold uppercase tracking-widest text-ink">
              <span className="w-2.5 h-2.5 bg-terracotta rounded-full animate-pulse"></span>
              <span>CURATED ATELIER</span>
              <span className="text-ink/40">/</span>
              <span className="text-burgundy">OPEN EXHIBIT</span>
            </div>

            {/* Main Heading in Bungee solid color */}
            <div className="space-y-1">
              <h1 className="font-bungee text-4xl sm:text-6xl md:text-7xl text-ink tracking-tight leading-[1.05]">
                WHERE REAL TALENT MEETS PASSION.
              </h1>
            </div>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-ink/80 max-w-xl font-sans font-medium leading-relaxed">
              Step into an open creative studio. Connect with master craftsmen, artists, classical musicians, and indie makers for 1-on-1 studio sessions, live critiques, and masterclasses.
            </p>

            {/* Search form */}
            <form
              onSubmit={handleSearch}
              className="relative flex flex-col sm:flex-row items-stretch bg-softwhite border-2 border-ink shadow-brutal p-1.5 transition-all max-w-xl"
            >
              <div className="flex items-center pl-3 pr-2 text-ink">
                <Search className="w-5 h-5 text-burgundy" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search skills (e.g. Violin, Sourdough, React, Watercolor)..."
                className="w-full py-2.5 text-sm sm:text-base text-ink placeholder-ink/50 bg-transparent outline-none pr-3 font-sans font-medium"
              />
              <button
                type="submit"
                className="mt-2 sm:mt-0 px-6 py-3 bg-mustard hover:bg-mustard-hover text-ink font-mono font-bold text-xs uppercase tracking-wider border-2 border-ink shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] flex items-center justify-center gap-2 shrink-0 transition"
              >
                Find Atelier <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Direct Role CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register/learner"
                className="px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink bg-sage hover:bg-sage-hover border-2 border-ink shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition flex items-center gap-2"
              >
                <Compass className="w-4 h-4" />
                Take a Class
              </Link>
              <Link
                to="/register/teacher"
                className="px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-softwhite bg-terracotta hover:bg-terracotta-hover border-2 border-ink shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition flex items-center gap-2"
              >
                <GraduationCap className="w-4 h-4" />
                Teach a Class
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink bg-softwhite border-2 border-ink shadow-brutal-sm hover:bg-cream-dark transition"
              >
                <Palette className="w-4 h-4 text-burgundy" />
                Browse Gallery
              </Link>
            </div>

            {/* Trust Placards */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl">
              <div className="p-2.5 bg-softwhite border border-ink shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-ink-muted">Curated</p>
                <p className="text-xs font-bold text-burgundy">100% Verified Mentors</p>
              </div>
              <div className="p-2.5 bg-softwhite border border-ink shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-ink-muted">Sessions</p>
                <p className="text-xs font-bold text-burgundy">1-on-1 Studio Feedback</p>
              </div>
              <div className="p-2.5 bg-softwhite border border-ink shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-ink-muted">Pricing</p>
                <p className="text-xs font-bold text-burgundy">Pay Per Class</p>
              </div>
              <div className="p-2.5 bg-softwhite border border-ink shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-ink-muted">Trials</p>
                <p className="text-xs font-bold text-burgundy">Free Demo First</p>
              </div>
            </div>
          </div>

          {/* Right Column: Scrapbook Collage Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative w-full max-w-md mx-auto aspect-square sm:aspect-[4/5] flex items-center justify-center">
              {/* Back Card: Studio Drop */}
              <div className="absolute top-4 right-2 w-64 sm:w-72 p-3 bg-softwhite border-2 border-ink shadow-brutal-lg rotate-3 hover:rotate-1 transition-transform duration-300">
                <div className="relative h-44 overflow-hidden border border-ink mb-2">
                  <img
                    src="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&q=80&w=600"
                    alt="Expressive Studio Oil & Mixed Media"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 font-mono text-[9px] font-bold uppercase bg-mustard border border-ink text-ink">
                    STUDIO DROP
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-ink-muted">MEDIUM // OIL & INK</p>
                    <h4 className="font-sans font-bold text-xs text-ink">Dynamic Brushwork</h4>
                  </div>
                  <span className="font-mono text-xs font-bold text-terracotta">₹1,499</span>
                </div>
              </div>

              {/* Front Card: Feature Exhibit with Tape Sticker */}
              <div className="relative z-20 w-72 sm:w-80 p-3.5 bg-softwhite border-2 border-ink shadow-brutal-xl -rotate-2 hover:rotate-0 transition-transform duration-300">
                {/* Washi Masking Tape on top */}
                <div className="absolute -top-3.5 left-1/3 w-28 h-6 bg-sage border-l-2 border-r-2 border-dashed border-ink/40 -rotate-1 shadow-sm flex items-center justify-center">
                  <span className="font-mono text-[9px] font-bold tracking-widest text-ink uppercase">
                    FEATURED CLASS
                  </span>
                </div>

                <div className="relative h-56 overflow-hidden border-2 border-ink mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=800"
                    alt="Mastering the Violin"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                    <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-ink text-softwhite">
                      MASTERCLASS
                    </span>
                    <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-mustard text-ink border border-ink font-bold">
                      ★ 4.9 RATING
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-ink-muted">
                      EXHIBIT // ELENA ROSTOVA
                    </span>
                    <span className="font-mono font-bold text-sm text-burgundy">₹1,499</span>
                  </div>
                  <h3 className="font-sans font-bold text-base text-ink leading-snug">
                    Mastering the Violin: Posture to Expressive Vibrato
                  </h3>
                  <div className="pt-2 flex items-center justify-between border-t border-ink/10">
                    <span className="font-mono text-[10px] uppercase text-ink-muted">
                      Free Live Demo Available
                    </span>
                    <Link
                      to="/explore"
                      className="px-2.5 py-1 font-mono text-[10px] font-bold uppercase bg-sage text-ink border border-ink shadow-brutal-sm hover:bg-sage-hover"
                    >
                      View Piece →
                    </Link>
                  </div>
                </div>
              </div>

              {/* Floating Certified Stamp Badge */}
              <div className="absolute -bottom-5 -left-3 z-30 rotate-[-6deg] p-2.5 bg-terracotta border-2 border-ink shadow-brutal text-softwhite">
                <p className="font-mono text-[11px] font-bold uppercase leading-none">ARTIST</p>
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-mustard">VERIFIED 2026</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default Hero;
