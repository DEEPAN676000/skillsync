import React from 'react';
import { Filter, RotateCcw, Palette, SlidersHorizontal } from 'lucide-react';
import { Category } from '../../types/index.js';

interface CourseFiltersProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (val: string) => void;
  onMaxPriceChange: (val: string) => void;
  difficulty: string;
  onDifficultyChange: (val: string) => void;
  rating: string;
  onRatingChange: (val: string) => void;
  sort: string;
  onSortChange: (val: string) => void;
  onReset: () => void;
}

export const CourseFilters: React.FC<CourseFiltersProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  difficulty,
  onDifficultyChange,
  rating,
  onRatingChange,
  sort,
  onSortChange,
  onReset,
}) => {
  return (
    <div className="bg-gallery-canvas p-5 border-2 border-charcoal shadow-brutal space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b-2 border-charcoal">
        <div className="flex items-center gap-2 font-display font-black text-forest text-sm uppercase tracking-wider">
          <SlidersHorizontal className="w-4 h-4 text-tangerine" /> Curatorial Filter
        </div>
        <button
          onClick={onReset}
          className="font-mono text-[10px] uppercase font-bold text-charcoal/70 hover:text-tangerine flex items-center gap-1 transition"
        >
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>

      {/* Sort By Curator Order */}
      <div>
        <label className="block font-mono text-[10px] font-bold text-charcoal uppercase tracking-widest mb-1.5">
          Curator Order
        </label>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full font-mono text-xs font-bold border-2 border-charcoal p-2.5 bg-gallery text-charcoal outline-none shadow-brutal-sm focus:bg-acid transition"
        >
          <option value="popular">Most Acquired (Popular)</option>
          <option value="rating">Highest Critical Rating</option>
          <option value="newest">Fresh Studio Drops (New)</option>
          <option value="price_asc">Acquisition: Low to High</option>
          <option value="price_desc">Acquisition: High to Low</option>
        </select>
      </div>

      {/* Gallery Wings / Mediums */}
      <div>
        <label className="block font-mono text-[10px] font-bold text-charcoal uppercase tracking-widest mb-1.5">
          Artistic Medium / Wing
        </label>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          <button
            onClick={() => onSelectCategory('')}
            className={`w-full text-left px-3 py-1.5 font-mono text-xs uppercase font-bold transition border border-transparent ${
              selectedCategory === ''
                ? 'bg-acid text-charcoal border-charcoal shadow-brutal-sm'
                : 'text-charcoal hover:bg-gallery-mat'
            }`}
          >
            All Gallery Wings
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => onSelectCategory(cat._id)}
              className={`w-full text-left px-3 py-1.5 font-mono text-xs uppercase font-bold transition border border-transparent flex items-center justify-between ${
                selectedCategory === cat._id
                  ? 'bg-acid text-charcoal border-charcoal shadow-brutal-sm'
                  : 'text-charcoal/80 hover:bg-gallery-mat'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              {cat.courseCount !== undefined && (
                <span className="text-[10px] text-charcoal/50">#{cat.courseCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Mastery Level */}
      <div>
        <label className="block font-mono text-[10px] font-bold text-charcoal uppercase tracking-widest mb-1.5">
          Atelier Level
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all', label: 'All Levels' },
            { id: 'beginner', label: 'Apprentice' },
            { id: 'intermediate', label: 'Practitioner' },
            { id: 'advanced', label: 'Master' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onDifficultyChange(item.id)}
              className={`py-1.5 px-2 font-mono text-[10px] uppercase font-bold border transition ${
                difficulty === item.id
                  ? 'bg-tangerine text-white border-charcoal shadow-brutal-sm'
                  : 'bg-gallery border-charcoal/30 text-charcoal hover:border-charcoal'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Acquisition Price Range */}
      <div>
        <label className="block font-mono text-[10px] font-bold text-charcoal uppercase tracking-widest mb-1.5">
          Acquisition Range (₹)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => onMinPriceChange(e.target.value)}
            className="w-full font-mono text-xs font-bold border-2 border-charcoal p-2 bg-gallery text-charcoal outline-none shadow-brutal-sm"
          />
          <span className="font-mono font-bold text-charcoal">—</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(e.target.value)}
            className="w-full font-mono text-xs font-bold border-2 border-charcoal p-2 bg-gallery text-charcoal outline-none shadow-brutal-sm"
          />
        </div>
      </div>
    </div>
  );
};
