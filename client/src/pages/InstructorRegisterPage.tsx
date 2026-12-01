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
  const [mode, setMode] = useState<'Online' | 'Offline' | 'Both'>(draft?.mode || 'Online');
  const [languages, setLanguages] = useState<string[]>(draft?.languages || ['English']);
  const [availableDays, setAvailableDays] = useState<string[]>(draft?.availableDays || ['Monday', 'Wednesday', 'Saturday']);
  const [startTime, setStartTime] = useState(draft?.startTime || '10:00');
  const [endTime, setEndTime] = useState(draft?.endTime || '19:00');
  const [classDurationMinutes, setClassDurationMinutes] = useState<number>(draft?.classDurationMinutes || 60);

  // Step 4: Certificates + Automatic AI-Assisted Preliminary Checking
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
    setTeachingExperience('8 years teaching children and working professionals both online and in studio.');
    setPreviousTeachingExperience('Lead faculty at Kala Studio Bengaluru for 5 years.');
    setMode('Both');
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
        status: 'Verified',
        aiCheck: {
          status: 'Completed',
          indicator: 'Unable to determine',
          aiProbabilityEstimate: 14,
          summary: 'Preliminary check found consistent layout and typography (Demo check).',
          checkedAt: new Date().toISOString(),
        },
        uploadedAt: new Date().toISOString(),
      },
    ]);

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
      // Simulate Pending Review -> Under Review -> Verified separately from AI check
      if (!isRejectedTest) {
        setTimeout(() => {
          setCertificates((prev) =>
            prev.map((c) => (c.id === item.id ? { ...c, status: 'Under Review' } : c))
          );
        }, 1200);
        setTimeout(() => {
          setCertificates((prev) =>
            prev.map((c) => (c.id === item.id ? { ...c, status: 'Verified' } : c))
          );
        }, 3000);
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
    if (!portTitle.trim() || !portFile) {
      setErrors({ port: 'Add a title and upload an image or video.' });
      return;
    }
    const blobUrl = sessionMedia.getUrl(portFile.mediaId) || undefined;
    const isVid = portFile.fileType.startsWith('video/') || /\.(mp4|webm)$/i.test(portFile.fileName);

    const newItem: PortfolioItem = {
      id: `port_${Date.now()}`,
      title: portTitle.trim(),
      type: isVid ? 'video' : 'image',
      categoryTag: portCategory,
      caption: portCaption.trim() || portTitle.trim(),
      mediaUrl: blobUrl,
      fileName: portFile.fileName,
      mediaId: portFile.mediaId,
      createdAt: new Date().toISOString(),
    };

    setPortfolio((prev) => [...prev, newItem]);
    setPortTitle('');
    setPortCaption('');
    setPortFile(null);
    setErrors({});
    showToast('Portfolio item added', 'success');
  };

  const overallVerificationStatus =
    kycStatus === 'Verified' && certificates.some((c) => c.status === 'Verified')
      ? 'Verified'
      : certificates.length > 0 || kycStatus !== 'Not Started'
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
    <div className="min-h-screen bg-cream py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-softwhite border-2 border-ink shadow-[6px_6px_0px_#D98778] rounded-2xl p-5 sm:p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 border-b-2 border-ink/10 pb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-terracotta text-softwhite border border-ink font-mono text-xs font-bold uppercase rounded-full shadow-brutal-sm">
            <GraduationCap className="w-3.5 h-3.5" />
            {isAddingRoleToExisting ? 'Activate Teacher Profile' : 'Teacher Registration'}
          </div>
          <h1 className="font-bungee text-3xl sm:text-4xl text-ink">
            {isAddingRoleToExisting ? 'BECOME A TEACHER' : 'START TEACHING'}
          </h1>
          <p className="font-sans text-sm text-ink-muted max-w-xl mx-auto">
            Share your skills, set your own availability and fees, and host free demo classes.
          </p>
        </div>

        {/* TOP Quick Demo Autofill (New signups only) */}
        {!isAddingRoleToExisting && (
          <div className="p-4 rounded-xl bg-terracotta/15 border-2 border-ink flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase text-ink flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-burgundy" />
                Quick Demo Registration
              </p>
              <p className="font-sans text-xs text-ink/80">
                Fill all 6 sections with sample teacher details for instant testing.
              </p>
            </div>
            <Button type="button" variant="teacher" size="sm" onClick={handleFillSampleTeacher}>
              FILL SAMPLE TEACHER DETAILS
            </Button>
          </div>
        )}

        {isAddingRoleToExisting && user && (
          <div className="p-4 rounded-xl bg-[#DCFCE7] border-2 border-[#166534] flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold text-[#166534] uppercase">
                Signed in as {user.fullName} ({user.email})
              </p>
              <p className="font-sans text-xs text-ink">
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
            className="p-4 rounded-xl bg-red-50 border-2 border-red-700 text-red-900 font-mono text-xs font-bold flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
            {formError.includes('log in') && (
              <Link to="/login" className="underline text-burgundy shrink-0">
                Log In →
              </Link>
            )}
          </div>
        )}

        {/* STEP 1: PERSONAL INFO */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-bungee text-xl text-ink">1. Personal Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Full Legal Name" htmlFor="t-name" required error={errors.fullName}>
                <input
                  id="t-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Kavya Nair"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                />
              </FormField>

              <FormField label="Email Address" htmlFor="t-email" required error={errors.email}>
                <input
                  id="t-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kavya@example.com"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
                    className="w-full px-3.5 pr-11 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1.5 p-2 text-ink/60"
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
                          className={`h-1.5 rounded-full ${
                            strength.score >= b
                              ? strength.score === 1
                                ? 'bg-red-600'
                                : strength.score === 2
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                              : 'bg-ink/15'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] font-bold">{strength.label}</span>
                  </div>
                )}
              </FormField>

              <FormField label="Confirm Password" htmlFor="t-cpass" required error={errors.confirmPassword}>
                <input
                  id="t-cpass"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                />
              </FormField>

              <FormField label="Phone Number" htmlFor="t-phone" required error={errors.phone}>
                <input
                  id="t-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit Indian mobile"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                />
              </FormField>

              <FormField label="Location (City, State)" htmlFor="t-loc" required error={errors.location} className="sm:col-span-2">
                <input
                  id="t-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bengaluru, Karnataka"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
                className="w-full px-3.5 py-2.5 bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
              <h2 className="font-bungee text-xl text-ink">2. Identity Verification (KYC)</h2>
              <StatusPill status={kycStatus} size="md" />
            </div>

            {/* 4-Point KYC Tracker */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {kycTrackerPoints.map((pt, idx) => (
                <div
                  key={pt.label}
                  className={`p-3 rounded-xl border-2 flex items-center justify-between ${
                    pt.done ? 'bg-[#DCFCE7] border-[#166534]' : 'bg-cream border-ink/30'
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-ink">
                    {idx + 1}. {pt.label}
                  </span>
                  {pt.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#166534]" />
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full border border-ink/40" />
                  )}
                </div>
              ))}
            </div>

            <div className="p-3 bg-mustard/25 border-2 border-ink rounded-xl flex items-center gap-2 font-mono text-xs font-bold text-ink">
              <ShieldCheck className="w-4 h-4 text-burgundy shrink-0" />
              <span>Demo only. No real SMS, email, or Aadhaar verification occurs. Use demo code 123456.</span>
            </div>

            {/* Email & Phone Mock OTP Verification */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">Email Status</span>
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
                          className="flex-1 px-3 py-1.5 bg-softwhite border border-ink rounded-lg font-mono text-xs"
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

              <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">Phone Status</span>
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
                          className="flex-1 px-3 py-1.5 bg-softwhite border border-ink rounded-lg font-mono text-xs"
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
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm tracking-widest"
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

            <div className="flex items-center justify-between p-4 bg-cream border-2 border-ink rounded-xl">
              <span className="font-mono text-xs font-bold uppercase text-ink">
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
            <h2 className="font-bungee text-xl text-ink">3. Teaching Information</h2>

            <div className="space-y-2.5">
              <label className="block font-mono text-xs font-bold text-ink uppercase">
                Skills or Subjects You Teach <span className="text-red-700">*</span>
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
                      className={`px-3 py-1.5 min-h-[38px] rounded-xl font-mono text-xs font-bold border-2 transition ${
                        active
                          ? 'bg-terracotta text-softwhite border-ink shadow-brutal-sm'
                          : 'bg-cream text-ink border-ink/30 hover:border-ink'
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
                  className="flex-1 px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
              {errors.skills && <p className="text-xs font-semibold text-red-700">{errors.skills}</p>}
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
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                />
              </FormField>

              <FormField label="Current Profession" htmlFor="t-prof" required error={errors.currentProfession}>
                <input
                  id="t-prof"
                  type="text"
                  value={currentProfession}
                  onChange={(e) => setCurrentProfession(e.target.value)}
                  placeholder="e.g. Violinist"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                />
              </FormField>

              <FormField label="Teaching Mode" htmlFor="t-mode">
                <select
                  id="t-mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as any)}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Both">Both</option>
                </select>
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
                  className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
                  className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                />
              </FormField>
            </div>

            {/* Languages Known */}
            <div className="space-y-2">
              <label className="block font-mono text-xs font-bold text-ink uppercase">
                Languages Known <span className="text-red-700">*</span>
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
                      className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border-2 ${
                        active ? 'bg-burgundy text-softwhite border-ink' : 'bg-cream text-ink border-ink/30'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
              {errors.languages && <p className="text-xs font-semibold text-red-700">{errors.languages}</p>}
            </div>

            {/* Available Days & Timings */}
            <div className="space-y-3">
              <label className="block font-mono text-xs font-bold text-ink uppercase">
                Available Days <span className="text-red-700">*</span>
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
                      className={`px-3 py-2 rounded-xl font-mono text-xs font-bold border-2 ${
                        active ? 'bg-terracotta text-softwhite border-ink' : 'bg-cream text-ink border-ink/30'
                      }`}
                    >
                      {d.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
              {errors.availableDays && <p className="text-xs font-semibold text-red-700">{errors.availableDays}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <FormField label="Start Time" htmlFor="t-start">
                  <input
                    id="t-start"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
                  />
                </FormField>
                <FormField label="End Time" htmlFor="t-end" error={errors.timings}>
                  <input
                    id="t-end"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
                  />
                </FormField>
                <FormField label="Class Duration" htmlFor="t-dur">
                  <select
                    id="t-dur"
                    value={classDurationMinutes}
                    onChange={(e) => setClassDurationMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
              <h2 className="font-bungee text-xl text-ink">4. Certificate Upload & AI Check</h2>
              <StatusPill status={overallVerificationStatus} size="md" />
            </div>
            <p className="font-sans text-xs text-ink-muted">
              Upload your teaching certificates (PDF, JPG, PNG). An automatic AI-assisted preliminary check runs on upload (mock demo only — it does not reject certificates).
            </p>

            {/* Existing Certificates */}
            {certificates.length > 0 && (
              <div className="space-y-3">
                {certificates.map((cert) => (
                  <div key={cert.id} className="p-4 bg-cream border-2 border-ink rounded-xl space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-sans font-bold text-sm text-ink">{cert.name}</span>
                          <StatusPill status={cert.status} />
                        </div>
                        <p className="font-mono text-xs text-ink-muted">
                          {cert.issuingOrganization} • {cert.type} • {formatDateIST(cert.issueDate)}
                        </p>
                        <p className="font-mono text-[11px] text-ink/70">File: {cert.fileName}</p>
                        {cert.status === 'Rejected' && (
                          <p className="font-sans text-xs font-semibold text-red-700">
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
                          className="px-3 py-1.5 min-h-[36px] bg-softwhite hover:bg-mustard border border-ink rounded-lg font-mono text-xs font-bold inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          {cert.status === 'Rejected' ? 'Replace & Resubmit' : 'Replace'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveCertId(cert.id)}
                          className="px-3 py-1.5 min-h-[36px] bg-red-50 hover:bg-red-100 border border-red-700 text-red-800 rounded-lg font-mono text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>

                    {cert.aiCheck && (
                      <div className="p-3 bg-softwhite border border-ink/30 rounded-lg space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold uppercase text-burgundy">
                            AI-Assisted Preliminary Check: {cert.aiCheck.indicator}
                          </span>
                          <span className="font-mono text-[10px] text-ink-muted">
                            Est. {cert.aiCheck.aiProbabilityEstimate}% • Demo only
                          </span>
                        </div>
                        <p className="font-sans text-xs text-ink/80">{cert.aiCheck.summary}</p>
                        <p className="font-sans text-[11px] text-ink-muted">
                          Notice: Estimate only. Cannot prove authenticity and does not auto-reject certificates.
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add / Replace Certificate Form */}
            <div className="p-4 sm:p-5 bg-cream/60 border-2 border-dashed border-ink/40 rounded-xl space-y-4">
              <h3 className="font-mono text-xs font-bold uppercase text-ink">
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
                    className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                  />
                </FormField>
                <FormField label="Issuing Organization" htmlFor="c-org" required error={errors.certOrg}>
                  <input
                    id="c-org"
                    type="text"
                    value={certOrg}
                    onChange={(e) => setCertOrg(e.target.value)}
                    placeholder="e.g. Trinity College London"
                    className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                  />
                </FormField>
                <FormField label="Issue Date" htmlFor="c-date" required error={errors.certDate}>
                  <input
                    id="c-date"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={certDate}
                    onChange={(e) => setCertDate(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                  />
                </FormField>
                <FormField label="Certificate Type" htmlFor="c-type">
                  <select
                    id="c-type"
                    value={certType}
                    onChange={(e) => setCertType(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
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

              {/* Automatic AI-Assisted Checking Progress & Result Preview */}
              {certAiChecking && (
                <div className="p-3.5 bg-blue-50 border-2 border-blue-700 rounded-xl flex items-center gap-3 font-mono text-xs font-bold text-blue-900">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>Running automatic AI-assisted preliminary check (Demo)...</span>
                </div>
              )}

              {pendingCertAiCheck && !certAiChecking && (
                <div className="p-3.5 bg-mustard/25 border-2 border-ink rounded-xl space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-burgundy">
                      AI-Assisted Check Result: {pendingCertAiCheck.indicator}
                    </span>
                    <StatusPill status="Checked (Demo)" tone="info" />
                  </div>
                  <p className="font-sans text-xs text-ink">{pendingCertAiCheck.summary}</p>
                  <p className="font-sans text-[11px] text-ink-muted">
                    Demo estimate only. Does not prove a document is fake and never blocks submission.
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
            <h2 className="font-bungee text-xl text-ink">5. Portfolio ({portfolio.length}/12)</h2>
            <p className="font-sans text-xs text-ink-muted">
              Showcase demo videos, work images, past projects, or a short introduction.
            </p>

            {portfolio.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {portfolio.map((item) => (
                  <div key={item.id} className="bg-cream border-2 border-ink rounded-xl overflow-hidden flex flex-col justify-between">
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="relative h-36 bg-ink/10 flex items-center justify-center overflow-hidden group"
                    >
                      {item.mediaUrl ? (
                        item.type === 'video' ? (
                          <video src={item.mediaUrl} className="w-full h-full object-cover" />
                        ) : (
                          <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
                        )
                      ) : (
                        <div className="text-center p-3">
                          {item.type === 'video' ? <Film className="w-7 h-7 mx-auto text-burgundy" /> : <ImageIcon className="w-7 h-7 mx-auto text-burgundy" />}
                          <span className="font-mono text-[10px] block mt-1">{item.fileName}</span>
                        </div>
                      )}
                    </button>
                    <div className="p-3 space-y-1">
                      <span className="font-mono text-[10px] uppercase font-bold text-burgundy">{item.categoryTag}</span>
                      <p className="font-sans text-xs font-bold text-ink truncate">{item.title}</p>
                      <p className="font-sans text-[11px] text-ink-muted line-clamp-1">{item.caption}</p>
                      <button
                        type="button"
                        onClick={() => setPortfolio((p) => p.filter((x) => x.id !== item.id))}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-mono font-bold text-red-700 hover:underline"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 bg-cream/60 border-2 border-dashed border-ink/40 rounded-xl space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Item Title" htmlFor="p-title">
                  <input
                    id="p-title"
                    type="text"
                    value={portTitle}
                    onChange={(e) => setPortTitle(e.target.value)}
                    placeholder="e.g. Studio Watercolor Demo"
                    className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                  />
                </FormField>
                <FormField label="Type" htmlFor="p-cat">
                  <select
                    id="p-cat"
                    value={portCategory}
                    onChange={(e) => setPortCategory(e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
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
                  className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                />
              </FormField>
              <FileUpload
                label="Upload Image (max 5 MB) or Video (max 50 MB)"
                accept=".jpg,.jpeg,.png,.webp,.mp4,.webm"
                allowedMimePrefixes={['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']}
                allowedExtensionsLabel="JPG, PNG, WEBP, MP4 or WEBM"
                maxSizeMB={50}
                value={portFile}
                onChange={setPortFile}
                compact
              />
              {errors.port && <p className="text-xs font-semibold text-red-700">{errors.port}</p>}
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
            <h2 className="font-bungee text-xl text-ink">6. Teaching Fees</h2>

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
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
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
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
                  />
                </FormField>

                <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-xs font-bold uppercase text-ink">Free Demo Available</p>
                      <p className="font-sans text-xs text-ink-muted">Recommended so learners can try a session first.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={hasFreeDemo}
                      onChange={(e) => setHasFreeDemo(e.target.checked)}
                      aria-label="Free Demo Available"
                      className="w-5 h-5 accent-[#D98778]"
                    />
                  </div>

                  {hasFreeDemo && (
                    <FormField label="Demo Duration" htmlFor="f-demodur">
                      <select
                        id="f-demodur"
                        value={demoDurationMinutes}
                        onChange={(e) => setDemoDurationMinutes(Number(e.target.value) as 15 | 30)}
                        className="w-full px-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                      >
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                      </select>
                    </FormField>
                  )}
                </div>
              </div>

              {/* Learner Fee Preview Card */}
              <div className="p-5 bg-softwhite border-2 border-ink rounded-2xl shadow-brutal space-y-4">
                <div className="flex items-center justify-between border-b border-ink/15 pb-2">
                  <span className="font-mono text-xs font-bold uppercase text-ink-muted">Fee Preview (Learner View)</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-mustard border border-ink font-mono text-[10px] font-bold uppercase">
                    {hasFreeDemo ? `${demoDurationMinutes}m Free Demo` : 'No Free Demo'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="font-bungee text-3xl text-ink">{formatCurrencyINR(Number(monthlyFee) || 0)}</span>
                    <span className="font-mono text-xs text-ink-muted"> / month</span>
                  </div>
                  <div className="text-right font-mono text-xs text-ink-muted">
                    {formatCurrencyINR(Number(pricePerClass) || 0)} per {classDurationMinutes}m class
                  </div>
                </div>
                <p className="font-sans text-xs text-ink/80">
                  Mode: <strong>{mode}</strong> • Available: <strong>{availableDays.map((d) => d.slice(0, 3)).join(', ')}</strong>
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
            <h2 className="font-bungee text-xl text-ink">Review and Submit</h2>
            <p className="font-sans text-sm text-ink-muted">Check your details before submitting your teacher profile.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">1. Personal Info</span>
                  {!isAddingRoleToExisting && (
                    <button type="button" onClick={() => setStep(1)} className="text-xs font-mono font-bold text-burgundy inline-flex items-center gap-1 hover:underline">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  )}
                </div>
                <p className="font-sans text-sm font-bold">{fullName}</p>
                <p className="font-sans text-xs text-ink-muted">{email} • {location}</p>
                <p className="font-sans text-xs text-ink/80 line-clamp-2">{bio}</p>
              </div>

              <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">2. KYC & Verification</span>
                  {!isAddingRoleToExisting && (
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-mono font-bold text-burgundy inline-flex items-center gap-1 hover:underline">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <StatusPill status={kycStatus} />
                  {maskedIdRef && <span className="font-mono text-xs">{maskedIdRef}</span>}
                </div>
              </div>

              <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">3. Teaching Info</span>
                  <button type="button" onClick={() => setStep(3)} className="text-xs font-mono font-bold text-burgundy inline-flex items-center gap-1 hover:underline">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="font-sans text-xs font-bold">{skills.join(', ')}</p>
                <p className="font-sans text-xs text-ink-muted">{experienceYears} years • {mode} • {classDurationMinutes} min</p>
              </div>

              <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">4 & 5. Certificates & Portfolio</span>
                  <button type="button" onClick={() => setStep(4)} className="text-xs font-mono font-bold text-burgundy inline-flex items-center gap-1 hover:underline">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="font-sans text-xs">{certificates.length} certificate(s) • {portfolio.length} portfolio item(s)</p>
                <StatusPill status={overallVerificationStatus} />
              </div>

              <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase">6. Teaching Fees</span>
                  <button type="button" onClick={() => setStep(6)} className="text-xs font-mono font-bold text-burgundy inline-flex items-center gap-1 hover:underline">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="font-sans text-sm font-bold">
                  {formatCurrencyINR(Number(monthlyFee) || 0)}/month • {formatCurrencyINR(Number(pricePerClass) || 0)}/class • Free Demo: {hasFreeDemo ? 'ON' : 'OFF'}
                </p>
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-ink/10">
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
          <p className="font-sans text-sm text-ink">Are you sure you want to remove this certificate?</p>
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
                <video src={lightboxItem.mediaUrl} controls className="w-full max-h-[420px] rounded-xl border border-ink bg-ink" />
              ) : (
                <img src={lightboxItem.mediaUrl} alt={lightboxItem.title} className="w-full max-h-[420px] object-contain rounded-xl border border-ink" />
              )
            ) : (
              <p className="font-sans text-sm text-ink-muted py-8 text-center">
                Preview not available after refresh. Please upload again.
              </p>
            )}
            <p className="font-sans text-sm text-ink">{lightboxItem.caption}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
