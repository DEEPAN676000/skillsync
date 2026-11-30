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

  // Stepper state: 1 to 6
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [demoSuccessMsg, setDemoSuccessMsg] = useState('');

  // Step 1: Personal Info
  const [personalInfo, setPersonalInfo] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    password: '',
    phone: user?.phone || '',
    dob: '',
    gender: 'Prefer not to say',
    location: '',
    avatar: user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    intro: user?.bio || '',
  });

  // Step 2: Educational Background
  const [educationList, setEducationList] = useState<EducationItem[]>([
    {
      degree: "Bachelor's Degree",
      fieldOfStudy: '',
      institution: '',
      graduationYear: new Date().getFullYear() - 4,
      grade: '',
    },
  ]);

  // Step 3: Professional Experience
  const [experience, setExperience] = useState({
    totalYears: 3,
    currentRole: '',
    company: '',
    experienceSummary: '',
  });

  // Step 4: Teaching Info
  const [teachingInfo, setTeachingInfo] = useState({
    primarySkills: ['Design', 'Illustration'],
    secondarySkills: ['Art History', 'Drawing'],
    sampleCourseTitle: '',
    sampleCourseDescription: '',
    targetAudience: 'Beginners & intermediate practitioners',
    teachingMode: 'online' as 'online' | 'hybrid' | 'offline',
    preferredLanguages: ['English'],
    weeklyAvailabilityHours: 10,
    expectedHourlyRate: 1000,
  });

  const [newPrimarySkill, setNewPrimarySkill] = useState('');
  const [newSecondarySkill, setNewSecondarySkill] = useState('');

  // Step 5: Document Uploads
  const [documents, setDocuments] = useState<ApplicationDocument[]>([
    {
      documentType: 'resume',
      title: 'Curriculum Vitae / Resume',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileName: 'Instructor_CV.pdf',
      uploadedAt: new Date().toISOString(),
    },
  ]);

  const [declarationAgreed, setDeclarationAgreed] = useState(false);

  // One-Click Demo Autofill: Master (Elena Rostova) Across All 6 Steps
  const handleAutofillElena = () => {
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
      intro: 'Concert Violinist & Master Music Educator with over 12 years of performance and orchestra experience.',
    });
    setEducationList([
      {
        degree: "Master of Music",
        fieldOfStudy: "Violin Performance",
        institution: "The Juilliard School",
        graduationYear: 2014,
        grade: "Distinction",
      },
      {
        degree: "Bachelor of Arts",
        fieldOfStudy: "Music Theory",
        institution: "Royal Academy of Music",
        graduationYear: 2012,
        grade: "First Class",
      },
    ]);
    setExperience({
      totalYears: 12,
      currentRole: "Concertmaster & Senior Music Educator",
      company: "Vienna Chamber Orchestra",
      experienceSummary: "Extensive experience conducting masterclasses worldwide and preparing students for conservatory auditions.",
    });
    setTeachingInfo({
      primarySkills: ['Violin Technique', 'Bowing Mastery'],
      secondarySkills: ['Music Theory', 'Ear Training'],
      sampleCourseTitle: 'Mastering the Violin: From First Note to Expressive Vibrato',
      sampleCourseDescription: 'Comprehensive step-by-step masterclass covering ergonomic posture, intonation, and tone.',
      targetAudience: 'Beginner & Intermediate violinists',
      teachingMode: 'online',
      preferredLanguages: ['English', 'Russian', 'Italian'],
      weeklyAvailabilityHours: 16,
      expectedHourlyRate: 1200,
    });
    setDocuments([
      {
        documentType: 'resume',
        title: 'Elena_Rostova_Curriculum_Vitae.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileName: 'Elena_Rostova_CV.pdf',
        uploadedAt: '2026-01-10T00:00:00.000Z',
      },
      {
        documentType: 'education_cert',
        title: 'Juilliard_Master_Degree_Certificate.pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileName: 'Juilliard_Diploma.pdf',
        uploadedAt: '2026-01-10T00:00:00.000Z',
      },
    ]);
    setDeclarationAgreed(true);
    setErrorMsg('');
    setDemoSuccessMsg('Populated with Master (Elena Rostova) demo credentials across all 6 steps! All fields editable.');
  };

  useEffect(() => {
    if (searchParams.get('demo') === 'elena') {
      handleAutofillElena();
      const stepParam = Number(searchParams.get('step'));
      if (stepParam && stepParam >= 1 && stepParam <= 6) {
        setCurrentStep(stepParam);
      }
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

  // Add/Remove Education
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

  // Add/Remove Skill Tags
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

  const handleAddSecondarySkill = () => {
    if (newSecondarySkill.trim() && !teachingInfo.secondarySkills.includes(newSecondarySkill.trim())) {
      setTeachingInfo({
        ...teachingInfo,
        secondarySkills: [...teachingInfo.secondarySkills, newSecondarySkill.trim()],
      });
      setNewSecondarySkill('');
    }
  };

  const handleRemoveSecondarySkill = (tag: string) => {
    setTeachingInfo({
      ...teachingInfo,
      secondarySkills: teachingInfo.secondarySkills.filter((s) => s !== tag),
    });
  };

  // Add Document
  const handleSimulateDocumentUpload = (type: ApplicationDocument['documentType'], title: string) => {
    const fileName = `${title.replace(/\s+/g, '_')}_document.pdf`;
    const newDoc: ApplicationDocument = {
      documentType: type,
      title,
      fileName,
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploadedAt: new Date().toISOString(),
    };
    setDocuments([...documents.filter((d) => d.documentType !== type), newDoc]);
  };

  const handleRemoveDocument = (type: string) => {
    setDocuments(documents.filter((d) => d.documentType !== type));
  };

  // Step Validation
  const validateStep = (step: number): boolean => {
    setErrorMsg('');
    if (step === 1) {
      if (!personalInfo.fullName.trim() || !personalInfo.email.trim()) {
        setErrorMsg('Please enter your full name and valid email address.');
        return false;
      }
      if (!user && !personalInfo.password) {
        setErrorMsg('Please enter a secure password to create your account.');
        return false;
      }
    } else if (step === 2) {
      const empty = educationList.some((e) => !e.degree.trim() || !e.institution.trim());
      if (empty) {
        setErrorMsg('Please provide degree and institution names for each educational entry.');
        return false;
      }
    } else if (step === 3) {
      if (!experience.currentRole.trim() || !experience.company.trim()) {
        setErrorMsg('Please enter your current professional role and company/organization.');
        return false;
      }
    } else if (step === 4) {
      if (teachingInfo.primarySkills.length === 0) {
        setErrorMsg('Please specify at least one primary skill you plan to teach.');
        return false;
      }
      if (!teachingInfo.sampleCourseTitle.trim()) {
        setErrorMsg('Please provide a sample course or masterclass title.');
        return false;
      }
    } else if (step === 5) {
      const hasResume = documents.some((d) => d.documentType === 'resume');
      if (!hasResume) {
        setErrorMsg('A Curriculum Vitae / Resume is required to verify instructor credentials.');
        return false;
      }
    } else if (step === 6) {
      if (!declarationAgreed) {
        setErrorMsg('Please acknowledge the accuracy declaration to proceed.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 6));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitApplication = async () => {
    if (!validateStep(6)) return;

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      // If not logged in, first create account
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

      // Submit multi-step application
      const payload = {
        personalInfo,
        education: educationList,
        experience,
        teachingInfo,
        documents,
      };

      const res = await API.post('/teachers/apply', payload);
      setSuccessMsg('Your instructor application has been successfully submitted for verification!');
      setExistingStatus('pending_review');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to submit application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingStatus) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gallery">
        <div className="p-8 bg-gallery-canvas border-2 border-charcoal shadow-brutal text-center font-mono text-sm">
          <Sparkles className="w-8 h-8 text-forest mx-auto animate-spin mb-3" />
          Loading Instructor Application Dossier...
        </div>
      </div>
    );
  }

  // If application already submitted and pending/approved/rejected, show status dashboard
  if (existingStatus && existingStatus !== 'info_required') {
    return (
      <div className="min-h-[85vh] bg-gallery py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg rounded-2xl p-8 sm:p-10 space-y-8">
          <div className="flex items-center justify-between pb-6 border-b-2 border-charcoal/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-acid border border-charcoal text-[11px] font-mono font-bold uppercase tracking-wider text-charcoal mb-2 shadow-brutal-sm">
                Application Dossier #SS-TCH
              </div>
              <h1 className="text-3xl font-black font-display text-forest">
                Instructor Verification Status
              </h1>
            </div>
            <div className="w-12 h-12 rounded-xl bg-forest border-2 border-charcoal flex items-center justify-center text-acid shadow-brutal-sm">
              <GraduationCap className="w-6 h-6 text-acid" />
            </div>
          </div>

          {/* Quick Demo Studio Passes Helper */}
          <div className="p-4 rounded-xl bg-gallery-mat border-2 border-charcoal text-xs space-y-2.5 shadow-brutal-sm">
            <p className="font-mono text-[11px] font-bold flex items-center gap-1.5 text-charcoal uppercase">
              <Sparkles className="w-3.5 h-3.5 text-forest" /> Quick Demo Studio Passes:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/register/learner?demo=david')}
                className="px-3 py-1.5 rounded-lg bg-white text-charcoal font-mono text-xs font-bold border border-charcoal hover:bg-acid transition shadow-brutal-sm flex items-center gap-1.5"
              >
                <span>Apprentice (David)</span>
              </button>
              <button
                type="button"
                onClick={handleAutofillElena}
                className="px-3 py-1.5 rounded-lg bg-acid text-charcoal font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-forest" />
                <span>Master (Elena) – Edit 6-Step Dossier</span>
              </button>
            </div>
            {demoSuccessMsg && (
              <div className="text-[11px] font-mono font-bold text-forest bg-acid/40 px-2.5 py-1 rounded border border-forest/30 flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-forest shrink-0" />
                <span>{demoSuccessMsg}</span>
              </div>
            )}
          </div>

          {/* Status Progression Bar */}
          <div className="space-y-4 bg-gallery-mat/50 p-6 rounded-xl border border-charcoal/20">
            <h3 className="font-mono text-xs uppercase tracking-widest font-bold text-charcoal">
              Verification Milestones
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                className={`p-4 border-2 border-charcoal rounded-xl shadow-brutal-sm ${
                  existingStatus === 'pending_review' || existingStatus === 'under_verification' || existingStatus === 'approved' || existingStatus === 'verified'
                    ? 'bg-acid text-charcoal'
                    : 'bg-gallery-canvas opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                  <CheckCircle className="w-4 h-4 text-forest" />
                  <span>1. Submitted</span>
                </div>
                <p className="text-[11px] font-mono mt-1 text-charcoal/80">Application received</p>
              </div>

              <div
                className={`p-4 border-2 border-charcoal rounded-xl shadow-brutal-sm ${
                  existingStatus === 'under_verification' || existingStatus === 'approved' || existingStatus === 'verified'
                    ? 'bg-lavender text-charcoal'
                    : existingStatus === 'pending_review'
                    ? 'bg-tangerine/20 border-dashed text-charcoal'
                    : 'bg-gallery-canvas opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                  <Clock className="w-4 h-4 text-forest" />
                  <span>2. Verification</span>
                </div>
                <p className="text-[11px] font-mono mt-1 text-charcoal/80">Credentials in review</p>
              </div>

              <div
                className={`p-4 border-2 border-charcoal rounded-xl shadow-brutal-sm ${
                  existingStatus === 'approved' || existingStatus === 'verified'
                    ? 'bg-forest text-acid'
                    : existingStatus === 'rejected'
                    ? 'bg-rose text-charcoal'
                    : 'bg-gallery-canvas opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                  <ShieldCheck className="w-4 h-4" />
                  <span>3. Decision</span>
                </div>
                <p className="text-[11px] font-mono mt-1">
                  {existingStatus === 'approved' || existingStatus === 'verified'
                    ? 'Verified & Approved'
                    : existingStatus === 'rejected'
                    ? 'Application Rejected'
                    : 'Awaiting review'}
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Message Box */}
          <div className="p-6 rounded-xl border-2 border-charcoal bg-[#FAF7F2] space-y-3 shadow-brutal-sm">
            {existingStatus === 'pending_review' && (
              <>
                <div className="flex items-center gap-2 text-tangerine font-mono text-sm font-bold uppercase">
                  <Clock className="w-5 h-5" />
                  <span>Pending Administrator Review</span>
                </div>
                <p className="font-body text-charcoal text-sm leading-relaxed">
                  Your application has been received and queued for admin review. Our verification committee reviews certifications, teaching experience, and professional portfolios within 24 to 48 hours.
                </p>
              </>
            )}

            {existingStatus === 'under_verification' && (
              <>
                <div className="flex items-center gap-2 text-forest font-mono text-sm font-bold uppercase">
                  <Sparkles className="w-5 h-5 text-tangerine" />
                  <span>Under Active Verification</span>
                </div>
                <p className="font-body text-charcoal text-sm leading-relaxed">
                  Our verification team is currently validating your credentials and submitted documents. You will receive an in-app and email notification as soon as verification is finalized.
                </p>
              </>
            )}

            {(existingStatus === 'approved' || existingStatus === 'verified') && (
              <>
                <div className="flex items-center gap-2 text-forest font-mono text-sm font-bold uppercase">
                  <CheckCircle className="w-5 h-5 text-forest" />
                  <span>Congratulations! Instructor Dossier Approved</span>
                </div>
                <p className="font-body text-charcoal text-sm leading-relaxed">
                  Your instructor profile is fully verified and approved! You now have full clearance to publish paid courses, conduct live ateliers, and accept Free Demo classes from learners.
                </p>
                <div className="pt-2">
                  <Link
                    to="/dashboard/teacher"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest text-acid font-mono text-xs font-bold uppercase tracking-wider border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg transition"
                  >
                    Open Instructor Console
                    <ArrowRight className="w-4 h-4 text-acid" />
                  </Link>
                </div>
              </>
            )}

            {existingStatus === 'rejected' && (
              <>
                <div className="flex items-center gap-2 text-rose font-mono text-sm font-bold uppercase">
                  <AlertCircle className="w-5 h-5 text-charcoal" />
                  <span>Application Not Approved</span>
                </div>
                <p className="font-body text-charcoal text-sm leading-relaxed">
                  Your instructor application could not be approved at this time. Feedback from the verification committee:
                </p>
                <div className="p-3 bg-white border border-charcoal/30 font-mono text-xs text-charcoal rounded">
                  {adminNote || 'Document requirements and experience thresholds were not met.'}
                </div>
                <button
                  onClick={() => setExistingStatus(null)}
                  className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-acid text-charcoal font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm"
                >
                  Update & Re-Submit Application
                </button>
              </>
            )}
          </div>

          <div className="flex justify-between items-center pt-4">
            <Link to="/" className="font-mono text-xs text-charcoal/70 hover:text-charcoal underline">
              Return to Gallery Home
            </Link>
            <Link
              to="/dashboard/teacher"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gallery-canvas text-charcoal border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase hover:bg-acid transition"
            >
              Instructor Studio Console
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Multi-Step Registration Form
  return (
    <div className="min-h-[88vh] bg-gallery py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Placard */}
        <div className="bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-charcoal/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-acid border border-charcoal text-[10px] font-mono font-bold uppercase tracking-wider text-charcoal mb-2 shadow-brutal-sm rotate-[-1deg]">
                INSTRUCTOR ACCREDITATION PROGRAM
              </div>
              <h1 className="text-2xl sm:text-4xl font-black font-display text-forest">
                Instructor Registration & Dossier
              </h1>
              <p className="font-body text-sm text-charcoal/80 mt-1">
                Complete your professional credentials to publish paid courses and host free demo sessions.
              </p>
            </div>
            <div className="font-mono text-xs text-charcoal bg-lavender border-2 border-charcoal p-3 rounded-xl shadow-brutal-sm text-center">
              <span className="block text-[10px] uppercase font-bold text-charcoal/70">Step Progress</span>
              <span className="text-xl font-black text-forest">{currentStep} of 6</span>
            </div>
          </div>

          {/* Quick Demo Studio Passes Helper */}
          <div className="mt-6 p-4 rounded-xl bg-gallery-mat border-2 border-charcoal text-xs space-y-2.5 shadow-brutal-sm">
            <p className="font-mono text-[11px] font-bold flex items-center gap-1.5 text-charcoal uppercase">
              <Sparkles className="w-3.5 h-3.5 text-forest" /> Quick Demo Studio Passes:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/register/learner?demo=david')}
                className="px-3 py-1.5 rounded-lg bg-white text-charcoal font-mono text-xs font-bold border border-charcoal hover:bg-acid transition shadow-brutal-sm flex items-center gap-1.5"
              >
                <span>Apprentice (David)</span>
              </button>
              <button
                type="button"
                onClick={handleAutofillElena}
                className="px-3 py-1.5 rounded-lg bg-acid text-charcoal font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-forest" />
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

          {/* Step Navigation Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-6 font-mono text-xs font-bold uppercase">
            {[
              { num: 1, label: 'Personal', icon: User },
              { num: 2, label: 'Education', icon: GraduationCap },
              { num: 3, label: 'Experience', icon: Briefcase },
              { num: 4, label: 'Teaching', icon: BookOpen },
              { num: 5, label: 'Documents', icon: FileText },
              { num: 6, label: 'Review', icon: CheckCircle },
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
                  className={`p-2.5 border-2 border-charcoal rounded-xl flex flex-col items-center gap-1 transition ${
                    isActive
                      ? 'bg-acid text-charcoal shadow-brutal-sm -rotate-1'
                      : isDone
                      ? 'bg-gallery-mat text-forest border-charcoal/70'
                      : 'bg-gallery-canvas text-charcoal/50 border-charcoal/30'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] tracking-wider">{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="p-4 bg-rose/40 border-2 border-charcoal rounded-xl font-mono text-xs text-charcoal flex items-center gap-3 shadow-brutal-sm">
            <AlertCircle className="w-5 h-5 text-charcoal flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Step Content Container */}
        <div className="bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg rounded-2xl p-6 sm:p-10">
          {/* STEP 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="border-b-2 border-charcoal/10 pb-4">
                <h2 className="text-xl font-black font-display text-forest">1. Personal Information</h2>
                <p className="font-body text-xs text-charcoal/70">
                  Introduce yourself to the SkillSync curator board and your prospective learners.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    value={personalInfo.fullName}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                    placeholder="e.g. Elena Rostova"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={personalInfo.email}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                    disabled={!!user}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm disabled:opacity-60"
                    placeholder="instructor@skillsync.com"
                    required
                  />
                </div>

                {!user && (
                  <div className="space-y-1.5">
                    <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                      Create Password *
                    </label>
                    <input
                      type="password"
                      value={personalInfo.password}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, password: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                      placeholder="Minimum 8 characters"
                      required
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    value={personalInfo.phone}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={personalInfo.dob}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, dob: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">Gender</label>
                  <select
                    value={personalInfo.gender}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                    Location (City, Country)
                  </label>
                  <input
                    type="text"
                    value={personalInfo.location}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                    placeholder="e.g. Vienna, Austria or Bengaluru, India"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                    Profile Picture URL
                  </label>
                  <input
                    type="url"
                    value={personalInfo.avatar}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, avatar: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                    placeholder="https://..."
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal">
                    Short Bio / Professional Headline
                  </label>
                  <textarea
                    rows={3}
                    value={personalInfo.intro}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, intro: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
                    placeholder="Share your artistic background, teaching philosophy, and key accomplishments..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Educational Background */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b-2 border-charcoal/10 pb-4">
                <div>
                  <h2 className="text-xl font-black font-display text-forest">2. Educational Background</h2>
                  <p className="font-body text-xs text-charcoal/70">
                    List your academic degrees, conservatory training, or accredited diplomas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase hover:bg-forest hover:text-acid transition"
                >
                  <Plus className="w-4 h-4" />
                  Add Degree
                </button>
              </div>

              <div className="space-y-4">
                {educationList.map((edu, index) => (
                  <div
                    key={index}
                    className="p-5 bg-gallery-mat/40 border-2 border-charcoal rounded-xl space-y-4 relative"
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-bold text-forest uppercase">
                      <span>Degree #{index + 1}</span>
                      {educationList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveEducation(index)}
                          className="text-rose hover:text-charcoal transition flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                          Degree / Diploma *
                        </label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                          placeholder="e.g. Master of Music"
                          className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                          Field of Study *
                        </label>
                        <input
                          type="text"
                          value={edu.fieldOfStudy}
                          onChange={(e) => handleEducationChange(index, 'fieldOfStudy', e.target.value)}
                          placeholder="e.g. Violin Performance"
                          className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                          Institution / University *
                        </label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                          placeholder="e.g. The Juilliard School"
                          className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                            Graduation Year
                          </label>
                          <input
                            type="number"
                            value={edu.graduationYear}
                            onChange={(e) => handleEducationChange(index, 'graduationYear', Number(e.target.value))}
                            className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                            Grade / Honors
                          </label>
                          <input
                            type="text"
                            value={edu.grade || ''}
                            onChange={(e) => handleEducationChange(index, 'grade', e.target.value)}
                            placeholder="e.g. Distinction"
                            className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs focus:bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Professional Experience */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="border-b-2 border-charcoal/10 pb-4">
                <h2 className="text-xl font-black font-display text-forest">3. Professional Experience</h2>
                <p className="font-body text-xs text-charcoal/70">
                  Highlight your industry tenure, current position, and pedagogical background.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                    Total Years of Experience *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={experience.totalYears}
                    onChange={(e) => setExperience({ ...experience, totalYears: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                    Current Professional Role *
                  </label>
                  <input
                    type="text"
                    value={experience.currentRole}
                    onChange={(e) => setExperience({ ...experience, currentRole: e.target.value })}
                    placeholder="e.g. Concertmaster & Lead Violin Mentor"
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                    Company / Organization / Studio *
                  </label>
                  <input
                    type="text"
                    value={experience.company}
                    onChange={(e) => setExperience({ ...experience, company: e.target.value })}
                    placeholder="e.g. Vienna Chamber Philharmonic / Self-employed"
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                    Summary of Industry & Mentorship Experience
                  </label>
                  <textarea
                    rows={4}
                    value={experience.experienceSummary}
                    onChange={(e) => setExperience({ ...experience, experienceSummary: e.target.value })}
                    placeholder="Outline your performance history, students coached, masterclasses delivered, and technical expertise..."
                    className="w-full px-3.5 py-2.5 bg-gallery-canvas border-2 border-charcoal font-mono text-sm focus:bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Teaching Information */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="border-b-2 border-charcoal/10 pb-4">
                <h2 className="text-xl font-black font-display text-forest">4. Teaching Information</h2>
                <p className="font-body text-xs text-charcoal/70">
                  Outline the skills you teach, your sample course concept, and availability.
                </p>
              </div>

              <div className="space-y-5">
                {/* Primary Skills */}
                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1.5">
                    Primary Teaching Skills (Tags) *
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newPrimarySkill}
                      onChange={(e) => setNewPrimarySkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPrimarySkill())}
                      placeholder="Add primary skill (e.g. Classical Bowing)"
                      className="flex-1 px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddPrimarySkill}
                      className="px-4 py-2 bg-acid font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {teachingInfo.primarySkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-acid text-charcoal border border-charcoal font-mono text-xs font-bold rounded-lg shadow-brutal-sm"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemovePrimarySkill(skill)}
                          className="hover:text-tangerine"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Secondary Skills */}
                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1.5">
                    Secondary Skills
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newSecondarySkill}
                      onChange={(e) => setNewSecondarySkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSecondarySkill())}
                      placeholder="Add secondary skill (e.g. Music Theory)"
                      className="flex-1 px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddSecondarySkill}
                      className="px-4 py-2 bg-lavender font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {teachingInfo.secondarySkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-lavender text-charcoal border border-charcoal font-mono text-xs font-bold rounded-lg shadow-brutal-sm"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSecondarySkill(skill)}
                          className="hover:text-tangerine"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Sample Course Details */}
                <div className="p-4 bg-gallery-mat/30 border-2 border-charcoal rounded-xl space-y-3">
                  <span className="font-mono text-xs font-bold uppercase text-forest block">
                    Sample Course Proposal
                  </span>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-charcoal mb-1">
                      Sample Course Title *
                    </label>
                    <input
                      type="text"
                      value={teachingInfo.sampleCourseTitle}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, sampleCourseTitle: e.target.value })}
                      placeholder="e.g. Mastering the Violin: From First Note to Expressive Vibrato"
                      className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-charcoal mb-1">
                      Course Description & Objectives
                    </label>
                    <textarea
                      rows={2}
                      value={teachingInfo.sampleCourseDescription}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, sampleCourseDescription: e.target.value })}
                      placeholder="Brief overview of lessons, exercises, and outcomes..."
                      className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
                    />
                  </div>
                </div>

                {/* Logistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                      Teaching Mode
                    </label>
                    <select
                      value={teachingInfo.teachingMode}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, teachingMode: e.target.value as any })}
                      className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
                    >
                      <option value="online">Online (Live Jitsi)</option>
                      <option value="hybrid">Hybrid (Recorded + Live)</option>
                      <option value="offline">In-person Studio</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                      Weekly Availability
                    </label>
                    <input
                      type="number"
                      value={teachingInfo.weeklyAvailabilityHours}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, weeklyAvailabilityHours: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
                      placeholder="Hours / week"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1">
                      Expected Hourly Rate (₹)
                    </label>
                    <input
                      type="number"
                      value={teachingInfo.expectedHourlyRate}
                      onChange={(e) => setTeachingInfo({ ...teachingInfo, expectedHourlyRate: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-gallery-canvas border-2 border-charcoal font-mono text-xs"
                      placeholder="e.g. 1200"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Document Uploads */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="border-b-2 border-charcoal/10 pb-4">
                <h2 className="text-xl font-black font-display text-forest">5. Document Upload & Validation</h2>
                <p className="font-body text-xs text-charcoal/70">
                  Upload your CV, educational diplomas, and teaching certificates for verification. (Accepted formats: PDF, JPG, PNG).
                </p>
              </div>

              {/* Document Slots */}
              <div className="space-y-4">
                {[
                  {
                    type: 'resume' as const,
                    title: 'Curriculum Vitae / Resume *',
                    desc: 'Required document detailing education and work history.',
                  },
                  {
                    type: 'education_cert' as const,
                    title: 'Educational Degree / Diploma Certificate',
                    desc: 'Proof of highest completed degree or conservatory training.',
                  },
                  {
                    type: 'experience_cert' as const,
                    title: 'Experience Letter or Recommendation',
                    desc: 'Institutional or performance credential verification.',
                  },
                  {
                    type: 'portfolio' as const,
                    title: 'Portfolio / Intro Video or Reel',
                    desc: 'Link or PDF showcase of past student works or personal performances.',
                  },
                ].map((slot) => {
                  const uploaded = documents.find((d) => d.documentType === slot.type);
                  return (
                    <div
                      key={slot.type}
                      className="p-4 border-2 border-charcoal rounded-xl bg-gallery-mat/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold uppercase text-charcoal">
                            {slot.title}
                          </span>
                          {uploaded && (
                            <span className="px-2 py-0.5 bg-acid text-charcoal border border-charcoal text-[10px] font-mono font-bold uppercase">
                              Attached ✓
                            </span>
                          )}
                        </div>
                        <p className="font-body text-[11px] text-charcoal/70">{slot.desc}</p>
                        {uploaded && (
                          <div className="font-mono text-xs text-forest font-semibold pt-1">
                            File: {uploaded.fileName} (Validated PDF)
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {uploaded ? (
                          <>
                            <a
                              href={uploaded.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-white border border-charcoal font-mono text-xs hover:bg-gallery-canvas"
                            >
                              Preview
                            </a>
                            <button
                              type="button"
                              onClick={() => handleRemoveDocument(slot.type)}
                              className="px-3 py-1.5 bg-rose text-charcoal border border-charcoal font-mono text-xs font-bold hover:bg-charcoal hover:text-white transition"
                            >
                              Remove
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSimulateDocumentUpload(slot.type, slot.title)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest text-acid border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase hover:bg-tangerine hover:text-white transition"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Upload PDF
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: Final Review & Submission */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="border-b-2 border-charcoal/10 pb-4">
                <h2 className="text-xl font-black font-display text-forest">6. Final Review & Submission</h2>
                <p className="font-body text-xs text-charcoal/70">
                  Carefully verify your dossier before submitting to the administrator accreditation queue.
                </p>
              </div>

              {/* Dossier Summary Card */}
              <div className="p-6 bg-gallery-mat/50 border-2 border-charcoal rounded-xl space-y-4 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-charcoal/20">
                  <div>
                    <span className="text-[10px] uppercase text-charcoal/60 font-bold block">Applicant Name</span>
                    <span className="text-sm font-bold text-forest">{personalInfo.fullName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-charcoal/60 font-bold block">Contact Email</span>
                    <span className="text-sm font-bold text-forest">{personalInfo.email}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-charcoal/60 font-bold block">Experience</span>
                    <span className="text-sm font-bold text-forest">{experience.totalYears} Years • {experience.currentRole}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-charcoal/60 font-bold block">Teaching Mode & Fee</span>
                    <span className="text-sm font-bold text-forest">{teachingInfo.teachingMode.toUpperCase()} • ₹{teachingInfo.expectedHourlyRate}/hr</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase text-charcoal/60 font-bold block mb-1">Primary Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {teachingInfo.primarySkills.map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-acid border border-charcoal text-[11px] font-bold">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase text-charcoal/60 font-bold block mb-1">Attached Credentials</span>
                  <div className="space-y-1">
                    {documents.map((d) => (
                      <div key={d.documentType} className="flex items-center gap-2 text-forest font-semibold">
                        <CheckCircle className="w-3.5 h-3.5 text-forest" />
                        <span>{d.title} ({d.fileName})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Declaration Checkbox */}
              <div className="p-4 bg-[#FAF7F2] border-2 border-charcoal rounded-xl flex items-start gap-3">
                <input
                  type="checkbox"
                  id="declaration"
                  checked={declarationAgreed}
                  onChange={(e) => setDeclarationAgreed(e.target.checked)}
                  className="mt-1 w-4 h-4 text-forest border-2 border-charcoal rounded focus:ring-forest"
                />
                <label htmlFor="declaration" className="font-mono text-xs text-charcoal leading-relaxed cursor-pointer">
                  I hereby declare that all educational certificates, work history, and identity details provided in this application are accurate and genuine. I understand that only verified/approved instructors can publish paid courses and receive paid enrollments.
                </label>
              </div>
            </div>
          )}

          {/* Stepper Footer Controls */}
          <div className="flex items-center justify-between pt-8 border-t-2 border-charcoal/10">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gallery-canvas text-charcoal border-2 border-charcoal shadow-brutal-sm font-mono text-xs font-bold uppercase hover:bg-gallery-mat transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>
            ) : (
              <div />
            )}

            {currentStep < 6 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-acid text-charcoal border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg transition font-mono text-xs font-bold uppercase tracking-wider"
              >
                Continue to Step {currentStep + 1}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting || !declarationAgreed}
                onClick={handleSubmitApplication}
                className="inline-flex items-center gap-2 px-8 py-3 bg-forest text-acid border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg transition font-mono text-sm font-black uppercase tracking-wider disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-acid" />
                    <span>Submitting Application...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 text-acid" />
                    <span>Submit Instructor Application</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
