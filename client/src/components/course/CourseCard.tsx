import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Clock, ShieldCheck, Sparkles, Tag, ArrowUpRight } from 'lucide-react';
import { Course } from '../../types/index.js';
import { StarRating } from '../common/StarRating.js';

interface CourseCardProps {
  course: Course;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const exhibitId = (course._id || '0000').slice(-4).toUpperCase();

  return (
    <div className="group relative bg-gallery-canvas border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-3px] hover:translate-y-[-3px] transition-all duration-200 flex flex-col justify-between overflow-hidden">
      {/* Top Gallery Mat Placard */}
      <div className="px-3.5 py-1.5 bg-gallery-mat border-b-2 border-charcoal flex items-center justify-between font-mono text-[10px] uppercase font-bold text-charcoal">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-tangerine rounded-full"></span>
          <span>EXHIBIT #{exhibitId}</span>
        </div>
        <span className="text-forest font-black">
          {course.category?.name || 'STUDIO PIECE'}
        </span>
      </div>

      {/* Artwork Canvas / Thumbnail */}
      <div className="relative aspect-[16/10] overflow-hidden border-b-2 border-charcoal bg-charcoal/5">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Difficulty Medium Tag */}
        <div className="absolute top-2.5 left-2.5">
          <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-gallery-canvas border border-charcoal text-charcoal shadow-brutal-sm">
            {course.difficulty?.replace('_', ' ') || 'ALL LEVELS'}
          </span>
        </div>

        {/* Studio Pass Price Tag */}
        <div className="absolute bottom-2.5 right-2.5">
          <span className="px-2.5 py-1 font-mono text-xs font-black uppercase bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm">
            {course.price === 0 ? 'FREE ENTRY' : `₹${course.price}`}
          </span>
        </div>
      </div>

      {/* Exhibition Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3 bg-gallery-canvas">
        <div>
          {/* Artist Signature & Profile */}
          <div className="flex items-center gap-2 mb-2">
            <img
              src={
                course.teacher?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
              }
              alt={course.teacher?.name}
              className="w-6 h-6 rounded-none border border-charcoal object-cover"
            />
            <span className="font-mono text-xs font-bold text-forest truncate uppercase tracking-wider">
              {course.teacher?.name || 'Resident Artist'}
            </span>
          </div>

          <h3 className="font-display font-black text-forest text-base leading-snug group-hover:text-tangerine transition line-clamp-2">
            <Link to={`/courses/${course.slug || course._id}`}>{course.title}</Link>
          </h3>

          <p className="font-sans text-xs text-charcoal/70 line-clamp-2 mt-1.5 leading-relaxed">
            {course.description}
          </p>

          <div className="mt-2.5 flex items-center justify-between text-xs pt-1">
            <StarRating rating={course.rating || 5.0} reviewsCount={course.numReviews} size="sm" />
          </div>
        </div>

        {/* Gallery Placard Footer */}
        <div className="pt-3 border-t-2 border-charcoal/15 flex items-center justify-between font-mono text-[10px] uppercase font-bold text-charcoal/75">
          <div className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-forest" />
            <span>{course.lessonsCount || 1} LESSONS</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-forest" />
            <span>{Math.max(1, Math.round((course.durationMinutes || 60) / 60))} HRS</span>
          </div>
          <Link
            to={`/courses/${course.slug || course._id}`}
            className="flex items-center gap-0.5 text-forest hover:text-tangerine font-black"
          >
            PASS <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};
