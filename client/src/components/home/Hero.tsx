import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Sparkles, ArrowRight, Play, ShieldCheck, Users, Star, Award, Paintbrush, Palette, Stamp, Flame } from 'lucide-react';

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
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24 bg-gallery border-b-2 border-charcoal">
      {/* Abstract Graffiti & Studio Splatters in background */}
      <div className="absolute top-12 left-10 w-64 h-64 bg-acid/20 rounded-full blur-2xl pointer-events-none -z-0" />
      <div className="absolute top-32 right-12 w-80 h-80 bg-tangerine/15 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-10 left-1/3 w-72 h-72 bg-lavender/30 rounded-full blur-2xl pointer-events-none -z-0" />

      {/* Floating graffiti stickers & hand-drawn marks */}
      <div className="hidden lg:block absolute top-20 left-8 rotate-[-12deg] z-10">
        <span className="px-3 py-1 font-graffiti text-sm text-charcoal bg-acid border-2 border-charcoal shadow-brutal inline-flex items-center gap-1.5">
          <Flame className="w-4 h-4 text-tangerine" /> LIVE ATELIER
        </span>
      </div>
      <div className="hidden lg:block absolute top-28 right-16 rotate-[8deg] z-10">
        <span className="px-3 py-1 font-mono text-xs font-bold text-white bg-forest border-2 border-charcoal shadow-brutal inline-flex items-center gap-1">
          ★ ZERO MAINSTREAM BULLSH*T
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Manifesto & Search */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Museum Exhibition Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gallery-canvas border-2 border-charcoal shadow-brutal-sm text-xs font-mono font-bold uppercase tracking-widest text-charcoal">
              <span className="w-2.5 h-2.5 bg-tangerine rounded-full animate-pulse"></span>
              <span>CURATED ATELIER NO. 2026</span>
              <span className="text-charcoal/40">/</span>
              <span className="text-forest">OPEN EXHIBIT</span>
            </div>

            {/* Main Manifesto Heading with Graffiti Clash */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black font-display text-forest tracking-tighter leading-[0.98]">
              WHERE REAL <br />
              <span className="inline-block relative">
                <span className="text-charcoal relative z-10">TALENT</span>
                <span className="absolute -bottom-1 -left-2 -right-2 h-5 bg-acid -rotate-1 -z-0"></span>
              </span>{' '}
              MEETS <br />
              <span className="font-graffiti text-tangerine tracking-normal inline-block transform hover:scale-105 transition -rotate-2">
                EXPRESSION.
              </span>
            </h1>

            {/* Subtitle with Gallery Curator Voice */}
            <p className="text-base sm:text-lg text-charcoal/80 max-w-xl font-medium leading-relaxed">
              Step past generic courses into an open creative studio. Connect with master craftsmen, street artists, classical violinists, and indie makers for 1-on-1 studio sessions, live critiques, and masterclasses.
            </p>

            {/* Neo-Brutalist Gallery Search */}
            <form
              onSubmit={handleSearch}
              className="relative flex flex-col sm:flex-row items-stretch bg-gallery-canvas border-2 border-charcoal shadow-brutal p-1.5 transition-all max-w-xl"
            >
              <div className="flex items-center pl-3 pr-2 text-charcoal">
                <Search className="w-5 h-5 text-forest" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search skills (e.g. Street Murals, Expressive Violin, Sourdough, React)..."
                className="w-full py-2.5 text-sm sm:text-base text-charcoal placeholder-charcoal/50 bg-transparent outline-none pr-3 font-sans font-medium"
              />
              <button
                type="submit"
                className="mt-2 sm:mt-0 px-6 py-3 bg-acid hover:bg-acid-hover text-charcoal font-mono font-bold text-xs uppercase tracking-wider border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] flex items-center justify-center gap-2 shrink-0 transition"
              >
                Find Atelier <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Gallery CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/explore"
                className="px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-acid border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition"
              >
                🖼️ Explore The Gallery
              </Link>
              <Link
                to="/register?role=teacher"
                className="px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-rose border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition"
              >
                🧑‍🎨 Open Your Studio
              </Link>
              <Link
                to="/showcase"
                className="inline-flex items-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-gallery-canvas border-2 border-charcoal shadow-brutal-sm hover:bg-lavender transition"
              >
                <Play className="w-3.5 h-3.5 fill-charcoal" />
                Graffiti Wall Reels
              </Link>
            </div>

            {/* Gallery Trust Placards */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl">
              <div className="p-2.5 bg-gallery-canvas border border-charcoal shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-charcoal/60">Curated</p>
                <p className="text-xs font-bold text-forest">100% Verified Mentors</p>
              </div>
              <div className="p-2.5 bg-gallery-canvas border border-charcoal shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-charcoal/60">Sessions</p>
                <p className="text-xs font-bold text-forest">1-on-1 Studio Critiques</p>
              </div>
              <div className="p-2.5 bg-gallery-canvas border border-charcoal shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-charcoal/60">Pricing</p>
                <p className="text-xs font-bold text-forest">Pay per Exhibit</p>
              </div>
              <div className="p-2.5 bg-gallery-canvas border border-charcoal shadow-brutal-sm">
                <p className="text-[10px] font-mono uppercase text-charcoal/60">Quality</p>
                <p className="text-xs font-bold text-forest">Zero Fluff Workshops</p>
              </div>
            </div>
          </div>

          {/* Right Column: Collage of Overlapping Artwork Exhibits */}
          <div className="lg:col-span-5 relative">
            <div className="relative w-full max-w-md mx-auto aspect-square sm:aspect-[4/5] flex items-center justify-center">
              {/* Back Card: Studio Exhibit #02 */}
              <div className="absolute top-4 right-2 w-64 sm:w-72 p-3 bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg rotate-6 hover:rotate-2 transition-transform duration-300">
                <div className="relative h-44 overflow-hidden border border-charcoal mb-2">
                  <img
                    src="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&q=80&w=600"
                    alt="Expressive Studio Oil & Mixed Media"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 font-mono text-[9px] font-bold uppercase bg-acid border border-charcoal text-charcoal">
                    STUDIO DROP
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-charcoal/70">MEDIUM // OIL & INK</p>
                    <h4 className="font-display font-black text-xs text-forest">Dynamic Brushwork</h4>
                  </div>
                  <span className="font-mono text-xs font-bold text-tangerine">₹1,499</span>
                </div>
              </div>

              {/* Front Card: Feature Exhibit #01 (Tape Sticker Effect) */}
              <div className="relative z-20 w-72 sm:w-80 p-3 bg-gallery-canvas border-2 border-charcoal shadow-brutal-xl -rotate-3 hover:rotate-0 transition-transform duration-300">
                {/* Yellow Masking Tape on top */}
                <div className="absolute -top-3.5 left-1/3 w-28 h-7 bg-acid/90 border-l-2 border-r-2 border-dashed border-charcoal/40 rotate-1 shadow-sm flex items-center justify-center">
                  <span className="font-mono text-[9px] font-bold tracking-widest text-charcoal uppercase">
                    FEATURED ATELIER
                  </span>
                </div>

                <div className="relative h-56 overflow-hidden border-2 border-charcoal mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=800"
                    alt="Mastering the Violin"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                    <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-charcoal text-white">
                      MASTERCLASS
                    </span>
                    <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-tangerine text-white border border-charcoal">
                      ★ 4.9 RATING
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-charcoal/70">
                      EXHIBIT #402 // ELENA ROSTOVA
                    </span>
                    <span className="font-mono font-bold text-sm text-forest">₹1,499</span>
                  </div>
                  <h3 className="font-display font-black text-base text-forest leading-snug">
                    Mastering the Violin: From First Note to Expressive Vibrato
                  </h3>
                  <div className="pt-2 flex items-center justify-between border-t border-charcoal/20">
                    <span className="font-mono text-[10px] uppercase text-charcoal/80">
                      24 Lessons • 2 Live Clinics
                    </span>
                    <Link
                      to="/courses/crs_violin"
                      className="px-2.5 py-1 font-mono text-[10px] font-bold uppercase bg-acid text-charcoal border border-charcoal shadow-brutal-sm hover:bg-acid-hover"
                    >
                      View Piece →
                    </Link>
                  </div>
                </div>
              </div>

              {/* Floating Graffiti Stamp Badge */}
              <div className="absolute -bottom-6 -left-4 z-30 rotate-[-10deg] p-3 bg-tangerine border-2 border-charcoal shadow-brutal text-white">
                <p className="font-graffiti text-sm uppercase leading-none">ARTIST</p>
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest">CERTIFIED 2026</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
