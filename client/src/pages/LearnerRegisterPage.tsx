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
  AlertCircle,
  BookOpen,
  Target,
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

  const [skillsSelected, setSkillsSelected] = useState<string[]>(['Violin Technique', 'Drawing and Painting']);
  const [customSkill, setCustomSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [demoSuccessMsg, setDemoSuccessMsg] = useState('');

  // One-Click Demo Pass Autofill for Learner
  const handleAutofillLearner = () => {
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
    setDemoSuccessMsg('Sample learner details loaded! All fields are editable.');
  };

  useEffect(() => {
    if (searchParams.get('demo') === 'david' || searchParams.get('autofill') === 'true') {
      handleAutofillLearner();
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
    'Ceramics & Pottery',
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
    <div className="min-h-screen bg-cream py-10 sm:py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden flex flex-col justify-center">
      {/* Decorative Washi Tape / Paper Stamp Background */}
      <div className="max-w-3xl mx-auto w-full bg-softwhite border-2 border-ink shadow-[6px_6px_0px_#A9B99C] rounded-2xl p-6 sm:p-10 space-y-8 relative z-10">
        
        {/* Header Section */}
        <div className="border-b-2 border-ink/10 pb-6 text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-sage border border-ink text-xs font-mono font-bold uppercase tracking-wider text-ink shadow-brutal-sm -rotate-1">
            <Compass className="w-3.5 h-3.5 text-ink" />
            LEARNER REGISTRATION • APPRENTICE
          </div>
          <h1 className="font-bungee text-2xl sm:text-4xl text-ink tracking-tight">
            TAKE A CLASS
          </h1>
          <p className="font-sans text-xs sm:text-sm text-ink/80 max-w-md mx-auto">
            Create your account to book free live demo classes, connect directly with verified teachers, and learn new skills.
          </p>
        </div>

        {/* DEMO PASS AUTOFILL AT TOP - BEFORE FORM FIELDS */}
        <div className="p-4 sm:p-5 rounded-xl bg-sage/20 border-2 border-ink space-y-2.5 shadow-brutal-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase flex items-center gap-1.5 text-ink">
                <Sparkles className="w-4 h-4 text-burgundy" /> Quick Demo Registration:
              </p>
              <p className="font-sans text-xs text-ink/70">
                Want to test the platform instantly? Populate all fields with sample learner details.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAutofillLearner}
              className="px-4 py-2 bg-mustard hover:bg-mustard-hover text-ink font-mono text-xs font-bold uppercase border-2 border-ink shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition shrink-0 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-burgundy" />
              FILL SAMPLE LEARNER DETAILS
            </button>
          </div>

          {demoSuccessMsg && (
            <div className="text-xs font-mono font-bold text-ink bg-mustard/40 px-3 py-1.5 rounded border border-ink/30 flex items-center gap-2 mt-2">
              <CheckCircle className="w-4 h-4 text-sage-dark shrink-0" />
              <span>{demoSuccessMsg}</span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="p-4 bg-terracotta/20 border-2 border-ink rounded-xl font-mono text-xs text-ink flex items-center gap-3 shadow-brutal-sm">
            <AlertCircle className="w-5 h-5 text-burgundy flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Account Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b-2 border-sage/40">
              <span className="w-6 h-6 rounded-full bg-sage text-ink border border-ink flex items-center justify-center font-mono text-xs font-bold">
                1
              </span>
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                Account Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-ink/40" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. David Miller"
                    className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-ink/40" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="david@example.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Create Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-ink/40" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-ink/40" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98555 66778"
                    className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Learning Background */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b-2 border-sage/40">
              <span className="w-6 h-6 rounded-full bg-sage text-ink border border-ink flex items-center justify-center font-mono text-xs font-bold">
                2
              </span>
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                Learning Background
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Current Profession / Occupation
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 w-4 h-4 text-ink/40" />
                  <input
                    type="text"
                    value={formData.currentProfession}
                    onChange={(e) => setFormData({ ...formData, currentProfession: e.target.value })}
                    placeholder="e.g. Software Engineer / Student"
                    className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Location (City, Country)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-ink/40" />
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Bengaluru, India"
                    className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Current Skill Level
                </label>
                <select
                  value={formData.currentSkillLevel}
                  onChange={(e) => setFormData({ ...formData, currentSkillLevel: e.target.value as any })}
                  className="w-full px-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                >
                  <option value="beginner">Beginner (Starting fresh)</option>
                  <option value="intermediate">Intermediate (Some background)</option>
                  <option value="advanced">Advanced (Experienced practitioner)</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  Preferred Learning Mode
                </label>
                <select
                  value={formData.preferredLearningMode}
                  onChange={(e) => setFormData({ ...formData, preferredLearningMode: e.target.value as any })}
                  className="w-full px-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                >
                  <option value="online">Online (Live 1-on-1 Video Classes)</option>
                  <option value="hybrid">Hybrid (Self-paced Projects + Live Reviews)</option>
                  <option value="offline">In-person Studio Sessions</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Learning Goals */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b-2 border-sage/40">
              <span className="w-6 h-6 rounded-full bg-sage text-ink border border-ink flex items-center justify-center font-mono text-xs font-bold">
                3
              </span>
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                Learning Goals & Topics
              </h2>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                What are your learning goals?
              </label>
              <textarea
                rows={3}
                value={formData.learningGoals}
                onChange={(e) => setFormData({ ...formData, learningGoals: e.target.value })}
                placeholder="What do you want to learn? e.g. Learn classical violin posture and vibrato, balance tech career with creative music..."
                className="w-full p-3 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-xs font-bold uppercase text-ink">
                Skills & Topics of Interest
              </label>
              <div className="flex flex-wrap gap-2">
                {suggestedSkills.map((skill) => {
                  const isSelected = skillsSelected.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1.5 font-mono text-xs font-bold uppercase rounded-lg border-2 border-ink transition ${
                        isSelected
                          ? 'bg-sage text-ink shadow-brutal-sm -rotate-1'
                          : 'bg-cream text-ink hover:bg-cream-dark'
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
                  placeholder="Add custom topic (e.g. Calligraphy)"
                  className="flex-1 px-3 py-2 bg-cream border-2 border-ink font-sans text-xs text-ink rounded-lg outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="px-4 py-2 bg-mustard text-ink font-mono text-xs font-bold uppercase border-2 border-ink shadow-brutal-sm hover:bg-mustard-hover transition rounded-lg"
                >
                  Add Topic
                </button>
              </div>
            </div>
          </div>

          {/* Submit CTA */}
          <div className="pt-4 border-t-2 border-ink/10">
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-sage text-ink hover:bg-sage-hover border-2 border-ink shadow-brutal hover:shadow-brutal-lg transition font-mono text-sm font-bold uppercase tracking-wider disabled:opacity-50 rounded-xl"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-ink" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>START LEARNING • CREATE ACCOUNT</span>
                  <ArrowRight className="w-4 h-4 text-ink" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="text-center font-mono text-xs text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-burgundy underline hover:text-terracotta">
            Enter Atelier (Log In)
          </Link>
        </div>
      </div>
    </div>
  );
};
export default LearnerRegisterPage;
