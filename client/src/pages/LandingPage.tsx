import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import { Hero } from '../components/home/Hero.js';
import { CategorySlider } from '../components/home/CategorySlider.js';
import { FeaturedTeachers } from '../components/home/FeaturedTeachers.js';
import { TrendingCourses } from '../components/home/TrendingCourses.js';
import { HowItWorks } from '../components/home/HowItWorks.js';
import { Testimonials } from '../components/home/Testimonials.js';
import { Category, Course, TeacherProfile } from '../types/index.js';
import { Link } from 'react-router-dom';
import { Paintbrush, ArrowRight, Flame, Sparkles } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, teachRes, courseRes] = await Promise.all([
          API.get('/categories'),
          API.get('/teachers?limit=4'),
          API.get('/courses?limit=4&sort=popular'),
        ]);

        if (catRes.data.success) setCategories(catRes.data.data);
        if (teachRes.data.success) setTeachers(teachRes.data.data);
        if (courseRes.data.success) setCourses(courseRes.data.data);
      } catch (err) {
        console.error('Error fetching landing data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gallery">
      <Hero />
      <CategorySlider categories={categories} />
      <TrendingCourses courses={courses} />
      <FeaturedTeachers teachers={teachers} />
      <HowItWorks />
      <Testimonials />

      {/* Bottom Gallery Entrance & Manifesto Banner */}
      <section className="py-20 bg-forest text-gallery-canvas text-center relative overflow-hidden border-b-4 border-charcoal">
        <div className="absolute top-0 right-0 w-96 h-96 bg-acid/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-tangerine/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          <div className="w-14 h-14 bg-acid border-2 border-charcoal shadow-brutal flex items-center justify-center mx-auto text-charcoal rotate-3">
            <Paintbrush className="w-7 h-7 text-forest" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gallery-canvas text-charcoal font-mono text-xs font-bold uppercase tracking-widest border border-charcoal shadow-brutal-sm">
            <Flame className="w-3.5 h-3.5 text-tangerine" /> JOIN THE CONTEMPORARY COLLECTIVE
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black font-display text-white tracking-tight leading-tight">
            CLAIM YOUR PASS TO THE CREATIVE ATELIER
          </h2>
          <p className="font-sans text-gallery-canvas/80 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Join thousands of master craftsmen, musicians, and eager apprentices. Learn without limits, monetize your unique talent, and make your mark.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-acid hover:bg-acid-hover border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition"
            >
              Get Studio Pass Now →
            </Link>
            <Link
              to="/register?role=teacher"
              className="px-8 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-white bg-tangerine hover:bg-tangerine-hover border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition"
            >
              Exhibit Your Craft
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
