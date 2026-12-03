import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Edit2,
  X,
  Film,
  Image as ImageIcon,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import storageService from '../services/storageService.js';
import sessionMedia from '../services/sessionMedia.js';
import { ALL_SKILLS_LIST } from '../mockData/index.js';
import { KYCStatus, TeacherCertificate, PortfolioItem, CertificateAICheckResult } from '../types/index.js';
import {
  calculateAge,
  formatCurrencyINR,
  formatDateIST,
  getPasswordStrength,
  isValidEmail,
  isValidFullName,
  isValidIndianPhone,
  isValidPassword,
  maskAadhaarRef,
} from '../utils/formatters.js';
import { Stepper } from '../components/common/Stepper.js';
import { FormField } from '../components/common/FormField.js';
import { FileUpload, UploadedFileMeta } from '../components/common/FileUpload.js';
import { StatusPill } from '../components/common/StatusPill.js';
import { Button } from '../components/common/Button.js';
import { Modal } from '../components/common/Modal.js';

const DRAFT_KEY = 'skillsync_teacher_draft';

const CERT_TYPES = [
  'Educational Certificates',
  'Professional Certificates',
  'Course Completion Certificates',
  'Dance Certificates',
  'Music Certificates',
  'Workshop Certificates',
  'Experience Certificates',
  'Other Supporting Documents',
];

const DAYS_LIST = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const LANGUAGES_LIST = ['English', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Telugu', 'Bengali', 'Malayalam'];

export const InstructorRegisterPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.teacherProfile) {
      navigate('/dashboard/teacher', { replace: true });
    }
  }, [user, navigate]);

  const isAddingRoleToExisting = Boolean(user && !user.teacherProfile);

  const loadDraft = () => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const draft = !isAddingRoleToExisting ? loadDraft() : null;

  // Steps 1..6 + Step 7 = Final Review & Submit
  const [step, setStep] = useState<number>(isAddingRoleToExisting ? 3 : draft?.step || 1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1: Personal Info
  const [fullName, setFullName] = useState(user?.fullName || draft?.fullName || '');
  const [email, setEmail] = useState(user?.email || draft?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState(user?.phone || draft?.phone || '');
  const [dob, setDob] = useState(user?.dob || draft?.dob || '');
  const [location, setLocation] = useState(user?.location || draft?.location || '');
  const [avatarFile, setAvatarFile] = useState<UploadedFileMeta | null>(draft?.avatarFile || null);
  const [bio, setBio] = useState(user?.bio || draft?.bio || '');

  // Step 2: Identity Verification (KYC + Email/Phone demo OTP 123456)
  const [emailVerified, setEmailVerified] = useState(Boolean(user?.emailVerified));
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneVerified, setPhoneVerified] = useState(Boolean(user?.phoneVerified));
  const [phoneCodeSent, setPhoneCodeSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState('');
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [maskedIdRef, setMaskedIdRef] = useState(user?.maskedIdRef || '');
  const [idDocFile, setIdDocFile] = useState<UploadedFileMeta | null>(null);
  const [selfieFile, setSelfieFile] = useState<UploadedFileMeta | null>(null);
  const [kycStatus, setKycStatus] = useState<KYCStatus>(user?.kycStatus || 'Not Started');
  const [kycVerifying, setKycVerifying] = useState(false);

  // Step 3: Teaching Information
  const [skills, setSkills] = useState<string[]>(draft?.skills || ['Music']);
  const [customSkill, setCustomSkill] = useState('');
  const [experienceYears, setExperienceYears] = useState<string>(draft?.experienceYears || '3');
  const [teachingExperience, setTeachingExperience] = useState(draft?.teachingExperience || '');
  const [currentProfession, setCurrentProfession] = useState(draft?.currentProfession || '');
  const [previousTeachingExperience, setPreviousTeachingExperience] = useState(draft?.previousTeachingExperience || '');
  const mode = 'Online' as const;
  const [languages, setLanguages] = useState<string[]>(draft?.languages || ['English']);
  const [availableDays, setAvailableDays] = useState<string[]>(draft?.availableDays || ['Monday', 'Wednesday', 'Saturday']);
  const [startTime, setStartTime] = useState(draft?.startTime || '10:00');
  const [endTime, setEndTime] = useState(draft?.endTime || '19:00');
  const [classDurationMinutes, setClassDurationMinutes] = useState<number>(draft?.classDurationMinutes || 60);
  const [openToSkillExchange, setOpenToSkillExchange] = useState<boolean>(draft?.openToSkillExchange ?? true);
  const [exchangeDesiredSkills, setExchangeDesiredSkills] = useState<string[]>(
    draft?.exchangeDesiredSkills || ['Cooking', 'Language Learning']
  );

  // Step 4: Certificates + Resume + Skill Assessment + AI Check Preview
  const [resumeFile, setResumeFile] = useState<UploadedFileMeta | null>(draft?.resumeFile || null);
  const [resumeSummary, setResumeSummary] = useState<string>(draft?.resumeSummary || '');
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<number, number>>({});
  const [assessmentScore, setAssessmentScore] = useState<number>(draft?.assessmentScore || 0);
  const [assessmentPassed, setAssessmentPassed] = useState<boolean>(Boolean(draft?.assessmentPassed));
  const [certificates, setCertificates] = useState<TeacherCertificate[]>(draft?.certificates || []);
  const [certName, setCertName] = useState('');
  const [certOrg, setCertOrg] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certType, setCertType] = useState(CERT_TYPES[0]);
  const [certFile, setCertFile] = useState<UploadedFileMeta | null>(null);
  const [certAiChecking, setCertAiChecking] = useState(false);
  const [pendingCertAiCheck, setPendingCertAiCheck] = useState<CertificateAICheckResult | null>(null);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [confirmRemoveCertId, setConfirmRemoveCertId] = useState<string | null>(null);

  // Step 5: Portfolio
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(draft?.portfolio || []);
  const [portTitle, setPortTitle] = useState('');
  const [portCategory, setPortCategory] = useState('Work image');
  const [portCaption, setPortCaption] = useState('');
  const [portUrl, setPortUrl] = useState('');
  const [portFile, setPortFile] = useState<UploadedFileMeta | null>(null);
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  // Step 6: Fees
  const [pricePerClass, setPricePerClass] = useState<string>(draft?.pricePerClass || '600');
  const [monthlyFee, setMonthlyFee] = useState<string>(draft?.monthlyFee || '1800');
  const [hasFreeDemo, setHasFreeDemo] = useState<boolean>(draft?.hasFreeDemo ?? true);
  const [demoDurationMinutes, setDemoDurationMinutes] = useState<15 | 30>(draft?.demoDurationMinutes || 30);

  // Draft save (non-sensitive only)
  useEffect(() => {
    if (isAddingRoleToExisting || submitted) return;
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          step: Math.min(step, 6),
          fullName,
          email,
          phone,
          dob,
          location,
          avatarFile,
          bio,
          skills,
          experienceYears,
          teachingExperience,
          currentProfession,
          previousTeachingExperience,
          mode,
          languages,
          availableDays,
          startTime,
          endTime,
          classDurationMinutes,
          certificates,
          portfolio,
          pricePerClass,
          monthlyFee,
          hasFreeDemo,
          demoDurationMinutes,
        })
      );
    } catch {
      // ignore
    }
  }, [
    step,
    fullName,
    email,
    phone,
    dob,
    location,
    avatarFile,
    bio,
    skills,
    experienceYears,
    teachingExperience,
    currentProfession,
    previousTeachingExperience,
    mode,
    languages,
    availableDays,
    startTime,
    endTime,
    classDurationMinutes,
    certificates,
    portfolio,
    pricePerClass,
    monthlyFee,
    hasFreeDemo,
    demoDurationMinutes,
    isAddingRoleToExisting,
    submitted,
  ]);

  useEffect(() => {
    const isDirty = Boolean(fullName || bio || email) && !submitted;
    const onUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [fullName, bio, email, submitted]);

  // Quick Demo Autofill (Sample unregistered teacher across all 6 steps)
  const handleFillSampleTeacher = () => {
    const rand = Math.floor(100 + Math.random() * 899);
    setFullName('Kavya Nair');
    setEmail(`kavya.teacher${rand}@skillsync.demo`);
    setPassword('Teacher123');
    setConfirmPassword('Teacher123');
    setPhone(`98${Math.floor(10000000 + Math.random() * 89999999)}`);
    setDob('1992-07-18');
    setLocation('Bengaluru, Karnataka');
    setBio('Classical Bharatanatyam and watercolor artist with 8 years of live workshop and 1-on-1 teaching experience.');

    setEmailVerified(true);
    setPhoneVerified(true);
    setMaskedIdRef(`XXXX XXXX ${Math.floor(1000 + Math.random() * 8999)}`);
    setIdDocFile({
      mediaId: 'sample_tid',
      fileName: 'teacher_id_doc.pdf',
      fileType: 'application/pdf',
      fileSize: 150000,
    });
    setSelfieFile({
      mediaId: 'sample_tselfie',
      fileName: 'teacher_selfie.jpg',
      fileType: 'image/jpeg',
      fileSize: 112000,
    });
    setKycStatus('Verified');

    setSkills(['Bharatanatyam', 'Watercolor', 'Drawing']);
    setExperienceYears('8');
    setCurrentProfession('Dance & Visual Arts Educator');
    setTeachingExperience('8 years teaching children and working professionals in live online classes.');
    setPreviousTeachingExperience('Lead faculty at Kala Studio Bengaluru for 5 years.');
    setLanguages(['English', 'Hindi', 'Malayalam']);
    setAvailableDays(['Tuesday', 'Thursday', 'Saturday', 'Sunday']);
    setStartTime('09:00');
    setEndTime('20:00');
    setClassDurationMinutes(60);

    setCertificates([
      {
        id: 'cert_sample_1',
        name: 'Nritya Praveen Classical Certificate',
        issuingOrganization: 'Kalakshetra Arts Academy',
        issueDate: '2016-05-12',
        type: 'Dance Certificates',
        fileName: 'nritya_praveen.pdf',
        status: 'Under Review',
        aiCheck: {
          status: 'Completed',
          indicator: 'Unable to determine',
          aiProbabilityEstimate: 14,
          summary: 'Preliminary check complete. Kept under category review until demo evaluation passes.',
          checkedAt: new Date().toISOString(),
        },
        uploadedAt: new Date().toISOString(),
      },
    ]);
    setResumeFile({
      mediaId: 'sample_resume',
      fileName: 'kavya_nair_cv.pdf',
      fileType: 'application/pdf',
      fileSize: 184000,
    });
    setResumeSummary('8 years coaching live online dance & watercolor classes.');
    setAssessmentAnswers({ 0: 1, 1: 0, 2: 2 });
    setAssessmentScore(100);
    setAssessmentPassed(true);
    setOpenToSkillExchange(true);
    setExchangeDesiredSkills(['Guitar', 'Language Learning']);

    setPortfolio([
      {
        id: 'port_sample_1',
        title: 'Studio Movement Study',
        type: 'image',
        categoryTag: 'Performance video',
        caption: 'Classical rhythm and posture workshop session.',
        mediaUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&q=80&w=600',
        createdAt: new Date().toISOString(),
      },
    ]);

    setPricePerClass('550');
    setMonthlyFee('1800');
    setHasFreeDemo(true);
    setDemoDurationMinutes(30);
    setErrors({});
    setFormError('');
    showToast('Sample teacher details filled', 'success');
  };

  const age = calculateAge(dob);
  const strength = getPasswordStrength(password);
  const categoryCoverage = storageService.analyzeSkillCategoryCoverage(skills, user?.id);

  const assessmentQuestions = [
    {
      q: `When teaching a live 30-min online ${skills[0] || 'skill'} free demo, what builds the strongest learner trust?`,
      options: [
        'Skip practice and show slides only',
        'Assess baseline comfort, teach one practical takeaway, and give actionable feedback',
        'Ask for full monthly payment before demonstrating',
      ],
      correct: 1,
    },
    {
      q: 'If a beginner struggles with a core technique over video call, how should you adjust?',
      options: [
        'Slow down, break it into a 2-step drill, and verify camera/audio framing',
        'Move on immediately to advanced repertoire',
        'Tell them to learn offline instead',
      ],
      correct: 0,
    },
    {
      q: 'Which statement accurately describes SkillSync teacher verification?',
      options: [
        'AI upload scan alone guarantees certificate authenticity',
        'Verification completes automatically on upload',
        'Identity KYC, qualifications/resume, skill assessment, and category demo evaluation are all required',
      ],
      correct: 2,
    },
  ];

  const handleGradeAssessment = () => {
    if (Object.keys(assessmentAnswers).length < assessmentQuestions.length) {
      setErrors((prev) => ({ ...prev, assessment: 'Answer all 3 skill assessment prompts first.' }));
      return;
    }
    let correctCount = 0;
    assessmentQuestions.forEach((item, idx) => {
      if (assessmentAnswers[idx] === item.correct) correctCount += 1;
    });
    const scorePct = Math.round((correctCount / assessmentQuestions.length) * 100);
    setAssessmentScore(scorePct);
    const passed = scorePct >= 67;
    setAssessmentPassed(passed);
    setErrors((prev) => ({ ...prev, assessment: '' }));
    showToast(
      passed ? `Skill assessment passed (${scorePct}%)` : `Score ${scorePct}% — review answers & retry (67%+ required)`,
      passed ? 'success' : 'error'
    );
  };

  const validateStep1 = (): boolean => {
    if (isAddingRoleToExisting) {
      if (age < 18) {
        setFormError('Teachers must be 18 or older.');
        return false;
      }
      return true;
    }
    const e: Record<string, string> = {};
    if (!isValidFullName(fullName)) e.fullName = 'Enter 2–60 letters and spaces only.';
    if (!isValidEmail(email)) e.email = 'Enter a valid email address.';
    if (!isValidPassword(password)) e.password = 'At least 8 characters with a letter and a number.';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match.';
    if (!isValidIndianPhone(phone)) e.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!dob || age < 18 || age > 100) e.dob = 'Teachers must be 18 or older.';
    if (!location.trim()) e.location = 'Location is required.';
    if (bio.trim().length < 30 || bio.trim().length > 300) {
      e.bio = 'Bio must be between 30 and 300 characters.';
    }

    const dupMsg = storageService.checkDuplicateIdentity({ email, phone });
    if (dupMsg && !e.email && !e.phone) {
      setFormError(dupMsg);
      setErrors(e);
      return false;
    }

    setErrors(e);
    setFormError('');
    return Object.keys(e).length === 0;
  };

  const validateStep3 = (): boolean => {
    const e: Record<string, string> = {};
    if (skills.length === 0) e.skills = 'Select at least one skill to teach.';
    const expNum = Number(experienceYears);
    if (experienceYears === '' || isNaN(expNum) || !Number.isInteger(expNum) || expNum < 0 || expNum > 60) {
      e.experienceYears = 'Enter whole years between 0 and 60.';
    }
    if (!currentProfession.trim()) e.currentProfession = 'Enter your current profession.';
    if (teachingExperience.trim().length > 300) e.teachingExperience = 'Maximum 300 characters.';
    if (previousTeachingExperience.trim().length > 300) e.previousTeachingExperience = 'Maximum 300 characters.';
    if (languages.length === 0) e.languages = 'Select at least one language.';
    if (availableDays.length === 0) e.availableDays = 'Select at least one available day.';
    if (!startTime || !endTime || endTime <= startTime) {
      e.timings = 'End time must be after start time.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep6 = (): boolean => {
    const e: Record<string, string> = {};
    const ppc = Number(pricePerClass);
    const mf = Number(monthlyFee);
    if (pricePerClass === '' || isNaN(ppc) || ppc < 0 || ppc > 100000) {
      e.pricePerClass = 'Enter a fee between ₹0 and ₹1,00,000.';
    }
    if (monthlyFee === '' || isNaN(mf) || mf < 0 || mf > 100000) {
      e.monthlyFee = 'Enter a monthly fee between ₹0 and ₹1,00,000.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    setFormError('');
    if (step === 1 && !validateStep1()) return;
    if (step === 3 && !validateStep3()) return;
    if (step === 6 && !validateStep6()) return;
    setStep((s) => Math.min(7, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerifyIdentity = () => {
    const cleanDigits = aadhaarDigits.replace(/\D/g, '');
    if (cleanDigits.length !== 12 || !idDocFile || !selfieFile) return;

    const ref = maskAadhaarRef(cleanDigits);
    const dupMsg = storageService.checkDuplicateIdentity({ maskedIdRef: ref });
    if (dupMsg) {
      setFormError(dupMsg);
      return;
    }

    setMaskedIdRef(ref);
    setAadhaarDigits('');
    setKycStatus('Under Review');
    setKycVerifying(true);
    showToast('KYC verification started', 'info');

    setTimeout(() => {
      setKycStatus('Verified');
      setKycVerifying(false);
      showToast('Identity verified', 'success');
    }, 3000);
  };

  const handleCertFileUpload = (meta: UploadedFileMeta | null) => {
    setCertFile(meta);
    setPendingCertAiCheck(null);
    if (!meta) {
      setCertAiChecking(false);
      return;
    }
    // Immediately trigger automatic AI-assisted preliminary checking simulation
    setCertAiChecking(true);
    setTimeout(() => {
      const checkRes = storageService.generateCertificateAICheck(meta.fileName, meta.fileSize);
      setPendingCertAiCheck(checkRes);
      setCertAiChecking(false);
    }, 1400);
  };

  const handleSaveCertificate = () => {
    const ce: Record<string, string> = {};
    if (!certName.trim()) ce.certName = 'Certificate name is required.';
    if (!certOrg.trim()) ce.certOrg = 'Issuing organization is required.';
    if (!certDate) {
      ce.certDate = 'Issue date is required.';
    } else if (new Date(certDate) > new Date()) {
      ce.certDate = 'Issue date cannot be in the future.';
    }
    if (!certFile) ce.certFile = 'Upload a PDF, JPG, or PNG certificate.';

    if (Object.keys(ce).length > 0) {
      setErrors(ce);
      return;
    }

    // Important: AI detection must NEVER auto-reject a certificate.
    // Separate verification status rule (demo: "test" in title triggers manual "Document is not clear" rejection).
    const isRejectedTest = certName.toLowerCase().includes('test');
    const status: TeacherCertificate['status'] = isRejectedTest ? 'Rejected' : 'Pending Review';
    const aiCheckResult =
      pendingCertAiCheck || storageService.generateCertificateAICheck(certFile!.fileName, certFile!.fileSize);

    const item: TeacherCertificate = {
      id: editingCertId || `cert_${Date.now()}`,
      name: certName.trim(),
      issuingOrganization: certOrg.trim(),
      issueDate: certDate,
      type: certType,
      fileName: certFile!.fileName,
      status,
      rejectionReason: isRejectedTest ? 'Document is not clear.' : undefined,
      aiCheck: aiCheckResult,
      uploadedAt: new Date().toISOString(),
    };

    if (editingCertId) {
      setCertificates((prev) => prev.map((c) => (c.id === editingCertId ? item : c)));
      setEditingCertId(null);
    } else {
      setCertificates((prev) => [...prev, item]);
      // Keep new skill category certificates Pending Review; existing categories move to Under Review (never auto-verified)
      if (!isRejectedTest && !categoryCoverage.isNewSkillCategory) {
        setTimeout(() => {
          setCertificates((prev) =>
            prev.map((c) => (c.id === item.id ? { ...c, status: 'Under Review' } : c))
          );
        }, 1000);
      }
    }

    setCertName('');
    setCertOrg('');
    setCertDate('');
    setCertFile(null);
    setPendingCertAiCheck(null);
    setCertAiChecking(false);
    setErrors({});
    showToast(
      isRejectedTest ? 'Certificate flagged in manual review' : 'Certificate added with AI preview check',
      isRejectedTest ? 'error' : 'success'
    );
  };

  const handleAddPortfolioItem = () => {
    if (portfolio.length >= 12) {
      setErrors({ port: 'Maximum 12 portfolio items allowed.' });
      return;
    }
    const cleanUrl = portUrl.trim();
    if (!portTitle.trim() || (!portFile && !cleanUrl)) {
      setErrors({ port: 'Add a title and either upload a file or enter a portfolio link.' });
      return;
    }
    const blobUrl = portFile ? sessionMedia.getUrl(portFile.mediaId) || undefined : undefined;
    const isVid = portFile
      ? portFile.fileType.startsWith('video/') || /\.(mp4|webm)$/i.test(portFile.fileName)
      : false;

    const newItem: PortfolioItem = {
      id: `port_${Date.now()}`,
      title: portTitle.trim(),
      type: cleanUrl && !portFile ? 'link' : isVid ? 'video' : 'image',
      categoryTag: portCategory,
      caption: portCaption.trim() || portTitle.trim(),
      mediaUrl: blobUrl,
      externalUrl: cleanUrl || undefined,
      fileName: portFile?.fileName,
      mediaId: portFile?.mediaId,
      createdAt: new Date().toISOString(),
    };

    setPortfolio((prev) => [...prev, newItem]);
    setPortTitle('');
    setPortCaption('');
    setPortUrl('');
    setPortFile(null);
    setErrors({});
    showToast('Portfolio item added', 'success');
  };

  const overallVerificationStatus =
    !categoryCoverage.isNewSkillCategory &&
    kycStatus === 'Verified' &&
    assessmentPassed &&
    certificates.some((c) => c.status === 'Verified')
      ? 'Verified'
      : certificates.length > 0 || kycStatus !== 'Not Started' || assessmentPassed
      ? 'In Review'
      : 'Incomplete';

  const handleSubmitFinal = () => {
    if (!validateStep6()) {
      setStep(6);
      return;
    }
    setSubmitting(true);
    setFormError('');

    try {
      const teacherProfileData = {
        title: `${skills[0] || 'Skill'} Instructor & Mentor`,
        bio: bio.trim(),
        skills,
        experienceYears: Number(experienceYears) || 0,
        teachingExperience: teachingExperience.trim(),
        currentProfession: currentProfession.trim(),
        previousTeachingExperience: previousTeachingExperience.trim(),
        mode,
        languages,
        location: location.trim(),
        availableDays,
        startTime,
        endTime,
        classDurationMinutes,
        pricePerClass: Number(pricePerClass) || 0,
        monthlyFee: Number(monthlyFee) || 0,
        hasFreeDemo,
        demoDurationMinutes,
        verificationStatus: overallVerificationStatus as any,
        certificates,
        portfolio,
        resume: resumeFile
          ? {
              fileName: resumeFile.fileName,
              fileSize: resumeFile.fileSize,
              uploadedAt: new Date().toISOString(),
              summary: resumeSummary.trim() || undefined,
            }
          : undefined,
        openToSkillExchange,
        exchangeDesiredSkills: openToSkillExchange ? exchangeDesiredSkills : [],
        verificationBreakdown: {
          identityKyc: kycStatus === 'Verified' ? ('Verified' as const) : ('Pending' as const),
          qualifications: certificates.some((c) => c.status === 'Verified')
            ? ('Verified' as const)
            : certificates.length > 0
            ? ('Pending Review' as const)
            : ('Incomplete' as const),
          skillAssessment: {
            status: assessmentPassed ? ('Passed' as const) : ('Not Taken' as const),
            score: assessmentScore,
            completedAt: assessmentPassed ? new Date().toISOString() : undefined,
            primarySkill: skills[0],
          },
          demoEvaluation: {
            status: 'Pending Evaluation' as const,
            notes: categoryCoverage.isNewSkillCategory
              ? `First-time teacher in a new skill category (${categoryCoverage.uncoveredSkills.join(', ')}). Kept Pending until specialist evaluation completes.`
              : `Queued for category evaluation (${categoryCoverage.reviewers.map((r) => r.name).join(', ') || 'Platform reviewers'}).`,
          },
          isNewSkillCategory: categoryCoverage.isNewSkillCategory,
          newSkillNames: categoryCoverage.uncoveredSkills,
          categoryReviewersAvailable: categoryCoverage.reviewers.map((r) => r.name),
        },
      };

      if (isAddingRoleToExisting && user) {
        storageService.activateTeacherRoleForExistingUser(user.id, teacherProfileData, bio.trim());
        refreshUser();
        setSubmitted(true);
        showToast('Teacher profile activated!', 'success');
        navigate('/dashboard/teacher');
        return;
      }

      const avatarPreview = avatarFile ? sessionMedia.getUrl(avatarFile.mediaId) || undefined : undefined;
      const created = storageService.registerTeacher({
        fullName,
        email,
        password,
        phone,
        dob,
        location,
        avatar: avatarPreview,
        bio: bio.trim(),
        kycStatus,
        maskedIdRef: maskedIdRef || undefined,
        emailVerified,
        phoneVerified,
        teacherProfileData,
      });

      if (kycStatus === 'Under Review') {
        setTimeout(() => {
          storageService.updateKycStatus(created.id, 'Verified', maskedIdRef);
          refreshUser();
        }, 3000);
      }

      sessionStorage.removeItem(DRAFT_KEY);
      refreshUser();
      setSubmitted(true);
      showToast('Teacher profile submitted!', 'success');
      navigate('/dashboard/teacher');
    } catch (err: any) {
      setFormError(err.message || 'Could not submit teacher profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepDefinitions = [
    { id: 1, label: 'Personal' },
    { id: 2, label: 'KYC Check' },
    { id: 3, label: 'Teaching' },
    { id: 4, label: 'Certificates' },
    { id: 5, label: 'Portfolio' },
    { id: 6, label: 'Fees' },
  ];

  const kycTrackerPoints = [
    { label: 'Email', done: emailVerified },
    { label: 'Phone', done: phoneVerified },
    { label: 'Identity', done: Boolean(maskedIdRef && idDocFile) },
    { label: 'Selfie', done: Boolean(selfieFile) },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] cyber-grid-bg py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-[#FFFFFF] border border-[#111111] rounded-none p-6 sm:p-10 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2.5 border-b border-[#E5E5E5] pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#D7FF38] text-[#111111] border border-[#111111] font-mono text-[11px] font-bold uppercase tracking-widest rounded-none">
            <GraduationCap className="w-3.5 h-3.5" />
            {isAddingRoleToExisting ? '/ACTIVATE TEACHER PROFILE' : '/01 TEACHER REGISTRATION'}
          </div>
          <h1 className="font-anton text-4xl sm:text-5xl uppercase text-[#111111] leading-none">
            {isAddingRoleToExisting ? 'BECOME A TEACHER' : 'START TEACHING'}
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#555555] max-w-xl mx-auto">
            Share your skills online, set your own availability and fees, and host free live demo classes.
          </p>
        </div>

        {/* TOP Quick Demo Autofill (New signups only) */}
        {!isAddingRoleToExisting && (
          <div className="p-4 sm:p-5 rounded-none bg-[#F7F7F7] border border-[#111111] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs sm:text-sm font-bold uppercase text-[#111111] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#8655FF]" />
                Quick Demo Registration
              </p>
              <p className="font-sans text-xs sm:text-sm text-[#555555] mt-0.5">
                Fill all 6 sections with sample teacher details for instant testing.
              </p>
            </div>
            <Button type="button" variant="teacher" size="sm" onClick={handleFillSampleTeacher}>
              FILL SAMPLE TEACHER DETAILS
            </Button>
          </div>
        )}

        {isAddingRoleToExisting && user && (
          <div className="p-4 rounded-none bg-[#D7FF38] border border-[#111111] flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold text-[#111111] uppercase">
                Signed in as {user.fullName} ({user.email})
              </p>
              <p className="font-sans text-xs text-[#111111]">
                Your basic info and KYC status carry over automatically.
              </p>
            </div>
            <StatusPill status={user.kycStatus} />
          </div>
        )}

        {/* Stepper (Steps 1-6) */}
        <Stepper
          roleTheme="teacher"
          currentStep={Math.min(step, 6)}
          onStepClick={(target) => {
            if (isAddingRoleToExisting && target < 3) return;
            setStep(target);
          }}
          steps={stepDefinitions}
        />

        {formError && (
          <div
            role="alert"
            className="p-4 rounded-none bg-[#111111] border border-[#111111] text-[#D7FF38] font-mono text-xs font-bold flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
            {formError.includes('log in') && (
              <Link to="/login" className="underline text-[#FFFFFF] shrink-0">
                Log In →
              </Link>
            )}
          </div>
        )}

        {/* STEP 1: PERSONAL INFO */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-anton text-2xl uppercase text-[#111111]">01 // PERSONAL INFORMATION</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Full Legal Name" htmlFor="t-name" required error={errors.fullName}>
                <input
                  id="t-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Kavya Nair"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                />
              </FormField>

              <FormField label="Email Address" htmlFor="t-email" required error={errors.email}>
                <input
                  id="t-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kavya@example.com"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                />
              </FormField>

              <FormField
                label="Password"
                htmlFor="t-pass"
                required
                error={errors.password}
                helperText="Min 8 characters with a letter and a number."
              >
                <div className="relative">
                  <input
                    id="t-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 pr-11 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1.5 p-2 text-[#888888] hover:text-[#111111]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-3 gap-1">
                      {[1, 2, 3].map((b) => (
                        <div
                          key={b}
                          className={`h-1.5 rounded-none ${
                            strength.score >= b
                              ? strength.score === 1
                                ? 'bg-[#111111]'
                                : strength.score === 2
                                ? 'bg-[#8655FF]'
                                : 'bg-[#D7FF38] border border-[#111111]'
                              : 'bg-[#E5E5E5]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase text-[#888888]">{strength.label}</span>
                  </div>
                )}
              </FormField>

              <FormField label="Confirm Password" htmlFor="t-cpass" required error={errors.confirmPassword}>
                <input
                  id="t-cpass"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                />
              </FormField>

              <FormField label="Phone Number" htmlFor="t-phone" required error={errors.phone}>
                <input
                  id="t-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit Indian mobile"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                />
              </FormField>

              <FormField
                label="Date of Birth (18+ Required)"
                htmlFor="t-dob"
                required
                error={errors.dob}
              >
                <input
                  id="t-dob"
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                />
              </FormField>

              <FormField label="Address (City, State)" htmlFor="t-loc" required error={errors.location} className="sm:col-span-2">
                <input
                  id="t-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Koramangala, Bengaluru, Karnataka"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                />
              </FormField>
            </div>

            <FormField
              label={`Short Professional Bio (${bio.length}/300)`}
              htmlFor="t-bio"
              required
              error={errors.bio}
              helperText="Write 30–300 characters explaining your teaching style."
            >
              <textarea
                id="t-bio"
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your teaching background and how you guide learners..."
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
              />
            </FormField>

            <FileUpload
              label="Profile Picture (Optional)"
              accept=".jpg,.jpeg,.png,.webp"
              allowedMimePrefixes={['image/jpeg', 'image/png', 'image/webp']}
              allowedExtensionsLabel="JPG, PNG or WEBP"
              maxSizeMB={2}
              value={avatarFile}
              onChange={setAvatarFile}
              compact
            />

            <div className="flex justify-end pt-3">
              <Button type="button" variant="teacher" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                Next: Identity Verification
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: IDENTITY VERIFICATION (KYC) */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-anton text-2xl uppercase text-[#111111]">02 // IDENTITY VERIFICATION (KYC)</h2>
              <StatusPill status={kycStatus} size="md" />
            </div>

            {/* 4-Point KYC Tracker */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {kycTrackerPoints.map((pt, idx) => (
                <div
                  key={pt.label}
                  className={`p-3 rounded-none border flex items-center justify-between ${
                    pt.done ? 'bg-[#D7FF38] border-[#111111]' : 'bg-[#F7F7F7] border-[#E5E5E5]'
                  }`}
                >
                  <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                    {idx + 1}. {pt.label}
                  </span>
                  {pt.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#111111]" />
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-none border border-[#888888]" />
                  )}
                </div>
              ))}
            </div>

            <div className="p-3 bg-[#D7FF38] border border-[#111111] rounded-none flex items-center gap-2 font-mono text-xs font-bold text-[#111111]">
              <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0" />
              <span>Demo only. No real SMS, email, or Aadhaar verification occurs. Use demo code 123456.</span>
            </div>

            {/* Email & Phone Mock OTP Verification */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase text-[#111111]">Email Status</span>
                  <StatusPill status={emailVerified ? 'Verified' : 'Not Verified'} />
                </div>
                {!emailVerified && (
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEmailCodeSent(true);
                        showToast('Demo code: 123456', 'info');
                      }}
                    >
                      Send code
                    </Button>
                    {emailCodeSent && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={emailOtp}
                          onChange={(e) => setEmailOtp(e.target.value)}
                          placeholder="Enter 123456"
                          className="flex-1 px-3 py-1.5 bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs outline-none"
                        />
                        <Button
                          type="button"
                          variant="teacher"
                          size="sm"
                          onClick={() => {
                            if (emailOtp.trim() === '123456') {
                              setEmailVerified(true);
                              showToast('Email verified', 'success');
                            } else {
                              showToast('Enter code 123456', 'error');
                            }
                          }}
                        >
                          Verify
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase text-[#111111]">Phone Status</span>
                  <StatusPill status={phoneVerified ? 'Verified' : 'Not Verified'} />
                </div>
                {!phoneVerified && (
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setPhoneCodeSent(true);
                        showToast('Demo code: 123456', 'info');
                      }}
                    >
                      Send code
                    </Button>
                    {phoneCodeSent && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={phoneOtp}
                          onChange={(e) => setPhoneOtp(e.target.value)}
                          placeholder="Enter 123456"
                          className="flex-1 px-3 py-1.5 bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs outline-none"
                        />
                        <Button
                          type="button"
                          variant="teacher"
                          size="sm"
                          onClick={() => {
                            if (phoneOtp.trim() === '123456') {
                              setPhoneVerified(true);
                              showToast('Phone verified', 'success');
                            } else {
                              showToast('Enter code 123456', 'error');
                            }
                          }}
                        >
                          Verify
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <FormField
              label="Aadhaar Number (Mock 12-Digit Check)"
              htmlFor="t-aadhaar"
              helperText={maskedIdRef ? `Masked reference: ${maskedIdRef}` : 'Full number is never saved.'}
            >
              <input
                id="t-aadhaar"
                type="text"
                inputMode="numeric"
                disabled={kycStatus !== 'Not Started'}
                value={
                  kycStatus === 'Not Started'
                    ? aadhaarDigits.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ')
                    : maskedIdRef || 'XXXX XXXX 1234'
                }
                onChange={(e) => setAadhaarDigits(e.target.value.replace(/\D/g, '').slice(0, 12))}
                placeholder="Enter 12 digits"
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm tracking-widest outline-none"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FileUpload
                label="Identity Document *"
                accept=".jpg,.jpeg,.png,.pdf"
                allowedMimePrefixes={['image/jpeg', 'image/png', 'application/pdf']}
                allowedExtensionsLabel="JPG, PNG or PDF"
                maxSizeMB={5}
                value={idDocFile}
                onChange={setIdDocFile}
                compact
              />
              <FileUpload
                label="Selfie Upload *"
                accept=".jpg,.jpeg,.png,.pdf"
                allowedMimePrefixes={['image/jpeg', 'image/png', 'application/pdf']}
                allowedExtensionsLabel="JPG, PNG or PDF"
                maxSizeMB={5}
                value={selfieFile}
                onChange={setSelfieFile}
                compact
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-[#F7F7F7] border border-[#111111] rounded-none">
              <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                KYC Status: <StatusPill status={kycStatus} className="ml-2" />
              </span>
              <Button
                type="button"
                variant="teacher"
                size="sm"
                disabled={
                  kycStatus !== 'Not Started' ||
                  aadhaarDigits.replace(/\D/g, '').length !== 12 ||
                  !idDocFile ||
                  !selfieFile ||
                  kycVerifying
                }
                onClick={handleVerifyIdentity}
                icon={kycVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              >
                {kycVerifying ? 'Verifying...' : 'VERIFY IDENTITY'}
              </Button>
            </div>

            <div className="flex justify-between pt-3">
              <Button type="button" variant="secondary" onClick={() => setStep(1)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="button" variant="teacher" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                Next: Teaching Info
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: TEACHING INFORMATION */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-anton text-2xl uppercase text-[#111111]">03 // TEACHING INFORMATION</h2>

            <div className="space-y-2.5">
              <label className="block font-mono text-xs font-bold text-[#111111] uppercase">
                Skills or Subjects You Teach <span className="text-[#8655FF]">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_SKILLS_LIST.map((s) => {
                  const active = skills.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        setSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
                      }
                      className={`px-3 py-1.5 min-h-[38px] rounded-none font-mono text-xs font-bold uppercase border transition ${
                        active
                          ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]'
                          : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {s}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  placeholder="Add custom skill"
                  className="flex-1 px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const t = customSkill.trim();
                    if (t.length >= 2 && !skills.includes(t)) {
                      setSkills((p) => [...p, t]);
                      setCustomSkill('');
                    }
                  }}
                >
                  Add
                </Button>
              </div>
              {errors.skills && <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] px-2 py-1 border border-[#111111]">{errors.skills}</p>}

              {/* Category Reviewer Coverage / New Skill Category Safeguard */}
              <div
                className={`p-3.5 rounded-none border border-[#111111] space-y-1 ${
                  categoryCoverage.isNewSkillCategory ? 'bg-[#D7FF38]/40' : 'bg-[#F7F7F7]'
                }`}
              >
                <p className="font-mono text-xs font-bold uppercase text-[#111111]">
                  {categoryCoverage.isNewSkillCategory
                    ? 'NEW SKILL CATEGORY SAFEGUARD — KEPT PENDING UNTIL EVALUATION'
                    : 'CATEGORY PEER EVALUATION AVAILABLE'}
                </p>
                <p className="font-sans text-xs text-[#333333]">
                  {categoryCoverage.isNewSkillCategory
                    ? `No verified teachers currently cover ${categoryCoverage.uncoveredSkills.join(', ')}. First-time teachers in a new skill category stay Pending (In Review) and are never auto-verified.`
                    : `Verified reviewers in your category (${categoryCoverage.reviewers.map((r) => r.name).slice(0, 3).join(', ')}) can evaluate your teaching demo after submission.`}
                </p>
              </div>
            </div>

            {/* Reciprocal Skill Exchange Option */}
            <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openToSkillExchange}
                  onChange={(e) => setOpenToSkillExchange(e.target.checked)}
                  className="w-4 h-4 accent-[#8655FF]"
                />
                <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                  Open to 1-on-1 Reciprocal Skill Exchange (Teach a skill &amp; swap to learn another)
                </span>
              </label>

              {openToSkillExchange && (
                <div className="space-y-2 pt-1">
                  <span className="block font-mono text-[11px] font-bold uppercase text-[#666666]">
                    Skills you want to learn in exchange:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_SKILLS_LIST.filter((sk) => !skills.includes(sk)).map((sk) => {
                      const picked = exchangeDesiredSkills.includes(sk);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() =>
                            setExchangeDesiredSkills((prev) =>
                              prev.includes(sk) ? prev.filter((x) => x !== sk) : [...prev, sk]
                            )
                          }
                          className={`px-2.5 py-1 border font-mono text-[11px] font-bold uppercase ${
                            picked
                              ? 'bg-[#D7FF38] text-[#111111] border-[#111111]'
                              : 'bg-[#FFFFFF] text-[#555555] border-[#E5E5E5] hover:border-[#111111]'
                          }`}
                        >
                          {picked ? '✓ ' : '+ '}
                          {sk}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="Years of Experience" htmlFor="t-exp" required error={errors.experienceYears}>
                <input
                  id="t-exp"
                  type="number"
                  min={0}
                  max={60}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                />
              </FormField>

              <FormField label="Current Profession" htmlFor="t-prof" required error={errors.currentProfession}>
                <input
                  id="t-prof"
                  type="text"
                  value={currentProfession}
                  onChange={(e) => setCurrentProfession(e.target.value)}
                  placeholder="e.g. Violinist"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
              </FormField>

              <FormField label="Teaching Mode">
                <div className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111] flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#111111]" />
                    <span>Online</span>
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#111111]" />
                </div>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={`Teaching Experience (${teachingExperience.length}/300)`} htmlFor="t-texp" error={errors.teachingExperience}>
                <textarea
                  id="t-texp"
                  rows={2}
                  maxLength={300}
                  value={teachingExperience}
                  onChange={(e) => setTeachingExperience(e.target.value)}
                  placeholder="Who do you teach and what methods do you use?"
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
              </FormField>

              <FormField label={`Previous Teaching Experience (${previousTeachingExperience.length}/300)`} htmlFor="t-pexp" error={errors.previousTeachingExperience}>
                <textarea
                  id="t-pexp"
                  rows={2}
                  maxLength={300}
                  value={previousTeachingExperience}
                  onChange={(e) => setPreviousTeachingExperience(e.target.value)}
                  placeholder="Studios, workshops, or institutions..."
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
              </FormField>
            </div>

            {/* Languages Known */}
            <div className="space-y-2">
              <label className="block font-mono text-xs font-bold text-[#111111] uppercase">
                Languages Known <span className="text-[#8655FF]">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES_LIST.map((lang) => {
                  const active = languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() =>
                        setLanguages((prev) => (prev.includes(lang) ? prev.filter((x) => x !== lang) : [...prev, lang]))
                      }
                      className={`px-3 py-1.5 rounded-none font-mono text-xs font-bold uppercase border ${
                        active ? 'bg-[#111111] text-[#D7FF38] border-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
              {errors.languages && <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] px-2 py-1 border border-[#111111]">{errors.languages}</p>}
            </div>

            {/* Available Days & Timings */}
            <div className="space-y-3">
              <label className="block font-mono text-xs font-bold text-[#111111] uppercase">
                Available Days <span className="text-[#8655FF]">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_LIST.map((d) => {
                  const active = availableDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setAvailableDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
                      }
                      className={`px-3 py-2 rounded-none font-mono text-xs font-bold uppercase border ${
                        active ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                      }`}
                    >
                      {d.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
              {errors.availableDays && <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] px-2 py-1 border border-[#111111]">{errors.availableDays}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <FormField label="Start Time" htmlFor="t-start">
                  <input
                    id="t-start"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                  />
                </FormField>
                <FormField label="End Time" htmlFor="t-end" error={errors.timings}>
                  <input
                    id="t-end"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                  />
                </FormField>
                <FormField label="Class Duration" htmlFor="t-dur">
                  <select
                    id="t-dur"
                    value={classDurationMinutes}
                    onChange={(e) => setClassDurationMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase outline-none"
                  >
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                  </select>
                </FormField>
              </div>
            </div>

            <div className="flex justify-between pt-3">
              {!isAddingRoleToExisting ? (
                <Button type="button" variant="secondary" onClick={() => setStep(2)} icon={<ArrowLeft className="w-4 h-4" />}>
                  Back
                </Button>
              ) : (
                <Link to="/dashboard/learner">
                  <Button type="button" variant="secondary">Cancel</Button>
                </Link>
              )}
              <Button type="button" variant="teacher" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                Next: Certificates
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: CERTIFICATE VERIFICATION */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-anton text-2xl uppercase text-[#111111]">04 // CERTIFICATE UPLOAD &amp; AI CHECK</h2>
              <StatusPill status={overallVerificationStatus} size="md" />
            </div>
            <p className="font-sans text-xs text-[#888888]">
              Upload your teaching certificates (PDF, JPG, PNG). An automatic AI-assisted preliminary check runs on upload (mock demo only — it does not reject certificates).
            </p>

            {/* Existing Certificates */}
            {certificates.length > 0 && (
              <div className="space-y-3">
                {certificates.map((cert) => (
                  <div key={cert.id} className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-sans font-bold text-sm text-[#111111]">{cert.name}</span>
                          <StatusPill status={cert.status} />
                        </div>
                        <p className="font-mono text-xs text-[#888888]">
                          {cert.issuingOrganization} • {cert.type} • {formatDateIST(cert.issueDate)}
                        </p>
                        <p className="font-mono text-[11px] text-[#111111]">FILE: {cert.fileName}</p>
                        {cert.status === 'Rejected' && (
                          <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] px-2 py-1 border border-[#111111]">
                            Reason: {cert.rejectionReason || 'Document is not clear.'} — Please replace and resubmit.
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCertId(cert.id);
                            setCertName(cert.name);
                            setCertOrg(cert.issuingOrganization);
                            setCertDate(cert.issueDate);
                            setCertType(cert.type);
                            setPendingCertAiCheck(cert.aiCheck || null);
                          }}
                          className="px-3 py-1.5 min-h-[36px] bg-[#FFFFFF] hover:bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          {cert.status === 'Rejected' ? 'Replace & Resubmit' : 'Replace'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveCertId(cert.id)}
                          className="px-3 py-1.5 min-h-[36px] bg-[#111111] hover:bg-[#8655FF] text-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>

                    {cert.aiCheck && (
                      <div className="p-3 bg-[#111111] text-[#FFFFFF] border border-[#111111] rounded-none space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold uppercase text-[#D7FF38]">
                            AI-Assisted Preliminary Check: {cert.aiCheck.indicator}
                          </span>
                          <span className="font-mono text-[10px] text-[#8655FF]">
                            EST. {cert.aiCheck.aiProbabilityEstimate}% • DEMO ONLY
                          </span>
                        </div>
                        <p className="font-sans text-xs text-[#E5E5E5]">{cert.aiCheck.summary}</p>
                        <p className="font-mono text-[10px] text-[#888888]">
                          Notice: Estimate only. Cannot prove authenticity and does not auto-reject certificates.
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add / Replace Certificate Form */}
            <div className="p-4 sm:p-5 bg-[#F7F7F7] border border-dashed border-[#111111] rounded-none space-y-4">
              <h3 className="font-mono text-xs font-bold uppercase text-[#111111]">
                {editingCertId ? 'Replace Certificate' : 'Add a Certificate'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Certificate Name" htmlFor="c-name" required error={errors.certName}>
                  <input
                    id="c-name"
                    type="text"
                    value={certName}
                    onChange={(e) => setCertName(e.target.value)}
                    placeholder="e.g. Grade 8 Violin Certificate"
                    className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-sans text-sm outline-none"
                  />
                </FormField>
                <FormField label="Issuing Organization" htmlFor="c-org" required error={errors.certOrg}>
                  <input
                    id="c-org"
                    type="text"
                    value={certOrg}
                    onChange={(e) => setCertOrg(e.target.value)}
                    placeholder="e.g. Trinity College London"
                    className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-sans text-sm outline-none"
                  />
                </FormField>
                <FormField label="Issue Date" htmlFor="c-date" required error={errors.certDate}>
                  <input
                    id="c-date"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={certDate}
                    onChange={(e) => setCertDate(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-sans text-sm outline-none"
                  />
                </FormField>
                <FormField label="Certificate Type" htmlFor="c-type">
                  <select
                    id="c-type"
                    value={certType}
                    onChange={(e) => setCertType(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase outline-none"
                  >
                    {CERT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <FileUpload
                label="Upload Certificate File *"
                accept=".pdf,.jpg,.jpeg,.png"
                allowedMimePrefixes={['application/pdf', 'image/jpeg', 'image/png']}
                allowedExtensionsLabel="PDF, JPG or PNG"
                maxSizeMB={5}
                value={certFile}
                onChange={handleCertFileUpload}
                error={errors.certFile}
                compact
              />

              {/* Automatic AI-Assisted Checking Progress & Structured Demo Preview */}
              {certAiChecking && (
                <div className="p-4 bg-[#111111] text-[#D7FF38] border border-[#111111] rounded-none space-y-2">
                  <div className="flex items-center gap-2.5 font-mono text-xs font-bold uppercase">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>DOCUMENT UPLOADED: {certFile?.fileName} — AI CHECKING DOCUMENT (FRONTEND DEMO)...</span>
                  </div>
                </div>
              )}

              {pendingCertAiCheck && !certAiChecking && (
                <div className="p-4 bg-[#111111] border border-[#111111] rounded-none space-y-3 text-[#FFFFFF]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-[#D7FF38]">
                      AI Certificate Verification (Frontend Demo Only)
                    </span>
                    <StatusPill status="Simulated Check Complete" tone="info" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-[#111111] bg-[#F7F7F7] p-3 rounded-none border border-[#8655FF]">
                    <p><strong>1. Document Uploaded:</strong> {certFile?.fileName}</p>
                    <p><strong>2. AI Checking Status:</strong> Completed (Simulated)</p>
                    <p><strong>3. Extracted Details:</strong> {certName.trim() || certType} {certOrg.trim() ? `• ${certOrg.trim()}` : ''}</p>
                    <p><strong>4. Name Matching Status:</strong> {fullName.trim() ? `Matched to "${fullName.trim()}" (Demo)` : 'Awaiting applicant name'}</p>
                    <p><strong>5. Authenticity Review:</strong> Visual clarity scan passed — pending review</p>
                    <p><strong>6. Verification Result:</strong> {pendingCertAiCheck.indicator}</p>
                  </div>
                  <p className="font-mono text-[10px] text-[#888888] uppercase">
                    Frontend demonstration only — simulates certificate extraction and review without connecting to real government or AI services.
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={certAiChecking}
                  onClick={handleSaveCertificate}
                  icon={<Plus className="w-4 h-4" />}
                >
                  {editingCertId ? 'Save Replacement' : 'Add Certificate'}
                </Button>
                {editingCertId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingCertId(null);
                      setCertName('');
                      setCertOrg('');
                      setCertDate('');
                      setCertFile(null);
                    }}
                  >
                    Cancel Edit
                  </Button>
                )}
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-[#FFFFFF] border border-[#111111] rounded-none space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
                <h3 className="font-anton text-xl uppercase text-[#111111]">
                  RESUME / CV &amp; SKILL ASSESSMENT (DEMO)
                </h3>
                <StatusPill status={assessmentPassed ? `Assessment Passed (${assessmentScore}%)` : 'Assessment Pending'} tone={assessmentPassed ? 'success' : 'pending'} />
              </div>

              <FileUpload
                label="Upload Teaching Resume / CV (Simulated Demo Only)"
                accept=".pdf,.doc,.docx"
                allowedMimePrefixes={['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']}
                allowedExtensionsLabel="PDF, DOC or DOCX"
                maxSizeMB={5}
                value={resumeFile}
                onChange={setResumeFile}
                compact
              />

              <FormField label="Resume Highlights (Optional)" htmlFor="t-res-sum">
                <input
                  id="t-res-sum"
                  type="text"
                  value={resumeSummary}
                  onChange={(e) => setResumeSummary(e.target.value)}
                  placeholder="e.g. 6 years live mentoring, studio curriculum lead"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
              </FormField>

              <div className="space-y-3 pt-2 border-t border-[#E5E5E5]">
                <p className="font-mono text-xs font-bold uppercase text-[#111111]">
                  Quick Teaching &amp; Subject Readiness Check (3 Questions)
                </p>
                {assessmentQuestions.map((item, qIdx) => (
                  <div key={qIdx} className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] space-y-2">
                    <p className="font-sans text-xs sm:text-sm font-bold text-[#111111]">
                      {qIdx + 1}. {item.q}
                    </p>
                    <div className="space-y-1.5">
                      {item.options.map((opt, oIdx) => {
                        const checked = assessmentAnswers[qIdx] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setAssessmentAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                            className={`w-full text-left px-3 py-2 font-mono text-xs border transition ${
                              checked
                                ? 'bg-[#111111] text-[#D7FF38] border-[#111111] font-bold'
                                : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {errors.assessment && (
                  <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] border border-[#111111] px-2.5 py-1.5">
                    {errors.assessment}
                  </p>
                )}
                <Button type="button" variant="teacher" size="sm" onClick={handleGradeAssessment}>
                  {assessmentPassed ? `Re-check Assessment (${assessmentScore}%)` : 'Submit Skill Assessment'}
                </Button>
              </div>
            </div>

            <div className="flex justify-between pt-3">
              <Button type="button" variant="secondary" onClick={() => setStep(3)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="button" variant="teacher" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                Next: Portfolio
              </Button>
            </div>
          </div>
        )}

        {/* STEP 5: PORTFOLIO */}
        {step === 5 && (
          <div className="space-y-5">
            <h2 className="font-anton text-2xl uppercase text-[#111111]">05 // PORTFOLIO ({portfolio.length}/12)</h2>
            <p className="font-sans text-xs text-[#888888]">
              Showcase demo videos, work images, past projects, or a short introduction.
            </p>

            {portfolio.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {portfolio.map((item) => (
                  <div key={item.id} className="bg-[#F7F7F7] border border-[#111111] rounded-none overflow-hidden flex flex-col justify-between">
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="relative h-36 bg-[#E5E5E5] flex items-center justify-center overflow-hidden group"
                    >
                      {item.mediaUrl ? (
                        item.type === 'video' ? (
                          <video src={item.mediaUrl} className="w-full h-full object-cover" />
                        ) : (
                          <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition" />
                        )
                      ) : item.externalUrl ? (
                        <div className="text-center p-3">
                          <span className="px-2 py-0.5 bg-[#D7FF38] text-[#111111] border border-[#111111] rounded-none font-mono text-[10px] font-bold uppercase">
                            Portfolio Link
                          </span>
                          <span className="font-mono text-xs text-[#8655FF] underline block mt-2 truncate max-w-[180px]">
                            {item.externalUrl}
                          </span>
                        </div>
                      ) : (
                        <div className="text-center p-3">
                          {item.type === 'video' ? <Film className="w-7 h-7 mx-auto text-[#8655FF]" /> : <ImageIcon className="w-7 h-7 mx-auto text-[#8655FF]" />}
                          <span className="font-mono text-[10px] block mt-1">{item.fileName}</span>
                        </div>
                      )}
                    </button>
                    <div className="p-3 space-y-1">
                      <span className="font-mono text-[10px] uppercase font-bold text-[#8655FF]">{item.categoryTag}</span>
                      <p className="font-sans text-xs font-bold text-[#111111] truncate">{item.title}</p>
                      <p className="font-sans text-[11px] text-[#888888] line-clamp-1">{item.caption}</p>
                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] font-bold uppercase text-[#111111] underline block truncate hover:text-[#8655FF]"
                        >
                          Open link →
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setPortfolio((p) => p.filter((x) => x.id !== item.id))}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-mono font-bold uppercase text-[#111111] hover:text-[#8655FF]"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 bg-[#F7F7F7] border border-dashed border-[#111111] rounded-none space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Item Title" htmlFor="p-title">
                  <input
                    id="p-title"
                    type="text"
                    value={portTitle}
                    onChange={(e) => setPortTitle(e.target.value)}
                    placeholder="e.g. Studio Watercolor Demo"
                    className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-sans text-sm outline-none"
                  />
                </FormField>
                <FormField label="Type" htmlFor="p-cat">
                  <select
                    id="p-cat"
                    value={portCategory}
                    onChange={(e) => setPortCategory(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase outline-none"
                  >
                    <option value="Work image">Image of your work</option>
                    <option value="Teaching demo video">Teaching demo video</option>
                    <option value="Previous project">Previous project</option>
                    <option value="Performance video">Performance video</option>
                    <option value="Short introduction">Short introduction</option>
                  </select>
                </FormField>
              </div>
              <FormField label="Caption" htmlFor="p-cap">
                <input
                  id="p-cap"
                  type="text"
                  value={portCaption}
                  onChange={(e) => setPortCaption(e.target.value)}
                  placeholder="Short note about this work..."
                  className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
              </FormField>
              <FormField label="Portfolio Link (Optional URL)" htmlFor="p-url">
                <input
                  id="p-url"
                  type="url"
                  value={portUrl}
                  onChange={(e) => setPortUrl(e.target.value)}
                  placeholder="https://behance.net/your-work or https://youtube.com/..."
                  className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
              </FormField>
              <FileUpload
                label="Or Upload Image (max 5 MB) / Video (max 50 MB)"
                accept=".jpg,.jpeg,.png,.webp,.mp4,.webm"
                allowedMimePrefixes={['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']}
                allowedExtensionsLabel="JPG, PNG, WEBP, MP4 or WEBM"
                maxSizeMB={50}
                value={portFile}
                onChange={setPortFile}
                compact
              />
              {errors.port && <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] px-2 py-1 border border-[#111111]">{errors.port}</p>}
              <Button type="button" variant="secondary" size="sm" onClick={handleAddPortfolioItem} icon={<Plus className="w-4 h-4" />}>
                Add to Portfolio
              </Button>
            </div>

            <div className="flex justify-between pt-3">
              <Button type="button" variant="secondary" onClick={() => setStep(4)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="button" variant="teacher" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                Next: Teaching Fees
              </Button>
            </div>
          </div>
        )}

        {/* STEP 6: TEACHING FEES */}
        {step === 6 && (
          <div className="space-y-5">
            <h2 className="font-anton text-2xl uppercase text-[#111111]">06 // TEACHING FEES</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="space-y-4">
                <FormField label="Price Per Class (₹)" htmlFor="f-ppc" required error={errors.pricePerClass}>
                  <input
                    id="f-ppc"
                    type="number"
                    min={0}
                    max={100000}
                    value={pricePerClass}
                    onChange={(e) => setPricePerClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                  />
                </FormField>

                <FormField label="Monthly Subscription Price (₹)" htmlFor="f-month" required error={errors.monthlyFee}>
                  <input
                    id="f-month"
                    type="number"
                    min={0}
                    max={100000}
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                  />
                </FormField>

                <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-xs font-bold uppercase text-[#111111]">Free Demo Available</p>
                      <p className="font-sans text-xs text-[#888888]">Recommended so learners can try a session first.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={hasFreeDemo}
                      onChange={(e) => setHasFreeDemo(e.target.checked)}
                      aria-label="Free Demo Available"
                      className="w-5 h-5 accent-[#8655FF]"
                    />
                  </div>

                  {hasFreeDemo && (
                    <FormField label="Demo Duration" htmlFor="f-demodur">
                      <select
                        id="f-demodur"
                        value={demoDurationMinutes}
                        onChange={(e) => setDemoDurationMinutes(Number(e.target.value) as 15 | 30)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase outline-none"
                      >
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                      </select>
                    </FormField>
                  )}
                </div>
              </div>

              {/* Learner Fee Preview Card */}
              <div className="p-5 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888]">FEE PREVIEW (LEARNER VIEW)</span>
                  <span className="px-2.5 py-0.5 rounded-none bg-[#D7FF38] border border-[#111111] font-mono text-[10px] font-bold uppercase text-[#111111]">
                    {hasFreeDemo ? `${demoDurationMinutes}m Free Demo` : 'No Free Demo'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="font-anton text-4xl text-[#111111]">{formatCurrencyINR(Number(monthlyFee) || 0)}</span>
                    <span className="font-mono text-xs text-[#888888]"> / MO</span>
                  </div>
                  <div className="text-right font-mono text-xs text-[#888888]">
                    {formatCurrencyINR(Number(pricePerClass) || 0)} PER {classDurationMinutes}M CLASS
                  </div>
                </div>
                <p className="font-mono text-xs text-[#111111]">
                  MODE: <strong>{mode}</strong> • AVAILABLE: <strong>{availableDays.map((d) => d.slice(0, 3)).join(', ')}</strong>
                </p>
              </div>
            </div>

            <div className="flex justify-between pt-3">
              <Button type="button" variant="secondary" onClick={() => setStep(5)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="button" variant="teacher" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                Review & Submit
              </Button>
            </div>
          </div>
        )}

        {/* STEP 7: FINAL REVIEW & SUBMIT */}
        {step === 7 && (
          <div className="space-y-5">
            <h2 className="font-anton text-2xl uppercase text-[#111111]">REVIEW AND SUBMIT</h2>
            <p className="font-sans text-sm text-[#888888]">Check your details before submitting your teacher profile.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">1. Personal Info</span>
                  {!isAddingRoleToExisting && (
                    <button type="button" onClick={() => setStep(1)} className="text-xs font-mono font-bold text-[#8655FF] inline-flex items-center gap-1 hover:underline">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  )}
                </div>
                <p className="font-sans text-sm font-bold text-[#111111]">{fullName}</p>
                <p className="font-mono text-xs text-[#888888]">{email} • {location}</p>
                <p className="font-sans text-xs text-[#111111] line-clamp-2">{bio}</p>
              </div>

              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">2. KYC & Verification</span>
                  {!isAddingRoleToExisting && (
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-mono font-bold text-[#8655FF] inline-flex items-center gap-1 hover:underline">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <StatusPill status={kycStatus} />
                  {maskedIdRef && <span className="font-mono text-xs">{maskedIdRef}</span>}
                </div>
              </div>

              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">3. Teaching Info</span>
                  <button type="button" onClick={() => setStep(3)} className="text-xs font-mono font-bold text-[#8655FF] inline-flex items-center gap-1 hover:underline">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="font-sans text-xs font-bold text-[#111111]">{skills.join(', ')}</p>
                <p className="font-mono text-xs text-[#888888]">{experienceYears} years • {mode} • {classDurationMinutes} min</p>
              </div>

              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">4 & 5. Certificates & Portfolio</span>
                  <button type="button" onClick={() => setStep(4)} className="text-xs font-mono font-bold text-[#8655FF] inline-flex items-center gap-1 hover:underline">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="font-sans text-xs text-[#111111]">{certificates.length} certificate(s) • {portfolio.length} portfolio item(s)</p>
                <StatusPill status={overallVerificationStatus} />
              </div>

              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">6. Teaching Fees</span>
                  <button type="button" onClick={() => setStep(6)} className="text-xs font-mono font-bold text-[#8655FF] inline-flex items-center gap-1 hover:underline">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="font-sans text-sm font-bold text-[#111111]">
                  {formatCurrencyINR(Number(monthlyFee) || 0)}/month • {formatCurrencyINR(Number(pricePerClass) || 0)}/class • Free Demo: {hasFreeDemo ? 'ON' : 'OFF'}
                </p>
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-[#E5E5E5]">
              <Button type="button" variant="secondary" onClick={() => setStep(6)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="button" variant="teacher" loading={submitting} onClick={handleSubmitFinal} icon={<CheckCircle2 className="w-4 h-4" />}>
                SUBMIT TEACHER PROFILE
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Certificate Removal Modal */}
      <Modal
        isOpen={Boolean(confirmRemoveCertId)}
        onClose={() => setConfirmRemoveCertId(null)}
        title="Remove Certificate?"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="font-sans text-sm text-[#111111]">Are you sure you want to remove this certificate?</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmRemoveCertId(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                setCertificates((prev) => prev.filter((c) => c.id !== confirmRemoveCertId));
                setConfirmRemoveCertId(null);
                showToast('Certificate removed', 'info');
              }}
            >
              Remove
            </Button>
          </div>
        </div>
      </Modal>

      {/* Portfolio Lightbox Modal */}
      <Modal
        isOpen={Boolean(lightboxItem)}
        onClose={() => setLightboxItem(null)}
        title={lightboxItem?.title || 'Portfolio Preview'}
        maxWidth="2xl"
      >
        {lightboxItem && (
          <div className="space-y-3">
            {lightboxItem.mediaUrl ? (
              lightboxItem.type === 'video' ? (
                <video src={lightboxItem.mediaUrl} controls className="w-full max-h-[420px] rounded-none border border-[#111111] bg-[#111111]" />
              ) : (
                <img src={lightboxItem.mediaUrl} alt={lightboxItem.title} className="w-full max-h-[420px] object-contain rounded-none border border-[#111111]" />
              )
            ) : (
              <p className="font-sans text-sm text-[#888888] py-8 text-center">
                Preview not available after refresh. Please upload again.
              </p>
            )}
            <p className="font-sans text-sm text-[#111111]">{lightboxItem.caption}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
