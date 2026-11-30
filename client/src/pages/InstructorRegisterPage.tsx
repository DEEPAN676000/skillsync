import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import API from '../services/api.js';
import {
  GraduationCap,
  Briefcase,
  User,
  BookOpen,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Upload,
  Info,
  DollarSign,
  Globe,
  Video,
} from 'lucide-react';
import { EducationItem, ApplicationDocument } from '../types/index.js';

export const InstructorRegisterPage: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // If already applied or existing status
  const [existingStatus, setExistingStatus] = useState<string | null>(null);
  const [adminNote, setAdminNote] = useState<string>('');
  const [loadingStatus, setLoadingStatus] = useState(true);

  // Multi-Step Progress State (Steps 1 through 4 corresponding directly to requested sections)
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [demoSuccessMsg, setDemoSuccessMsg] = useState('');

  // Section 1: Account Information
  const [personalInfo, setPersonalInfo] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    password: '',
    phone: user?.phone || '',
    dob: '1990-05-15',
    gender: 'Female',
    location: '',
    avatar: user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    intro: user?.bio || '',
  });

  // Section 2: Professional Background
  const [experience, setExperience] = useState({
    totalYears: 5,
    currentRole: 'Master Artist & Instructor',
    company: 'Independent Studio Atelier',
    teachingExperience: '7+ years conducting workshops, masterclasses and 1-on-1 private apprenticeships.',
    experienceSummary: 'Concert and exhibition background with focused mentorship in fine craft and technical precision.',
  });

  const [educationList, setEducationList] = useState<EducationItem[]>([
    {
      degree: "Master's Degree",
      fieldOfStudy: 'Fine Arts / Music Performance',
      institution: 'State Academy of Arts',
      graduationYear: new Date().getFullYear() - 5,
      grade: 'Distinction',
    },
  ]);

  // Section 3: Teaching Portfolio & Credentials
  const [portfolio, setPortfolio] = useState({
    previousWorkSummary: 'Exhibited in international galleries and performed with municipal philharmonic chamber groups.',
    portfolioUrl: 'https://portfolio.elenarostova.studio',
    socialUrl: 'https://instagram.com/elena_atelier',
    certificates: 'State Conservatory Diploma, International Master Mentor Certification',
  });

  const [documents, setDocuments] = useState<ApplicationDocument[]>([
    {
      documentType: 'resume',
      title: 'Curriculum Vitae / Resume',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileName: 'Instructor_CV.pdf',
      uploadedAt: new Date().toISOString(),
    },
  ]);

  // Section 4: Teaching Preferences & Rates
  const [teachingInfo, setTeachingInfo] = useState({
    primarySkills: ['Violin Technique', 'Acoustic Bowing'],
    secondarySkills: ['Music Theory', 'Ear Training'],
    sampleCourseTitle: 'Mastering the Violin: Posture to Expressive Vibrato',
    sampleCourseDescription: 'Comprehensive step-by-step masterclass covering ergonomic posture, intonation, and tone.',
    targetAudience: 'Beginners & intermediate practitioners',
    teachingMode: 'online' as 'online' | 'hybrid' | 'offline',
    preferredLanguages: ['English', 'Italian'],
    availableDays: 'Monday, Wednesday, Friday, Saturday',
    preferredTimings: 'Afternoon & Evening (2 PM - 7 PM)',
    classDuration: '60 minutes',
    expectedHourlyRate: 1200,
  });

  const [newPrimarySkill, setNewPrimarySkill] = useState('');
  const [newSecondarySkill, setNewSecondarySkill] = useState('');
  const [declarationAgreed, setDeclarationAgreed] = useState(true);

  // DEMO PASS AUTOFILL: MASTER TEACHER (ELENA ROSTOVA)
  const handleAutofillTeacher = () => {
    setExistingStatus(null);
    setPersonalInfo({
      fullName: 'Elena Rostova',
      email: 'elena.violin@skillsync.com',
      password: 'password123',
      phone: '+91 98111 22334',
      dob: '1990-05-15',
      gender: 'Female',
      location: 'Vienna, Austria',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
      intro: 'Concert Violinist & Master Music Educator with over 12 years of performance and conservatory mentorship experience.',
    });
    setExperience({
      totalYears: 12,
      currentRole: 'Concertmaster & Senior Music Educator',
      company: 'Vienna Chamber Philharmonic',
      teachingExperience: '12+ years conducting violin masterclasses worldwide, conservatory auditions prep, and 1-on-1 ateliers.',
      experienceSummary: 'Former lead soloist with European orchestras, passionate about teaching ergonomic posture and authentic vibrato.',
    });
    setEducationList([
      {
        degree: 'Master of Music',
        fieldOfStudy: 'Violin Performance',
        institution: 'The Juilliard School',
        graduationYear: 2014,
        grade: 'Distinction',
      },
      {
        degree: 'Bachelor of Arts',
        fieldOfStudy: 'Music Theory & Pedagogy',
        institution: 'Royal Academy of Music',
        graduationYear: 2012,
        grade: 'First Class',
      },
    ]);
    setPortfolio({
      previousWorkSummary: 'Lead violin on 6 recorded chamber albums; performed over 300 international concerts across Europe and Asia.',
      portfolioUrl: 'https://elena-rostova.music',
      socialUrl: 'https://instagram.com/elena_violin_atelier',
      certificates: 'Juilliard Master Diploma, European String Teachers Association Fellow',
    });
    setTeachingInfo({
      primarySkills: ['Violin Technique', 'Bowing Mastery', 'Classical Repertoire'],
      secondarySkills: ['Music Theory', 'Ear Training', 'Audition Preparation'],
      sampleCourseTitle: 'Mastering the Violin: Posture to Expressive Vibrato',
      sampleCourseDescription: 'Comprehensive step-by-step masterclass covering ergonomic posture, tone production, and expressive vibrato.',
      targetAudience: 'Beginner & intermediate violinists',
      teachingMode: 'online',
      preferredLanguages: ['English', 'German', 'Italian'],
      availableDays: 'Monday, Wednesday, Friday, Saturday',
      preferredTimings: 'Afternoon (2 PM - 6 PM)',
      classDuration: '60 minutes',
      expectedHourlyRate: 1500,
    });
    setDocuments([
      {
        documentType: 'resume',
        title: 'Elena_Rostova_Curriculum_Vitae.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileName: 'Elena_Rostova_CV.pdf',
        uploadedAt: '2026-01-10T00:00:00.000Z',
      },
    ]);
    setDeclarationAgreed(true);
    setErrorMsg('');
    setDemoSuccessMsg('Sample teacher details loaded! All fields across all sections are editable.');
  };

  useEffect(() => {
    if (searchParams.get('demo') === 'elena' || searchParams.get('autofill') === 'true') {
      handleAutofillTeacher();
    }
  }, [searchParams]);

  // Check if current user has an application
  useEffect(() => {
    const fetchApplication = async () => {
      try {
        if (!user) {
          setLoadingStatus(false);
          return;
        }
        const res = await API.get('/teachers/my-application');
        if (res.data?.hasApplication && res.data?.verificationStatus) {
          setExistingStatus(res.data.verificationStatus);
          setAdminNote(res.data.adminDecisionNote || '');
        }
      } catch (err) {
        console.warn('Could not fetch existing application', err);
      } finally {
        setLoadingStatus(false);
      }
    };
    fetchApplication();
  }, [user]);

  // Education Helpers
  const handleAddEducation = () => {
    setEducationList([
      ...educationList,
      {
        degree: '',
        fieldOfStudy: '',
        institution: '',
        graduationYear: new Date().getFullYear(),
        grade: '',
      },
    ]);
  };

  const handleRemoveEducation = (index: number) => {
    if (educationList.length > 1) {
      setEducationList(educationList.filter((_, i) => i !== index));
    }
  };

  const handleEducationChange = (index: number, field: keyof EducationItem, value: any) => {
    const updated = [...educationList];
    (updated[index] as any)[field] = value;
    setEducationList(updated);
  };

  // Skill Tag Helpers
  const handleAddPrimarySkill = () => {
    if (newPrimarySkill.trim() && !teachingInfo.primarySkills.includes(newPrimarySkill.trim())) {
      setTeachingInfo({
        ...teachingInfo,
        primarySkills: [...teachingInfo.primarySkills, newPrimarySkill.trim()],
      });
      setNewPrimarySkill('');
    }
  };

  const handleRemovePrimarySkill = (tag: string) => {
    setTeachingInfo({
      ...teachingInfo,
      primarySkills: teachingInfo.primarySkills.filter((s) => s !== tag),
    });
  };

  // Step Validation
  const validateStep = (step: number): boolean => {
    setErrorMsg('');
    if (step === 1) {
      if (!personalInfo.fullName.trim() || !personalInfo.email.trim()) {
        setErrorMsg('Please enter your full legal name and email address.');
        return false;
      }
      if (!user && !personalInfo.password) {
        setErrorMsg('Please enter a secure password.');
        return false;
      }
    } else if (step === 2) {
      if (!experience.currentRole.trim() || !experience.company.trim()) {
        setErrorMsg('Please provide your current profession and organization/studio.');
        return false;
      }
    } else if (step === 3) {
      if (teachingInfo.primarySkills.length === 0) {
        setErrorMsg('Please add at least one primary skill you can teach.');
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 150, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      if (!user) {
        await API.post('/auth/register', {
          name: personalInfo.fullName,
          email: personalInfo.email,
          phone: personalInfo.phone,
          password: personalInfo.password,
          role: 'teacher',
          avatar: personalInfo.avatar,
        });
        await login(personalInfo.email, personalInfo.password);
      }

      const payload = {
        personalInfo,
        education: educationList,
        experience,
        teachingInfo,
        portfolio,
        documents,
      };

      await API.post('/teachers/apply', payload);
      setSuccessMsg('Your instructor application has been submitted for verification!');
      setExistingStatus('pending_review');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to submit teacher application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingStatus) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <div className="p-8 bg-softwhite border-2 border-ink shadow-brutal text-center font-mono text-sm text-ink">
          <Sparkles className="w-8 h-8 text-burgundy mx-auto animate-spin mb-3" />
          Loading Instructor Atelier Dossier...
        </div>
      </div>
    );
  }

  // If already submitted and status is active
  if (existingStatus && existingStatus !== 'info_required') {
    return (
      <div className="min-h-[85vh] bg-cream py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-softwhite border-2 border-ink shadow-[6px_6px_0px_#D98778] rounded-2xl p-8 sm:p-10 space-y-8">
          <div className="flex items-center justify-between pb-6 border-b-2 border-ink/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-terracotta text-softwhite border border-ink text-xs font-mono font-bold uppercase tracking-wider mb-2 shadow-brutal-sm">
                Application #SS-TCH
              </div>
              <h1 className="font-bungee text-2xl sm:text-3xl text-ink">
                APPLICATION STATUS
              </h1>
            </div>
            <div className="w-12 h-12 rounded-xl bg-burgundy border-2 border-ink flex items-center justify-center text-mustard shadow-brutal-sm">
              <GraduationCap className="w-6 h-6 text-mustard" />
            </div>
          </div>

          <div className="space-y-4 bg-cream/50 p-6 rounded-xl border border-ink/20">
            <h3 className="font-mono text-xs uppercase tracking-widest font-bold text-ink">
              Verification Milestones
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 border-2 border-ink rounded-xl bg-sage text-ink shadow-brutal-sm">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                  <CheckCircle className="w-4 h-4 text-ink" />
                  <span>1. Submitted</span>
                </div>
                <p className="text-[11px] font-mono mt-1 text-ink/80">Application received</p>
              </div>

              <div className="p-4 border-2 border-ink rounded-xl bg-terracotta text-softwhite shadow-brutal-sm">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                  <Clock className="w-4 h-4 text-softwhite" />
                  <span>2. Verification</span>
                </div>
                <p className="text-[11px] font-mono mt-1 text-softwhite/80">Credentials in review</p>
              </div>

              <div className="p-4 border-2 border-ink rounded-xl bg-cream border-dashed text-ink">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink/60">
                  <ShieldCheck className="w-4 h-4 text-ink/40" />
                  <span>3. Studio Pass</span>
                </div>
                <p className="text-[11px] font-mono mt-1 text-ink/60">Ready to publish</p>
              </div>
            </div>
          </div>

          <div className="p-5 bg-cream border-2 border-ink rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-burgundy font-mono text-sm font-bold uppercase">
              <Sparkles className="w-5 h-5 text-terracotta" />
              <span>Application Under Review</span>
            </div>
            <p className="font-sans text-ink text-sm leading-relaxed">
              Our atelier curation team is reviewing your profile. You will receive an in-app and email confirmation once verification is complete.
            </p>
            <div className="pt-2 flex gap-3">
              <Link
                to="/dashboard/teacher"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-terracotta text-softwhite font-mono text-xs font-bold uppercase tracking-wider border-2 border-ink shadow-brutal hover:bg-terracotta-hover transition"
              >
                Go to Teacher Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setExistingStatus(null)}
                className="px-4 py-2 bg-softwhite border border-ink font-mono text-xs font-bold uppercase hover:bg-cream transition"
              >
                Edit Application
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Multi-Section Registration Form
  return (
    <div className="min-h-screen bg-cream py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Placard */}
        <div className="bg-softwhite border-2 border-ink shadow-[6px_6px_0px_#D98778] rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-ink/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-terracotta text-softwhite border border-ink text-xs font-mono font-bold uppercase tracking-wider mb-2 shadow-brutal-sm rotate-[-1deg]">
                <GraduationCap className="w-3.5 h-3.5" />
                TEACHER REGISTRATION • INSTRUCTOR
              </div>
              <h1 className="font-bungee text-2xl sm:text-4xl text-ink tracking-tight">
                TEACH A CLASS
              </h1>
              <p className="font-sans text-sm text-ink/80 mt-1">
                Share your craft, publish courses, conduct live ateliers, and offer free demo classes.
              </p>
            </div>
            <div className="font-mono text-xs text-ink bg-mustard border-2 border-ink p-3 rounded-xl shadow-brutal-sm text-center shrink-0">
              <span className="block text-[10px] uppercase font-bold text-ink-muted">Section</span>
              <span className="text-xl font-bungee text-burgundy">{currentStep} of 4</span>
            </div>
          </div>

          {/* DEMO PASS AUTOFILL AT TOP - BEFORE FORM FIELDS */}
          <div className="mt-6 p-4 sm:p-5 rounded-xl bg-terracotta/15 border-2 border-ink space-y-2.5 shadow-brutal-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold uppercase flex items-center gap-1.5 text-ink">
                  <Sparkles className="w-4 h-4 text-burgundy" /> Quick Demo Registration:
                </p>
                <p className="font-sans text-xs text-ink/70">
                  Fill all sections with realistic master instructor details (Elena Rostova).
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutofillTeacher}
                className="px-4 py-2 bg-terracotta hover:bg-terracotta-hover text-softwhite font-mono text-xs font-bold uppercase border-2 border-ink shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition shrink-0 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-mustard" />
                FILL SAMPLE TEACHER DETAILS
              </button>
            </div>

            {demoSuccessMsg && (
              <div className="text-xs font-mono font-bold text-ink bg-mustard/40 px-3 py-1.5 rounded border border-ink/30 flex items-center gap-2 mt-2">
                <CheckCircle className="w-4 h-4 text-burgundy shrink-0" />
                <span>{demoSuccessMsg}</span>
              </div>
            )}
          </div>

          {/* Section Progress Indicator Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-6 font-mono text-xs font-bold uppercase">
            {[
              { num: 1, label: '1. Account Info', icon: User },
              { num: 2, label: '2. Background', icon: Briefcase },
              { num: 3, label: '3. Portfolio', icon: FileText },
              { num: 4, label: '4. Preferences', icon: Clock },
            ].map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.num;
              const isDone = currentStep > step.num;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => {
                    if (isDone || validateStep(currentStep)) setCurrentStep(step.num);
                  }}
                  className={`p-2.5 border-2 border-ink rounded-xl flex items-center justify-center gap-2 transition ${
                    isActive
                      ? 'bg-terracotta text-softwhite shadow-brutal-sm -rotate-1'
                      : isDone
                      ? 'bg-sage text-ink border-ink'
                      : 'bg-cream text-ink/50 border-ink/30'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[11px] tracking-wider truncate">{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 bg-terracotta/20 border-2 border-ink rounded-xl font-mono text-xs text-ink flex items-center gap-3 shadow-brutal-sm">
            <AlertCircle className="w-5 h-5 text-burgundy flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Section Form Container */}
        <div className="bg-softwhite border-2 border-ink shadow-[6px_6px_0px_#D98778] rounded-2xl p-6 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* SECTION 1: ACCOUNT INFORMATION */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="border-b-2 border-ink/10 pb-4">
                  <h2 className="font-bungee text-xl text-ink">
                    Section 1: Account Information
                  </h2>
                  <p className="font-sans text-xs text-ink/70 mt-1">
                    Enter your personal and contact details for verification and student communication.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={personalInfo.fullName}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                      placeholder="e.g. Elena Rostova"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={personalInfo.email}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                      disabled={!!user}
                      placeholder="elena.violin@skillsync.com"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg disabled:opacity-60"
                    />
                  </div>

                  {!user && (
                    <div>
                      <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                        Create Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={personalInfo.password}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, password: e.target.value })}
                        placeholder="Minimum 6 characters"
                        className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Contact Phone Number
                    </label>
                    <input
                      type="tel"
                      value={personalInfo.phone}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                      placeholder="+91 98111 22334"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={personalInfo.dob}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, dob: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Gender
                    </label>
                    <select
                      value={personalInfo.gender}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, gender: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Location (City, Country)
                    </label>
                    <input
                      type="text"
                      value={personalInfo.location}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
                      placeholder="e.g. Vienna, Austria or Mumbai, India"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Profile Picture URL
                    </label>
                    <input
                      type="url"
                      value={personalInfo.avatar}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, avatar: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: PROFESSIONAL BACKGROUND */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="border-b-2 border-ink/10 pb-4">
                  <h2 className="font-bungee text-xl text-ink">
                    Section 2: Professional Background
                  </h2>
                  <p className="font-sans text-xs text-ink/70 mt-1">
                    Highlight your industry tenure, coaching experience, and technical specializations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Current Profession *
                    </label>
                    <input
                      type="text"
                      required
                      value={experience.currentRole}
                      onChange={(e) => setExperience({ ...experience, currentRole: e.target.value })}
                      placeholder="e.g. Concertmaster & Lead Violin Mentor"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Company / Organization / Studio *
                    </label>
                    <input
                      type="text"
                      required
                      value={experience.company}
                      onChange={(e) => setExperience({ ...experience, company: e.target.value })}
                      placeholder="e.g. Vienna Chamber Philharmonic / Self-employed"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Years of Experience *
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={experience.totalYears}
                      onChange={(e) => setExperience({ ...experience, totalYears: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Teaching Experience Overview
                    </label>
                    <input
                      type="text"
                      value={experience.teachingExperience}
                      onChange={(e) => setExperience({ ...experience, teachingExperience: e.target.value })}
                      placeholder="e.g. 10+ years conducting workshops and private mentorship"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Short Professional Bio
                    </label>
                    <textarea
                      rows={3}
                      value={personalInfo.intro}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, intro: e.target.value })}
                      placeholder="Share your artistic journey, teaching philosophy, and what students can expect from your classes..."
                      className="w-full p-3 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>
                </div>

                {/* Educational Qualifications List */}
                <div className="space-y-3 pt-4 border-t-2 border-ink/10">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-xs font-bold uppercase text-ink">
                      Degrees & Diplomas
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddEducation}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-mustard text-ink border-2 border-ink font-mono text-xs font-bold uppercase shadow-brutal-sm hover:bg-mustard-hover transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Degree
                    </button>
                  </div>

                  {educationList.map((edu, index) => (
                    <div
                      key={index}
                      className="p-4 bg-cream/70 border-2 border-ink rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-3 relative"
                    >
                      <div>
                        <label className="block font-mono text-[10px] font-bold uppercase text-ink mb-0.5">
                          Degree / Qualification
                        </label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                          placeholder="e.g. Master of Music"
                          className="w-full px-2.5 py-1.5 bg-softwhite border border-ink text-xs font-sans text-ink rounded"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] font-bold uppercase text-ink mb-0.5">
                          Institution
                        </label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                          placeholder="e.g. The Juilliard School"
                          className="w-full px-2.5 py-1.5 bg-softwhite border border-ink text-xs font-sans text-ink rounded"
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <label className="block font-mono text-[10px] font-bold uppercase text-ink mb-0.5">
                            Graduation Year
                          </label>
                          <input
                            type="number"
                            value={edu.graduationYear}
                            onChange={(e) => handleEducationChange(index, 'graduationYear', Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 bg-softwhite border border-ink text-xs font-sans text-ink rounded"
                          />
                        </div>
                        {educationList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveEducation(index)}
                            className="p-1.5 bg-terracotta text-softwhite border border-ink rounded hover:bg-burgundy transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 3: TEACHING PORTFOLIO */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="border-b-2 border-ink/10 pb-4">
                  <h2 className="font-bungee text-xl text-ink">
                    Section 3: Teaching Portfolio & Credentials
                  </h2>
                  <p className="font-sans text-xs text-ink/70 mt-1">
                    Showcase previous work, certificates, social portfolio links, and skills you teach.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Summary of Previous Work / Exhibitions / Performances
                    </label>
                    <textarea
                      rows={2}
                      value={portfolio.previousWorkSummary}
                      onChange={(e) => setPortfolio({ ...portfolio, previousWorkSummary: e.target.value })}
                      placeholder="e.g. Lead violin on 6 recorded chamber albums, international concert soloist..."
                      className="w-full p-3 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Certificates or Qualifications
                    </label>
                    <input
                      type="text"
                      value={portfolio.certificates}
                      onChange={(e) => setPortfolio({ ...portfolio, certificates: e.target.value })}
                      placeholder="e.g. Juilliard Diploma, ESTA Fellow"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Portfolio / Website URL
                    </label>
                    <input
                      type="url"
                      value={portfolio.portfolioUrl}
                      onChange={(e) => setPortfolio({ ...portfolio, portfolioUrl: e.target.value })}
                      placeholder="https://yourportfolio.com"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Social Media or Professional Links
                    </label>
                    <input
                      type="url"
                      value={portfolio.socialUrl}
                      onChange={(e) => setPortfolio({ ...portfolio, socialUrl: e.target.value })}
                      placeholder="https://instagram.com/yourhandle or linkedin"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>
                </div>

                {/* Skills You Can Teach */}
                <div className="space-y-3 pt-4 border-t-2 border-ink/10">
                  <label className="block font-mono text-xs font-bold uppercase text-ink">
                    Skills You Can Teach (Tags) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPrimarySkill}
                      onChange={(e) => setNewPrimarySkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPrimarySkill())}
                      placeholder="Add skill (e.g. Classical Bowing, Oil Glazing)"
                      className="flex-1 px-3 py-2 bg-cream border-2 border-ink font-sans text-xs text-ink rounded-lg outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddPrimarySkill}
                      className="px-4 py-2 bg-terracotta text-softwhite font-mono text-xs font-bold uppercase border-2 border-ink shadow-brutal-sm hover:bg-terracotta-hover transition rounded-lg"
                    >
                      Add Skill
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {teachingInfo.primarySkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-terracotta/20 text-ink border border-ink font-mono text-xs font-bold rounded-lg"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemovePrimarySkill(skill)}
                          className="hover:text-burgundy text-sm"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 4: TEACHING PREFERENCES */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="border-b-2 border-ink/10 pb-4">
                  <h2 className="font-bungee text-xl text-ink">
                    Section 4: Teaching Preferences & Rates
                  </h2>
                  <p className="font-sans text-xs text-ink/70 mt-1">
                    Set your schedule, class format, session length, and hourly earnings.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Online / Offline Teaching Mode *
                    </label>
                    <select
                      value={teachingInfo.teachingMode}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, teachingMode: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    >
                      <option value="online">Online (Live Video Classes)</option>
                      <option value="hybrid">Hybrid (Self-paced + Live Reviews)</option>
                      <option value="offline">In-person Studio Sessions</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Expected Teaching Fee (₹ per Hour) *
                    </label>
                    <input
                      type="number"
                      min="100"
                      step="50"
                      value={teachingInfo.expectedHourlyRate}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, expectedHourlyRate: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Available Days
                    </label>
                    <input
                      type="text"
                      value={teachingInfo.availableDays}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, availableDays: e.target.value })}
                      placeholder="e.g. Monday, Wednesday, Friday"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Preferred Timings
                    </label>
                    <input
                      type="text"
                      value={teachingInfo.preferredTimings}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, preferredTimings: e.target.value })}
                      placeholder="e.g. Afternoon (2 PM - 6 PM)"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Standard Class Duration
                    </label>
                    <input
                      type="text"
                      value={teachingInfo.classDuration}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, classDuration: e.target.value })}
                      placeholder="e.g. 60 minutes"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Languages for Teaching
                    </label>
                    <input
                      type="text"
                      value={teachingInfo.preferredLanguages.join(', ')}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, preferredLanguages: e.target.value.split(',').map(s => s.trim()) })}
                      placeholder="e.g. English, Italian, Hindi"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                      Sample Course / Workshop Title
                    </label>
                    <input
                      type="text"
                      value={teachingInfo.sampleCourseTitle}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, sampleCourseTitle: e.target.value })}
                      placeholder="e.g. Mastering the Violin: Posture to Expressive Vibrato"
                      className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
                    />
                  </div>
                </div>

                {/* Declaration Agreement */}
                <div className="p-4 bg-cream/80 border-2 border-ink rounded-xl space-y-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={declarationAgreed}
                      onChange={(e) => setDeclarationAgreed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 text-terracotta border-ink rounded"
                    />
                    <span className="font-sans text-xs text-ink">
                      I confirm that the teaching qualifications and portfolio details provided are accurate and reflect my genuine craft. I agree to conduct free live demo classes for enrolled prospective learners.
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Step Navigation Controls */}
            <div className="pt-6 border-t-2 border-ink/10 flex items-center justify-between gap-4">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-5 py-3 bg-cream border-2 border-ink font-mono text-xs font-bold uppercase text-ink hover:bg-cream-dark transition flex items-center gap-2 rounded-xl"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous Section
                </button>
              ) : (
                <div />
              )}

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-6 py-3.5 bg-terracotta text-softwhite hover:bg-terracotta-hover border-2 border-ink shadow-brutal hover:shadow-brutal-lg transition font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 rounded-xl"
                >
                  Next: Section {currentStep + 1}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting || !declarationAgreed}
                  className="px-8 py-3.5 bg-terracotta text-softwhite hover:bg-terracotta-hover border-2 border-ink shadow-brutal hover:shadow-brutal-lg transition font-mono text-sm font-bold uppercase tracking-wider disabled:opacity-50 flex items-center gap-2 rounded-xl"
                >
                  {isSubmitting ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin text-mustard" />
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Teacher Dossier</span>
                      <CheckCircle className="w-4 h-4 text-mustard" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="text-center font-mono text-xs text-ink-muted">
          Already verified as a teacher?{' '}
          <Link to="/login" className="font-bold text-burgundy underline hover:text-terracotta">
            Sign In to Teacher Studio
          </Link>
        </div>
      </div>
    </div>
  );
};
export default InstructorRegisterPage;
