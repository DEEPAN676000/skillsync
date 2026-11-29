import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Eye, Flame } from 'lucide-react';
import { Course } from '../../types/index.js';
import { CourseCard } from '../course/CourseCard.js';

interface TrendingCoursesProps {
  courses: Course[];
}

export const TrendingCourses: React.FC<TrendingCoursesProps> = ({ courses }) => {
  return (
    <section className="py-20 bg-gallery border-b-2 border-charcoal relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b-2 border-charcoal/20">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-tangerine text-white font-mono text-xs font-bold uppercase tracking-wider mb-2 border border-charcoal shadow-brutal-sm">
              <Flame className="w-3.5 h-3.5 text-acid" />
              SALON EXHIBITION // CURATORIAL DROPS
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display text-forest tracking-tight">
              FEATURED ARTWORKS & MASTER ATELIERS
            </h2>
            <p className="font-mono text-xs uppercase text-charcoal/70 tracking-wider mt-1.5 max-w-xl">
              Complete creative masterclasses with hands-on studio tasks, critique loops, and acquisition passes.
            </p>
          </div>
          <Link
            to="/explore"
            className="mt-4 md:mt-0 inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-acid hover:bg-acid-hover border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition"
          >
            Explore The Whole Gallery <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Gallery Wall Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {courses.slice(0, 4).map((course) => (
            <CourseCard key={course._id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
};
