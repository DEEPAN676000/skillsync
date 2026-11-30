import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import API from '../services/api.js';
import {
  Compass,
  Sparkles,
  ArrowRight,
  CheckCircle,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  AlertCircle,
} from 'lucide-react';

export const LearnerRegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    educationalBackground: "Bachelor's Degree",
    currentProfession: '',
    currentSkillLevel: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    learningGoals: '',
    preferredLearningMode: 'online' as 'online' | 'hybrid' | 'offline',
    preferredLanguages: 'English',
    availableDays: 'Saturday, Sunday',
    availableTimings: 'Morning (9 AM - 12 PM)',
  });

  const [skillsSelected, setSkillsSelected] = useState<string[]>(['Violin Technique', 'Drawing']);
  const [customSkill, setCustomSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [demoSuccessMsg, setDemoSuccessMsg] = useState('');

  // One-Click Demo Autofill: Apprentice (David Miller)
  const handleAutofillDavid = () => {
    setFormData({
      name: 'David Miller',
      email: 'david@example.com',
      password: 'password123',
      phone: '+91 98555 66778',
      location: 'Bengaluru, India',
      educationalBackground: "Bachelor's Degree",
      currentProfession: 'Software Engineer',
      currentSkillLevel: 'beginner',
      learningGoals: 'Learn classical violin posture and vibrato, balance tech career with creative music.',
      preferredLearningMode: 'online',
      preferredLanguages: 'English',
      availableDays: 'Saturday, Sunday',
      availableTimings: 'Morning (9 AM - 12 PM)',
    });
    setSkillsSelected(['Violin Technique', 'Drawing and Painting', 'Full-Stack TypeScript']);
    setErrorMsg('');
    setDemoSuccessMsg('Populated with Apprentice (David Miller) demo profile! All fields editable.');
  };

  useEffect(() => {
    if (searchParams.get('demo') === 'david') {
      handleAutofillDavid();
    }
  }, [searchParams]);

  const suggestedSkills = [
    'Violin Technique',
    'Drawing and Painting',
    'Contemporary Dance',
    'Authentic Pasta Making',
    'Full-Stack TypeScript',
    'Photography & Lightroom',
    'Music Theory',
    'Fitness & Calisthenics',
  ];

  const toggleSkill = (skill: string) => {
    if (skillsSelected.includes(skill)) {
      setSkillsSelected(skillsSelected.filter((s) => s !== skill));
    } else {
      setSkillsSelected([...skillsSelected, skill]);
    }
  };

  const addCustomSkill = () => {
    if (customSkill.trim() && !skillsSelected.includes(customSkill.trim())) {
      setSkillsSelected([...skillsSelected, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      // 1. Create Learner Account
      await register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: 'learner',
      });

      // 2. Save Learner Preferences
      await API.put('/users/learner-profile', {
        phone: formData.phone,
        location: formData.location,
        educationalBackground: formData.educationalBackground,
        currentProfession: formData.currentProfession,
        skillsInterestedIn: skillsSelected,
        currentSkillLevel: formData.currentSkillLevel,
        learningGoals: formData.learningGoals,
        preferredLearningMode: formData.preferredLearningMode,
        preferredLanguages: formData.preferredLanguages.split(',').map((l) => l.trim()),
        availableDays: formData.availableDays.split(',').map((d) => d.trim()),
        availableTimings: formData.availableTimings,
      });

      // 3. Direct to Course Discovery
      navigate('/explore');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Learner registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[88vh] bg-gallery py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden flex flex-col justify-center">
      {/* Background Street Art Stamp */}
      <div className="absolute top-10 right-10 pointer-events-none opacity-5 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal rotate-12 block">
          DISCOVER
        </span>
      </div>

      <div className="max-w-2xl mx-auto w-full bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg rounded-2xl p-6 sm:p-10 space-y-8 relative z-10">
        {/* Header Placard */}
        <div className="border-b-2 border-charcoal/10 pb-6 text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-lavender border border-charcoal text-[10px] font-mono font-bold uppercase tracking-wider text-charcoal shadow-brutal-sm -rotate-1">
            <Compass className="w-3.5 h-3.5 text-forest" />
            LEARNER ENROLMENT ATELIER
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-display text-forest">
            Discover Your Potential
          </h1>
          <p className="font-body text-xs sm:text-sm text-charcoal/80 max-w-md mx-auto">
            Set up your learner profile to book 100% Free Demo Classes, connect with certified instructors, and explore creative arts.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose/40 border-2 border-charcoal rounded-xl font-mono text-xs text-charcoal flex items-center gap-3 shadow-brutal-sm">
            <AlertCircle className="w-5 h-5 text-charcoal flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick Demo Studio Passes Helper */}
        <div className="p-4 rounded-xl bg-gallery-mat border-2 border-charcoal text-xs space-y-2.5 shadow-brutal-sm">
          <p className="font-mono text-[11px] font-bold flex items-center gap-1.5 text-charcoal uppercase">
            <Sparkles className="w-3.5 h-3.5 text-forest" /> Quick Demo Studio Passes:
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAutofillDavid}
              className="px-3 py-1.5 rounded-lg bg-acid text-charcoal font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3 text-forest" />
              <span>Apprentice (David)</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/register/teacher?demo=elena')}
              className="px-3 py-1.5 rounded-lg bg-white text-charcoal font-mono text-xs font-bold border border-charcoal hover:bg-tangerine hover:text-white transition shadow-brutal-sm flex items-center gap-1.5"
            >
              <span>Master (Elena)</span>
            </button>
          </div>
          {demoSuccessMsg && (
            <div className="text-[11px] font-mono font-bold text-forest bg-acid/40 px-2.5 py-1 rounded border border-forest/30 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-forest shrink-0" />
              <span>{demoSuccessMsg}</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Account Credentials */}
          <div className="space-y-4">
            <span className="font-mono text-xs font-bold uppercase text-forest tracking-wider block">
              1. Account Information
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-charcoal/50" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. David Miller"
                    className="w-full pl-9 pr-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-charcoal/50" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="david@example.com"
                    className="w-full pl-9 pr-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Create Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-charcoal/50" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-9 pr-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-charcoal/50" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98555 66778"
                    className="w-full pl-9 pr-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Background & Interests */}
          <div className="space-y-4 pt-4 border-t-2 border-charcoal/10">
            <span className="font-mono text-xs font-bold uppercase text-forest tracking-wider block">
              2. Background & Learning Goals
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Current Profession / Occupation
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 w-4 h-4 text-charcoal/50" />
                  <input
                    type="text"
                    value={formData.currentProfession}
                    onChange={(e) => setFormData({ ...formData, currentProfession: e.target.value })}
                    placeholder="e.g. Software Engineer / Student"
                    className="w-full pl-9 pr-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Location (City, Country)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-charcoal/50" />
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Bengaluru, India"
                    className="w-full pl-9 pr-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Current Skill Level
                </label>
                <select
                  value={formData.currentSkillLevel}
                  onChange={(e) => setFormData({ ...formData, currentSkillLevel: e.target.value as any })}
                  className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                >
                  <option value="beginner">Beginner (Starting fresh)</option>
                  <option value="intermediate">Intermediate (Some background)</option>
                  <option value="advanced">Advanced (Polishing craft)</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  Preferred Learning Mode
                </label>
                <select
                  value={formData.preferredLearningMode}
                  onChange={(e) => setFormData({ ...formData, preferredLearningMode: e.target.value as any })}
                  className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                >
                  <option value="online">Online (Live Video Classes)</option>
                  <option value="hybrid">Hybrid (Self-paced + Live)</option>
                  <option value="offline">In-person Studio Sessions</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                  What are your learning goals?
                </label>
                <textarea
                  rows={2}
                  value={formData.learningGoals}
                  onChange={(e) => setFormData({ ...formData, learningGoals: e.target.value })}
                  placeholder="e.g. Learn classical violin posture and vibrato, balance tech career with creative music..."
                  className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Skills Interested In */}
          <div className="space-y-3 pt-4 border-t-2 border-charcoal/10">
            <span className="font-mono text-xs font-bold uppercase text-forest tracking-wider block">
              3. Skills Interested In
            </span>
            <p className="font-body text-xs text-charcoal/70">
              Select disciplines to receive tailored course and free demo class recommendations.
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestedSkills.map((skill) => {
                const isSelected = skillsSelected.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1.5 font-mono text-xs font-bold uppercase rounded-lg border-2 border-charcoal transition ${
                      isSelected
                        ? 'bg-acid text-charcoal shadow-brutal-sm -rotate-1'
                        : 'bg-gallery-mat/50 text-charcoal hover:bg-gallery-mat'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {skill}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
                placeholder="Add other skill (e.g. Calligraphy)"
                className="flex-1 px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
              />
              <button
                type="button"
                onClick={addCustomSkill}
                className="px-4 py-2 bg-lavender font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm"
              >
                Add Skill
              </button>
            </div>
          </div>

          {/* Submit CTA */}
          <div className="pt-6 border-t-2 border-charcoal/10">
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-forest text-acid border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg transition font-mono text-sm font-black uppercase tracking-wider disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-acid" />
                  <span>Setting Up Atelier Profile...</span>
                </>
              ) : (
                <>
                  <span>Start Learning & Explore Free Demos</span>
                  <ArrowRight className="w-4 h-4 text-acid" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="text-center font-mono text-xs text-charcoal/70">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-forest underline hover:text-tangerine">
            Log in directly
          </Link>
        </div>
      </div>
    </div>
  );
};
