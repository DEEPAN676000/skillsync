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
    <div className="bg-[#FFFFFF] p-5 border border-[#111111] space-y-6 rounded-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
        <div className="flex items-center gap-2 font-mono font-bold text-[#111111] text-xs sm:text-sm uppercase tracking-widest">
          <SlidersHorizontal className="w-4 h-4 text-[#8655FF]" /> FILTERS // INDEX
        </div>
        <button
          onClick={onReset}
          className="font-mono text-[11px] uppercase font-bold text-[#666666] hover:text-[#8655FF] flex items-center gap-1 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> CLEAR
        </button>
      </div>

      {/* Sort */}
      <div>
        <label className="block font-mono text-[11px] font-bold text-[#555555] uppercase tracking-widest mb-2">
          SORT ORDER
        </label>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full font-mono text-xs font-bold border border-[#E5E5E5] focus:border-[#111111] p-2.5 min-h-[42px] bg-[#F7F7F7] text-[#111111] outline-none rounded-none transition"
        >
          <option value="popular">MOST POPULAR</option>
          <option value="rating">HIGHEST RATED</option>
          <option value="newest">NEWEST DROPS</option>
          <option value="price_asc">PRICE: LOW TO HIGH</option>
          <option value="price_desc">PRICE: HIGH TO LOW</option>
        </select>
      </div>

      {/* Categories */}
      <div>
        <label className="block font-mono text-[11px] font-bold text-[#555555] uppercase tracking-widest mb-2">
          SKILL CATEGORY
        </label>
        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
          <button
            onClick={() => onSelectCategory('')}
            className={`w-full text-left px-3 py-2.5 font-mono text-xs uppercase font-bold transition border ${
              selectedCategory === ''
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#111111] border-transparent hover:bg-[#F7F7F7] hover:border-[#E5E5E5]'
            }`}
          >
            ALL CATEGORIES
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => onSelectCategory(cat._id)}
              className={`w-full text-left px-3 py-2.5 font-mono text-xs uppercase font-bold transition border flex items-center justify-between ${
                selectedCategory === cat._id
                  ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#111111] border-transparent hover:bg-[#F7F7F7] hover:border-[#E5E5E5]'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              {cat.courseCount !== undefined && (
                <span className={`text-[11px] ${selectedCategory === cat._id ? 'text-[#D7FF38]' : 'text-[#666666]'}`}>
                  [{cat.courseCount}]
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block font-mono text-[11px] font-bold text-[#555555] uppercase tracking-widest mb-2">
          SKILL LEVEL
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all', label: 'All Levels' },
            { id: 'beginner', label: 'Beginner' },
            { id: 'intermediate', label: 'Intermediate' },
            { id: 'advanced', label: 'Advanced' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onDifficultyChange(item.id)}
              className={`py-2.5 px-2 font-mono text-[11px] uppercase font-bold border transition rounded-none ${
                difficulty === item.id
                  ? 'bg-[#111111] text-[#D7FF38] border-[#111111]'
                  : 'bg-[#F7F7F7] border-[#E5E5E5] text-[#111111] hover:border-[#111111]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block font-mono text-[11px] font-bold text-[#555555] uppercase tracking-widest mb-2">
          PRICE RANGE (₹)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => onMinPriceChange(e.target.value)}
            className="w-full font-mono text-xs font-bold border border-[#E5E5E5] focus:border-[#111111] p-2.5 min-h-[42px] bg-[#F7F7F7] text-[#111111] outline-none rounded-none"
          />
          <span className="font-mono font-bold text-[#666666]">—</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(e.target.value)}
            className="w-full font-mono text-xs font-bold border border-[#E5E5E5] focus:border-[#111111] p-2.5 min-h-[42px] bg-[#F7F7F7] text-[#111111] outline-none rounded-none"
          />
        </div>
      </div>
    </div>
  );
};
