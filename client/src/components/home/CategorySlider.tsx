import React from 'react';
import { Link } from 'react-router-dom';
import {
  Music,
  Activity,
  Code,
  Camera,
  Palette,
  Utensils,
  Flame,
  Globe,
  Scissors,
  ArrowRight,
  Layers,
} from 'lucide-react';

interface CategorySliderProps {
  categories: any[];
}

const iconMap: Record<string, React.ReactNode> = {
  Music: <Music className="w-5 h-5 text-charcoal" />,
  Dance: <Activity className="w-5 h-5 text-charcoal" />,
  Programming: <Code className="w-5 h-5 text-charcoal" />,
  Photography: <Camera className="w-5 h-5 text-charcoal" />,
  'Drawing and Painting': <Palette className="w-5 h-5 text-charcoal" />,
  Cooking: <Utensils className="w-5 h-5 text-charcoal" />,
  Fitness: <Flame className="w-5 h-5 text-charcoal" />,
  'Language Learning': <Globe className="w-5 h-5 text-charcoal" />,
  'Arts and Crafts': <Scissors className="w-5 h-5 text-charcoal" />,
};

const badgeColors = [
  'bg-acid text-charcoal',
  'bg-tangerine text-white',
  'bg-lavender text-charcoal',
  'bg-rose text-charcoal',
  'bg-gallery-mat text-charcoal',
];

export const CategorySlider: React.FC<CategorySliderProps> = ({ categories }) => {
  return (
    <section className="py-16 bg-gallery border-b-2 border-charcoal">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b-2 border-charcoal/20">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-forest text-acid font-mono text-[10px] font-bold uppercase tracking-widest mb-2 border border-charcoal">
              <Layers className="w-3 h-3" />
              GALLERY WINGS // SECTORS
            </div>
            <h2 className="text-3xl sm:text-4xl font-black font-display text-forest tracking-tight">
              CURATED DISCIPLINES & MEDIUMS
            </h2>
            <p className="font-mono text-xs text-charcoal/70 uppercase tracking-wider mt-1">
              Select an exhibition sector to explore resident artists and live masterclasses
            </p>
          </div>
          <Link
            to="/explore"
            className="mt-4 md:mt-0 inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-charcoal hover:text-tangerine border-b-2 border-charcoal pb-0.5 transition"
          >
            Enter Full Gallery Archive <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, idx) => {
            const colorClass = badgeColors[idx % badgeColors.length];
            return (
              <Link
                key={cat._id}
                to={`/explore?category=${cat._id}`}
                className="group relative p-5 bg-gallery-canvas border-2 border-charcoal shadow-brutal hover:translate-x-[-3px] hover:translate-y-[-3px] hover:shadow-brutal-lg transition-all duration-200 flex flex-col justify-between"
              >
                {/* Sector Number Stamp */}
                <span className="absolute top-2 right-2 font-mono text-[9px] font-bold text-charcoal/40 tracking-widest">
                  WING #{String(idx + 1).padStart(2, '0')}
                </span>

                <div>
                  <div className={`w-11 h-11 border-2 border-charcoal shadow-brutal-sm flex items-center justify-center mb-3 group-hover:scale-105 transition ${colorClass}`}>
                    {iconMap[cat.name] || <Palette className="w-5 h-5 text-charcoal" />}
                  </div>
                  <h3 className="font-display font-black text-forest text-base leading-snug group-hover:text-tangerine transition">
                    {cat.name}
                  </h3>
                  <p className="font-sans text-xs text-charcoal/70 mt-1.5 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-charcoal/15 flex items-center justify-between font-mono text-[10px] uppercase font-bold text-charcoal/80">
                  <span>{cat.courseCount || 1} Exhibits</span>
                  <span className="text-forest group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
