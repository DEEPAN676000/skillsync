import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Star, ArrowRight, Video, Calendar, Sparkles, UserCheck, Palette } from 'lucide-react';
import { TeacherProfile } from '../../types/index.js';
import { Badge } from '../common/Badge.js';
import { StarRating } from '../common/StarRating.js';

interface FeaturedTeachersProps {
  teachers: TeacherProfile[];
}

export const FeaturedTeachers: React.FC<FeaturedTeachersProps> = ({ teachers }) => {
  return (
    <section className="py-20 bg-gallery border-b-2 border-charcoal">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b-2 border-charcoal/20">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-forest text-acid font-mono text-xs font-bold uppercase tracking-wider mb-2 border border-charcoal shadow-brutal-sm">
              <UserCheck className="w-3.5 h-3.5" /> RESIDENT ATELIER ARTISTS // 2026 ROSTER
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display text-forest tracking-tight">
              MASTER CRAFTSMEN & CREATIVE RESIDENTS
            </h2>
            <p className="font-mono text-xs uppercase text-charcoal/70 tracking-wider mt-1.5 max-w-xl">
              Learn directly in 1-on-1 ateliers from verified musicians, physical sculptors, and expressive designers.
            </p>
          </div>
          <Link
            to="/teachers"
            className="mt-4 md:mt-0 inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-rose hover:bg-rose-hover border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition"
          >
            Meet All Residents <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {teachers.slice(0, 4).map((profile) => (
            <div
              key={profile._id}
              className="bg-gallery-canvas border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-3px] hover:translate-y-[-3px] transition-all duration-200 flex flex-col justify-between overflow-hidden"
            >
              {/* Studio Resident Top Tag */}
              <div className="px-3.5 py-1.5 bg-gallery-mat border-b-2 border-charcoal flex items-center justify-between font-mono text-[10px] uppercase font-bold text-charcoal">
                <span>ATELIER MENTOR</span>
                <span className="text-forest font-black">
                  ★ {profile.rating ? profile.rating.toFixed(1) : '5.0'}
                </span>
              </div>

              {/* Profile Card Header */}
              <div className="p-6 flex flex-col items-center text-center pb-4 border-b-2 border-charcoal/20 relative">
                <div className="relative mb-3.5">
                  <img
                    src={profile.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                    alt={profile.user?.name}
                    className="w-20 h-20 object-cover border-2 border-charcoal shadow-brutal-sm"
                  />
                  {profile.verificationStatus === 'Verified' && (
                    <div className="absolute -bottom-2 -right-2 bg-acid text-charcoal p-1 border border-charcoal shadow-brutal-sm" title="Verified Resident Artist">
                      <ShieldCheck className="w-4 h-4 text-forest" />
                    </div>
                  )}
                </div>

                <h3 className="font-display font-black text-forest text-lg hover:text-tangerine transition">
                  <Link to={`/teachers/${profile.user?._id || profile._id}`}>{profile.user?.name}</Link>
                </h3>
                <p className="font-mono text-xs text-charcoal/70 uppercase font-bold mt-0.5 line-clamp-1">
                  {profile.title}
                </p>

                <div className="mt-2.5">
                  <StarRating rating={profile.rating || 5.0} reviewsCount={profile.numReviews} size="sm" />
                </div>
              </div>

              {/* Bio & Skills Tag Pills */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <p className="font-sans text-xs text-charcoal/70 line-clamp-2 leading-relaxed">
                  {profile.bio || 'Resident master instructor guiding students through practical techniques and expressive mastery.'}
                </p>

                {/* Medium tags as stickers */}
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills?.slice(0, 3).map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2 py-0.5 font-mono text-[9px] font-bold uppercase bg-gallery-mat border border-charcoal/40 text-charcoal"
                    >
                      #{skill}
                    </span>
                  ))}
                </div>

                {/* Studio Rate & Action */}
                <div className="pt-3 border-t-2 border-charcoal/15 flex items-center justify-between">
                  <div>
                    <span className="font-mono text-[9px] uppercase text-charcoal/60 block">ATELIER RATE</span>
                    <span className="font-mono text-sm font-black text-forest">₹{profile.hourlyRate || 500}<span className="text-[10px] text-charcoal/60 font-normal">/HR</span></span>
                  </div>
                  <Link
                    to={`/teachers/${profile.user?._id || profile._id}`}
                    className="px-3 py-1.5 font-mono text-xs font-bold uppercase text-charcoal bg-acid hover:bg-acid-hover border border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px]"
                  >
                    View Studio →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
