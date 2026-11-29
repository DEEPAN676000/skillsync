import React, { useState } from 'react';
import { Compass, Calendar, Award, Video, DollarSign, Sparkles, CheckCircle2, Paintbrush, Flame, Zap } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'learner' | 'teacher'>('learner');

  return (
    <section className="py-20 bg-gallery border-b-2 border-charcoal">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-lavender text-charcoal font-mono text-xs font-bold uppercase tracking-wider mb-2 border border-charcoal shadow-brutal-sm">
            <Zap className="w-3.5 h-3.5 text-forest" /> ATELIER PLAYBOOK // HOW IT OPERATES
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-display text-forest mt-1 tracking-tight">
            BUILT FOR APPRENTICES & MASTER CREATORS
          </h2>
          <p className="font-mono text-xs uppercase text-charcoal/70 tracking-wider mt-2">
            Whether you are mastering an expressive craft or exhibiting your expertise to earn income.
          </p>

          {/* Neo-brutalist Toggle Tab */}
          <div className="mt-8 inline-flex p-1 bg-gallery-canvas border-2 border-charcoal shadow-brutal">
            <button
              onClick={() => setActiveTab('learner')}
              className={`px-6 py-2 font-mono text-xs uppercase font-bold tracking-wider transition ${
                activeTab === 'learner'
                  ? 'bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm'
                  : 'text-charcoal hover:text-forest'
              }`}
            >
              🎨 For Apprentices (Learners)
            </button>
            <button
              onClick={() => setActiveTab('teacher')}
              className={`px-6 py-2 font-mono text-xs uppercase font-bold tracking-wider transition ${
                activeTab === 'teacher'
                  ? 'bg-tangerine text-white border-2 border-charcoal shadow-brutal-sm'
                  : 'text-charcoal hover:text-forest'
              }`}
            >
              🧑‍🎨 For Resident Artists (Teachers)
            </button>
          </div>
        </div>

        {activeTab === 'learner' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gallery-canvas p-8 border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition relative">
              <div className="w-12 h-12 bg-acid border-2 border-charcoal flex items-center justify-center font-graffiti text-2xl text-charcoal shadow-brutal-sm mb-6">
                01
              </div>
              <span className="font-mono text-[10px] uppercase font-bold text-tangerine tracking-widest block mb-1">
                DISCOVERY
              </span>
              <h3 className="text-xl font-black font-display text-forest mb-3">Explore Curated Exhibits</h3>
              <p className="text-sm font-sans text-charcoal/80 leading-relaxed">
                Filter by artistic medium, instrument, physical craft, or code. Watch authentic process video reels on the Graffiti Wall to observe teaching nuance before booking.
              </p>
            </div>

            <div className="bg-gallery-canvas p-8 border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition relative">
              <div className="w-12 h-12 bg-tangerine border-2 border-charcoal flex items-center justify-center font-graffiti text-2xl text-white shadow-brutal-sm mb-6">
                02
              </div>
              <span className="font-mono text-[10px] uppercase font-bold text-forest tracking-widest block mb-1">
                IMMERSION
              </span>
              <h3 className="text-xl font-black font-display text-forest mb-3">Live Atelier & Studio Pass</h3>
              <p className="text-sm font-sans text-charcoal/80 leading-relaxed">
                Acquire instant passes to full curriculum masterclasses, or enter real-time live critique rooms powered by HD integrated studio video conferencing right in your browser.
              </p>
            </div>

            <div className="bg-gallery-canvas p-8 border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition relative">
              <div className="w-12 h-12 bg-lavender border-2 border-charcoal flex items-center justify-center font-graffiti text-2xl text-charcoal shadow-brutal-sm mb-6">
                03
              </div>
              <span className="font-mono text-[10px] uppercase font-bold text-tangerine tracking-widest block mb-1">
                MASTERY
              </span>
              <h3 className="text-xl font-black font-display text-forest mb-3">Submit Work & Exhibit</h3>
              <p className="text-sm font-sans text-charcoal/80 leading-relaxed">
                Submit assignments and receive direct mentor critique. Build an authentic public creative portfolio and earn verified exhibition credentials.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gallery-canvas p-8 border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition relative">
              <div className="w-12 h-12 bg-acid border-2 border-charcoal flex items-center justify-center font-graffiti text-2xl text-charcoal shadow-brutal-sm mb-6">
                01
              </div>
              <span className="font-mono text-[10px] uppercase font-bold text-forest tracking-widest block mb-1">
                EXHIBITION
              </span>
              <h3 className="text-xl font-black font-display text-forest mb-3">Mount Your Atelier</h3>
              <p className="text-sm font-sans text-charcoal/80 leading-relaxed">
                Create structured multi-lesson video courses, attach project briefs, and upload video teasers to showcase your authentic creative process to students worldwide.
              </p>
            </div>

            <div className="bg-gallery-canvas p-8 border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition relative">
              <div className="w-12 h-12 bg-tangerine border-2 border-charcoal flex items-center justify-center font-graffiti text-2xl text-white shadow-brutal-sm mb-6">
                02
              </div>
              <span className="font-mono text-[10px] uppercase font-bold text-acid tracking-widest block mb-1">
                AUTONOMY
              </span>
              <h3 className="text-xl font-black font-display text-forest mb-3">Host Live Masterclasses</h3>
              <p className="text-sm font-sans text-charcoal/80 leading-relaxed">
                Host live group workshops with zero external software needed. Integrated Jitsi rooms allow live screen-sharing, camera critique, and interactive group Q&A.
              </p>
            </div>

            <div className="bg-gallery-canvas p-8 border-2 border-charcoal shadow-brutal hover:shadow-brutal-xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition relative">
              <div className="w-12 h-12 bg-rose border-2 border-charcoal flex items-center justify-center font-graffiti text-2xl text-charcoal shadow-brutal-sm mb-6">
                03
              </div>
              <span className="font-mono text-[10px] uppercase font-bold text-forest tracking-widest block mb-1">
                MONETIZATION
              </span>
              <h3 className="text-xl font-black font-display text-forest mb-3">Set Rates & Direct Earnings</h3>
              <p className="text-sm font-sans text-charcoal/80 leading-relaxed">
                Determine your course prices and 1-on-1 hourly rates. Transparent payment processing with instant dashboard analytics tracking student acquisitions.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
