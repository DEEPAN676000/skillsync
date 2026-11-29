import React from 'react';
import { StarRating } from '../common/StarRating.js';
import { ShieldCheck, Quote, Sparkles, MessageSquare } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const testimonials = [
    {
      name: 'David Miller',
      role: 'Violin Apprentice',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=300',
      courseName: 'EXHIBIT #402 // EXPRESSIVE VIBRATO WITH ELENA',
      rating: 5,
      tilt: '-rotate-2',
      tape: 'bg-acid/90',
      comment:
        'Elena’s live workshop broke down bowing technique in a way no YouTube video ever could. Joining the live studio session and getting direct postural critique was worth 10x the price.',
    },
    {
      name: 'Sarah Connor',
      role: 'Ceramics & Culinary Student',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300',
      courseName: 'EXHIBIT #118 // ARTISANAL SOURDOUGH & DOUGH CRAFT',
      rating: 5,
      tilt: 'rotate-1',
      tape: 'bg-tangerine/85 text-white',
      comment:
        'Chef Antonio’s dough hydration ratios made my fresh sourdough restaurant-quality on the very first try. The integrated video player and downloadable studio recipes made following along effortless.',
    },
    {
      name: 'Marcus Chen',
      role: 'Resident Coding Artist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
      courseName: 'ATELIER MASTERCLASS // CREATIVE COMPUTING & REACT',
      rating: 5,
      tilt: '-rotate-1',
      tape: 'bg-lavender/90',
      comment:
        'As an engineer and creative coder, having automated Razorpay studio passes and built-in Jitsi conference rooms without managing complex third-party tools allowed me to generate over ₹1.2L in my first 2 months.',
    },
  ];

  return (
    <section className="py-20 bg-gallery border-b-2 border-charcoal relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-acid text-charcoal font-mono text-xs font-bold uppercase tracking-wider mb-2 border border-charcoal shadow-brutal-sm">
            <MessageSquare className="w-3.5 h-3.5 text-forest" /> COMMUNITY CRITIQUES // ARTIST FEEDBACK
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-display text-forest mt-1 tracking-tight">
            VOICES FROM THE ATELIER
          </h2>
          <p className="font-mono text-xs uppercase text-charcoal/70 tracking-wider mt-2">
            Verified feedback from students, apprentices, and resident artists thriving on SkillSync.
          </p>
        </div>

        {/* Collage of Pinned Sketchbook Notes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className={`relative bg-gallery-canvas p-7 border-2 border-charcoal shadow-brutal-lg hover:shadow-brutal-xl ${t.tilt} hover:rotate-0 transition-transform duration-300 flex flex-col justify-between`}
            >
              {/* Masking Tape Pin on Top */}
              <div className={`absolute -top-3.5 left-1/4 px-4 py-0.5 border-l-2 border-r-2 border-dashed border-charcoal/40 shadow-sm ${t.tape}`}>
                <span className="font-mono text-[9px] font-bold tracking-widest uppercase">
                  VERIFIED DISPATCH
                </span>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <StarRating rating={t.rating} size="sm" showCount={false} />
                  <Quote className="w-5 h-5 text-forest/40" />
                </div>
                <p className="font-mono text-[10px] uppercase font-bold text-tangerine mb-2">
                  {t.courseName}
                </p>
                <p className="font-sans text-sm text-charcoal/90 leading-relaxed italic mb-6">
                  "{t.comment}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t-2 border-charcoal/15">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 object-cover border border-charcoal shadow-brutal-sm"
                />
                <div>
                  <h4 className="font-display font-black text-sm text-forest leading-tight">
                    {t.name}
                  </h4>
                  <p className="font-mono text-[10px] uppercase text-charcoal/60">
                    {t.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
