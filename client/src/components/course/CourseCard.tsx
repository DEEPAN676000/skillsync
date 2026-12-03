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
    <div className="group relative bg-[#FFFFFF] border border-[#111111] flex flex-col justify-between overflow-hidden rounded-none transition-colors hover:border-[#8655FF]">
      {/* Top Technical Placard */}
      <div className="px-4 py-2.5 bg-[#F7F7F7] border-b border-[#E5E5E5] flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest text-[#111111]">
        <div className="flex items-center gap-2 shrink-0">
          <span className="w-2 h-2 bg-[#D7FF38] border border-[#111111]" />
          <span>CRS_{exhibitId}</span>
        </div>
        <span className="text-[#666666] font-bold truncate">
          {course.category?.name || 'COURSE'}
        </span>
      </div>

      {/* Course Thumbnail */}
      <div className="relative aspect-[16/10] overflow-hidden border-b border-[#E5E5E5] bg-[#F7F7F7]">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover grayscale contrast-110 group-hover:grayscale-0 transition-all duration-300"
        />

        {/* Difficulty Tag */}
        <div className="absolute top-2.5 left-2.5">
          <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest bg-[#FFFFFF] border border-[#111111] text-[#111111]">
            {course.difficulty?.replace('_', ' ') || 'ALL LEVELS'}
          </span>
        </div>

        {/* Price Tag */}
        <div className="absolute bottom-2.5 right-2.5">
          <span className="px-2.5 py-1 font-mono text-xs font-bold uppercase bg-[#D7FF38] text-[#111111] border border-[#111111]">
            {course.price === 0 ? 'FREE' : `₹${course.price}`}
          </span>
        </div>
      </div>

      {/* Course Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 bg-[#FFFFFF]">
        <div>
          {/* Teacher */}
          <div className="flex items-center gap-2.5 mb-2.5">
            <img
              src={
                course.teacher?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
              }
              alt={course.teacher?.name}
              className="w-6 h-6 rounded-none border border-[#111111] object-cover grayscale"
            />
            <span className="font-mono text-xs font-bold text-[#666666] truncate uppercase tracking-widest">
              {course.teacher?.name || 'Teacher'}
            </span>
          </div>

          <h3 className="font-anton text-xl text-[#111111] uppercase tracking-tight leading-snug group-hover:text-[#8655FF] transition-colors line-clamp-2">
            <Link to={`/courses/${course.slug || course._id}`}>{course.title}</Link>
          </h3>

          <p className="font-sans text-sm text-[#555555] line-clamp-2 mt-2 leading-relaxed">
            {course.description}
          </p>

          <div className="mt-3 flex items-center justify-between text-xs pt-1">
            <StarRating rating={course.rating || 5.0} reviewsCount={course.numReviews} size="sm" />
          </div>
        </div>

        {/* Card Footer */}
        <div className="pt-3.5 border-t border-[#E5E5E5] flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#666666]">
          <div className="flex items-center gap-1.5 text-[#111111]">
            <BookOpen className="w-3.5 h-3.5 text-[#8655FF]" />
            <span>{course.lessonsCount || 1} LESSONS</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#111111]">
            <Clock className="w-3.5 h-3.5 text-[#8655FF]" />
            <span>{Math.max(1, Math.round((course.durationMinutes || 60) / 60))} HRS</span>
          </div>
          <Link
            to={`/courses/${course.slug || course._id}`}
            className="flex items-center gap-1 text-[#8655FF] hover:text-[#111111] font-bold"
          >
            OPEN <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
