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

      {/* Bottom Community CTA Banner */}
      <section className="py-20 bg-burgundy text-softwhite text-center relative overflow-hidden border-b-2 border-ink">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          <div className="w-14 h-14 bg-mustard border-2 border-ink rounded-2xl shadow-brutal flex items-center justify-center mx-auto text-ink rotate-3">
            <Paintbrush className="w-7 h-7 text-burgundy" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-softwhite text-forest font-sans text-xs font-bold rounded-full border border-ink shadow-brutal-sm">
            <Flame className="w-3.5 h-3.5 text-terracotta" /> Join SkillSync
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-softwhite tracking-tight leading-tight">
            Learn a skill or teach online
          </h2>
          <p className="font-sans text-softwhite/85 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Try a free online demo class with a teacher, or start sharing your skills with students.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register/learner"
              className="px-8 py-3.5 rounded-xl font-sans text-sm font-bold text-softwhite bg-forest hover:bg-forest-dark border-2 border-ink shadow-brutal transition"
            >
              Take a Class →
            </Link>
            <Link
              to="/register/teacher"
              className="px-8 py-3.5 rounded-xl font-sans text-sm font-bold text-softwhite bg-terracotta hover:bg-terracotta-hover border-2 border-ink shadow-brutal transition"
            >
              Teach a Class →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
