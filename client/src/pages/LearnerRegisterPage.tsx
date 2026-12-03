import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Compass,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Search,
  Plus,
  X,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import storageService from '../services/storageService.js';
import sessionMedia from '../services/sessionMedia.js';
import { KYCStatus } from '../types/index.js';
import {
  calculateAge,
  formatCurrencyINR,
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

const DRAFT_KEY = 'skillsync_learner_draft';

const DEFAULT_INTERESTS = [
  'Bharatanatyam',
  'Music',
  'Drawing',
  'Painting',
  'Photography',
  'Coding',
  'Web Development',
  'Cooking',
  'Language Learning',
  'Graphic Design',
];

export const LearnerRegisterPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // If user is already logged in and already has a learner profile, send to learner dashboard
  useEffect(() => {
    if (user && user.learnerProfile) {
      navigate('/dashboard/learner', { replace: true });
    }
  }, [user, navigate]);

  const isAddingRoleToExisting = Boolean(user && !user.learnerProfile);

  // Load draft (never passwords or full Aadhaar numbers)
  const loadDraft = () => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const draft = !isAddingRoleToExisting ? loadDraft() : null;

  const [step, setStep] = useState<number>(isAddingRoleToExisting ? 3 : draft?.step || 1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1: Basic Info
  const [fullName, setFullName] = useState(user?.fullName || draft?.fullName || '');
  const [email, setEmail] = useState(user?.email || draft?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState(user?.phone || draft?.phone || '');
  const [dob, setDob] = useState(user?.dob || draft?.dob || '');
  const [location, setLocation] = useState(user?.location || draft?.location || '');
  const [avatarFile, setAvatarFile] = useState<UploadedFileMeta | null>(draft?.avatarFile || null);

  // Step 2: KYC (Mock only - full Aadhaar digits never saved to storage)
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

  // Step 3: Learning Preferences
  const [skillSearch, setSkillSearch] = useState('');
  const [interests, setInterests] = useState<string[]>(draft?.interests || ['Music', 'Drawing']);
  const [customSkill, setCustomSkill] = useState('');
  const [customSkillError, setCustomSkillError] = useState('');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(draft?.level || 'Beginner');
  const mode = 'Online' as const;
  const [timings, setTimings] = useState<'Morning' | 'Afternoon' | 'Evening' | 'Weekend'>(draft?.timings || 'Evening');
  const [goals, setGoals] = useState(draft?.goals || '');
  const [budgetPerMonth, setBudgetPerMonth] = useState<number>(draft?.budgetPerMonth || 2000);

  // Persist non-sensitive draft progress in sessionStorage
  useEffect(() => {
    if (isAddingRoleToExisting || submitted) return;
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          step,
          fullName,
          email,
          phone,
          dob,
          location,
          avatarFile,
          interests,
          level,
          mode,
          timings,
          goals,
          budgetPerMonth,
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
    interests,
    level,
    mode,
    timings,
    goals,
    budgetPerMonth,
    isAddingRoleToExisting,
    submitted,
  ]);

  // Warn on unsaved form changes
  useEffect(() => {
    const isDirty = Boolean(fullName || email || goals) && !submitted;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [fullName, email, goals, submitted]);

  const age = calculateAge(dob);
  const isUnder18 = dob !== '' && age >= 0 && age < 18;
  const strength = getPasswordStrength(password);

  // Quick Demo Autofill (Sample unregistered learner so full creation succeeds cleanly)
  const handleFillSampleLearner = () => {
    const uniqueSuffix = Math.floor(100 + Math.random() * 899);
    setFullName('Rohan Verma');
    setEmail(`rohan.verma${uniqueSuffix}@skillsync.demo`);
    setPassword('Learner123');
    setConfirmPassword('Learner123');
    setPhone(`98${Math.floor(10000000 + Math.random() * 89999999)}`);
    setDob('2001-06-14');
    setLocation('Bengaluru, Karnataka');
    setAadhaarDigits('451288901234');
    const mockId = `XXXX XXXX ${Math.floor(1000 + Math.random() * 8999)}`;
    setMaskedIdRef(mockId);
    setIdDocFile({
      mediaId: 'sample_id',
      fileName: 'sample_id_card.pdf',
      fileType: 'application/pdf',
      fileSize: 120400,
    });
    setSelfieFile({
      mediaId: 'sample_selfie',
      fileName: 'sample_selfie.jpg',
      fileType: 'image/jpeg',
      fileSize: 98200,
    });
    setEmailVerified(true);
    setPhoneVerified(true);
    setKycStatus('Verified');
    setInterests(['Music', 'Watercolor', 'Photography']);
    setLevel('Beginner');
    setTimings('Evening');
    setGoals('Learn acoustic violin basics and watercolor sketching on weekends.');
    setBudgetPerMonth(2500);
    setErrors({});
    setFormError('');
    showToast('Sample learner details filled', 'success');
  };

  const validateStep1 = (): boolean => {
    if (isAddingRoleToExisting) return true;
    const e: Record<string, string> = {};
    if (!isValidFullName(fullName)) {
      e.fullName = 'Enter 2–60 letters and spaces only.';
    }
    if (!isValidEmail(email)) {
      e.email = 'Enter a valid email address.';
    }
    if (!isValidPassword(password)) {
      e.password = 'Use at least 8 characters with a letter and a number.';
    }
    if (password !== confirmPassword) {
      e.confirmPassword = 'Passwords do not match.';
    }
    if (!isValidIndianPhone(phone)) {
      e.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }
    if (!dob || age < 5 || age > 110) {
      e.dob = 'Enter a valid date of birth.';
    }
    if (!location.trim()) {
      e.location = 'Please enter your city and state.';
    }

    // Duplicate identity check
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

  const handleVerifyIdentity = () => {
    const cleanDigits = aadhaarDigits.replace(/\D/g, '');
    if (cleanDigits.length !== 12 || !idDocFile || !selfieFile) return;

    const ref = maskAadhaarRef(cleanDigits);
    const dupMsg = storageService.checkDuplicateIdentity({ maskedIdRef: ref });
    if (dupMsg) {
      setFormError(dupMsg);
      return;
    }

    setFormError('');
    setMaskedIdRef(ref);
    setAadhaarDigits(''); // Clear raw 12 digits immediately; never retain or store full number
    setKycStatus('Pending');
    setKycVerifying(true);
    showToast('KYC status: Pending', 'info');

    setTimeout(() => {
      setKycStatus('Verified');
      setKycVerifying(false);
      showToast('Identity verified', 'success');
    }, 3000);
  };

  const validateStep3 = (): boolean => {
    const e: Record<string, string> = {};
    if (interests.length === 0) {
      e.interests = 'Select at least one skill you want to learn.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    setFormError('');
    setStep((s) => Math.min(3, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleInterest = (skill: string) => {
    setInterests((prev) =>
      prev.includes(skill) ? prev.filter((item) => item !== skill) : [...prev, skill]
    );
    setErrors((prev) => ({ ...prev, interests: '' }));
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkill.trim();
    setCustomSkillError('');
    if (trimmed.length < 2 || trimmed.length > 30) {
      setCustomSkillError('Skill must be 2–30 characters.');
      return;
    }
    if (interests.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setCustomSkillError('This skill is already added.');
      return;
    }
    setInterests((prev) => [...prev, trimmed]);
    setCustomSkill('');
    setErrors((prev) => ({ ...prev, interests: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;
    setSubmitting(true);
    setFormError('');

    try {
      const learnerProfile = {
        interests,
        level,
        mode,
        timings,
        goals: goals.trim(),
        budgetPerMonth,
      };

      if (isAddingRoleToExisting && user) {
        storageService.activateLearnerRoleForExistingUser(user.id, learnerProfile);
        refreshUser();
        setSubmitted(true);
        showToast('Learner profile activated', 'success');
        navigate('/dashboard/learner');
        return;
      }

      const avatarPreview = avatarFile ? sessionMedia.getUrl(avatarFile.mediaId) || undefined : undefined;
      const createdUser = storageService.registerLearner({
        fullName,
        email,
        password,
        phone,
        dob,
        location,
        avatar: avatarPreview,
        kycStatus,
        maskedIdRef: maskedIdRef || undefined,
        learnerProfile,
      });

      // If learner finished registration while KYC was still Pending, complete it shortly
      if (kycStatus === 'Pending' || kycStatus === 'Under Review') {
        setTimeout(() => {
          storageService.updateKycStatus(createdUser.id, 'Verified', maskedIdRef);
          refreshUser();
        }, 3000);
      }

      sessionStorage.removeItem(DRAFT_KEY);
      refreshUser();
      setSubmitted(true);
      showToast('Learner profile created!', 'success');
      navigate('/dashboard/learner');
    } catch (err: any) {
      setFormError(err.message || 'Could not create learner profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredInterests = DEFAULT_INTERESTS.filter((item) =>
    item.toLowerCase().includes(skillSearch.toLowerCase())
  );

  const canVerifyKyc =
    aadhaarDigits.replace(/\D/g, '').length === 12 &&
    Boolean(idDocFile) &&
    Boolean(selfieFile) &&
    kycStatus === 'Not Started';

  const formattedAadhaarMaskPreview =
    aadhaarDigits.length > 0
      ? aadhaarDigits
          .replace(/\D/g, '')
          .slice(0, 12)
          .replace(/(\d{4})(?=\d)/g, '$1 ')
      : maskedIdRef;

  return (
    <div className="min-h-screen bg-[#FFFFFF] cyber-grid-bg py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-[#FFFFFF] border border-[#111111] rounded-none p-6 sm:p-10 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2.5 border-b border-[#E5E5E5] pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#D7FF38] text-[#111111] border border-[#111111] font-mono text-[11px] font-bold uppercase tracking-widest rounded-none">
            <Compass className="w-3.5 h-3.5" />
            {isAddingRoleToExisting ? '/ACTIVATE LEARNER PROFILE' : '/01 LEARNER REGISTRATION'}
          </div>
          <h1 className="font-anton text-4xl sm:text-5xl uppercase text-[#111111] leading-none">
            {isAddingRoleToExisting ? 'BECOME A LEARNER' : 'START LEARNING'}
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#555555] max-w-lg mx-auto">
            {isAddingRoleToExisting
              ? 'Your verified identity and basic info are already linked. Set your learning preferences below.'
              : 'Create your account to book free demo classes and learn directly from verified online teachers.'}
          </p>
        </div>

        {/* TOP Quick Demo Autofill (New registrations only) */}
        {!isAddingRoleToExisting && (
          <div className="p-4 sm:p-5 rounded-none bg-[#F7F7F7] border border-[#111111] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs sm:text-sm font-bold uppercase text-[#111111] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#8655FF]" />
                Quick Demo Registration
              </p>
              <p className="font-sans text-xs sm:text-sm text-[#555555] mt-0.5">
                Fill all fields with sample learner data for instant testing.
              </p>
            </div>
            <Button type="button" variant="learner" size="sm" onClick={handleFillSampleLearner}>
              FILL SAMPLE LEARNER DETAILS
            </Button>
          </div>
        )}

        {/* Prefilled Verified Identity Banner when adding second role */}
        {isAddingRoleToExisting && user && (
          <div className="p-4 rounded-none bg-[#D7FF38] border border-[#111111] flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold text-[#111111] uppercase">
                Signed in as {user.fullName} ({user.email})
              </p>
              <p className="font-sans text-xs text-[#111111]">
                No repeat signup or KYC needed. Your existing identity is reused.
              </p>
            </div>
            <StatusPill status={user.kycStatus} />
          </div>
        )}

        {/* Stepper */}
        <Stepper
          roleTheme="learner"
          currentStep={step}
          onStepClick={(target) => {
            if (isAddingRoleToExisting && target < 3) return;
            setStep(target);
          }}
          steps={[
            { id: 1, label: 'Basic Info' },
            { id: 2, label: 'Identity (KYC)' },
            { id: 3, label: 'Preferences' },
          ]}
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

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 1: BASIC INFORMATION */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-anton text-2xl uppercase text-[#111111]">01 // BASIC INFORMATION</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Full Name" htmlFor="l-name" required error={errors.fullName}>
                  <input
                    id="l-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rohan Verma"
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                  />
                </FormField>

                <FormField label="Email Address" htmlFor="l-email" required error={errors.email}>
                  <input
                    id="l-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rohan@example.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                  />
                </FormField>

                <FormField
                  label="Password"
                  htmlFor="l-pass"
                  required
                  error={errors.password}
                  helperText="At least 8 characters with a letter and a number."
                >
                  <div className="relative">
                    <input
                      id="l-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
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
                    <div className="mt-2 space-y-1">
                      <div className="grid grid-cols-3 gap-1.5">
                        {[1, 2, 3].map((bar) => (
                          <div
                            key={bar}
                            className={`h-1.5 rounded-none ${
                              strength.score >= bar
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
                      <span className="font-mono text-[11px] font-bold uppercase text-[#888888]">
                        Strength: {strength.label}
                      </span>
                    </div>
                  )}
                </FormField>

                <FormField label="Confirm Password" htmlFor="l-cpass" required error={errors.confirmPassword}>
                  <input
                    id="l-cpass"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                  />
                </FormField>

                <FormField label="Phone Number" htmlFor="l-phone" required error={errors.phone}>
                  <input
                    id="l-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit Indian mobile (e.g. 9876543210)"
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                  />
                </FormField>

                <FormField label="Date of Birth" htmlFor="l-dob" required error={errors.dob}>
                  <input
                    id="l-dob"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                  />
                  {isUnder18 && (
                    <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] border border-[#111111] rounded-none px-2.5 py-1.5 mt-1.5">
                      Parent or guardian should help with payments.
                    </p>
                  )}
                </FormField>

                <FormField label="Address (City, State)" htmlFor="l-loc" required error={errors.location} className="sm:col-span-2">
                  <input
                    id="l-loc"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Indiranagar, Bengaluru, Karnataka"
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none focus:bg-[#FFFFFF]"
                  />
                </FormField>
              </div>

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
                <Button type="button" variant="learner" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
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

              <div className="p-3.5 bg-[#D7FF38] border border-[#111111] rounded-none flex items-center gap-2.5 font-mono text-xs font-bold text-[#111111]">
                <ShieldCheck className="w-5 h-5 text-[#111111] shrink-0" />
                <span>Demo only. Real Aadhaar details are never saved. Use demo code 123456 for phone/email.</span>
              </div>

              {/* Phone & Email Mock Verification */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase text-[#111111]">Email Verification</span>
                    <StatusPill status={emailVerified ? 'Verified' : 'Not Started'} />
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
                            variant="learner"
                            size="sm"
                            onClick={() => {
                              if (emailOtp.trim() === '123456') {
                                setEmailVerified(true);
                                showToast('Email verified', 'success');
                              } else {
                                showToast('Enter demo code 123456', 'error');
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
                    <span className="font-mono text-xs font-bold uppercase text-[#111111]">Phone Verification</span>
                    <StatusPill status={phoneVerified ? 'Verified' : 'Not Started'} />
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
                            variant="learner"
                            size="sm"
                            onClick={() => {
                              if (phoneOtp.trim() === '123456') {
                                setPhoneVerified(true);
                                showToast('Phone verified', 'success');
                              } else {
                                showToast('Enter demo code 123456', 'error');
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
                label="Aadhaar Number (Mock 12-Digit Input)"
                htmlFor="l-aadhaar"
                helperText={
                  maskedIdRef
                    ? `Masked reference saved: ${maskedIdRef}`
                    : 'Only the last 4 digits are kept as a mock reference. Never saved in full.'
                }
              >
                <input
                  id="l-aadhaar"
                  type="text"
                  inputMode="numeric"
                  disabled={kycStatus !== 'Not Started'}
                  value={kycStatus === 'Not Started' ? formattedAadhaarMaskPreview : maskedIdRef || 'XXXX XXXX 1234'}
                  onChange={(e) => setAadhaarDigits(e.target.value.replace(/\D/g, '').slice(0, 12))}
                  placeholder="Enter any 12 digits (e.g. 123456781234)"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm tracking-widest disabled:opacity-70 outline-none"
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FileUpload
                  label="Upload Identity Document *"
                  accept=".jpg,.jpeg,.png,.pdf"
                  allowedMimePrefixes={['image/jpeg', 'image/png', 'application/pdf']}
                  allowedExtensionsLabel="JPG, PNG or PDF"
                  maxSizeMB={5}
                  value={idDocFile}
                  onChange={setIdDocFile}
                  compact
                />
                <FileUpload
                  label="Upload Selfie *"
                  accept=".jpg,.jpeg,.png,.pdf"
                  allowedMimePrefixes={['image/jpeg', 'image/png', 'application/pdf']}
                  allowedExtensionsLabel="JPG, PNG or PDF"
                  maxSizeMB={5}
                  value={selfieFile}
                  onChange={setSelfieFile}
                  compact
                />
              </div>

              <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-[#111111]">Verification Status:</span>
                    <StatusPill status={kycStatus} />
                  </div>
                  <p className="font-sans text-xs text-[#888888]">
                    {(kycStatus === 'Pending' || kycStatus === 'Under Review') &&
                      'Checking details (about 3 seconds)... You can continue now.'}
                    {kycStatus === 'Verified' && 'Identity verified for your SkillSync account.'}
                    {kycStatus === 'Not Started' && 'Enter 12 digits and upload both files to enable Verify Identity.'}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="learner"
                  size="sm"
                  disabled={!canVerifyKyc || kycVerifying}
                  onClick={handleVerifyIdentity}
                  icon={
                    kycVerifying ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )
                  }
                >
                  {kycVerifying ? 'Verifying...' : 'VERIFY IDENTITY'}
                </Button>
              </div>

              <div className="flex items-center justify-between pt-3">
                <Button type="button" variant="secondary" onClick={() => setStep(1)} icon={<ArrowLeft className="w-4 h-4" />}>
                  Back
                </Button>
                <Button type="button" variant="learner" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                  Next: Learning Preferences
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: LEARNING PREFERENCES */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-anton text-2xl uppercase text-[#111111]">03 // LEARNING PREFERENCES</h2>

              <div className="space-y-3">
                <label className="block font-mono text-xs font-bold text-[#111111] uppercase tracking-wider">
                  What skills do you want to learn? <span className="text-[#8655FF]">*</span>
                </label>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#8655FF] absolute left-3 top-3.5" />
                  <input
                    type="text"
                    value={skillSearch}
                    onChange={(e) => setSkillSearch(e.target.value)}
                    placeholder="Search skills..."
                    aria-label="Search skills"
                    className="w-full pl-9 pr-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {filteredInterests.map((skill) => {
                    const active = interests.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleInterest(skill)}
                        className={`px-3.5 py-2 min-h-[40px] rounded-none font-mono text-xs font-bold uppercase border transition ${
                          active
                            ? 'bg-[#111111] text-[#D7FF38] border-[#111111]'
                            : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {skill}
                      </button>
                    );
                  })}
                </div>

                {/* Selected custom skills */}
                {interests.filter((i) => !DEFAULT_INTERESTS.includes(i)).length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {interests
                      .filter((i) => !DEFAULT_INTERESTS.includes(i))
                      .map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#D7FF38] text-[#111111] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => toggleInterest(skill)}
                            aria-label={`Remove ${skill}`}
                            className="hover:text-[#8655FF]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => {
                      setCustomSkill(e.target.value);
                      setCustomSkillError('');
                    }}
                    placeholder="Add your own skill (2–30 chars)"
                    aria-label="Add your own skill"
                    className="flex-1 px-3.5 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                  />
                  <Button type="button" variant="secondary" size="sm" onClick={handleAddCustomSkill} icon={<Plus className="w-4 h-4" />}>
                    Add Skill
                  </Button>
                </div>
                {customSkillError && <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] px-2 py-1 border border-[#111111]">{customSkillError}</p>}
                {errors.interests && (
                  <p role="alert" className="font-mono text-xs font-bold text-[#D7FF38] bg-[#111111] px-3 py-2 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.interests}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="Current Skill Level" htmlFor="l-level">
                  <select
                    id="l-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as any)}
                    className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </FormField>

                <FormField label="Preferred Mode">
                  <div className="w-full px-3 py-2.5 min-h-[44px] bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111] flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      <Video className="w-4 h-4 text-[#111111]" />
                      <span>Online</span>
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-[#111111]" />
                  </div>
                </FormField>

                <FormField label="Preferred Timings" htmlFor="l-timings">
                  <select
                    id="l-timings"
                    value={timings}
                    onChange={(e) => setTimings(e.target.value as any)}
                    className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase outline-none"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Weekend">Weekend</option>
                  </select>
                </FormField>
              </div>

              <FormField label={`Expected Monthly Budget: ${formatCurrencyINR(budgetPerMonth)} / month`} htmlFor="l-budget">
                <input
                  id="l-budget"
                  type="range"
                  min={500}
                  max={10000}
                  step={250}
                  value={budgetPerMonth}
                  onChange={(e) => setBudgetPerMonth(Number(e.target.value))}
                  className="w-full accent-[#8655FF]"
                />
                <div className="flex justify-between font-mono text-[11px] text-[#888888]">
                  <span>₹500</span>
                  <span>₹5,000</span>
                  <span>₹10,000</span>
                </div>
              </FormField>

              <FormField label="Learning Goals" htmlFor="l-goals">
                <textarea
                  id="l-goals"
                  rows={3}
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="What would you like to achieve in your first month?"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                />
              </FormField>

              <div className="flex items-center justify-between pt-4 border-t border-[#E5E5E5]">
                {!isAddingRoleToExisting ? (
                  <Button type="button" variant="secondary" onClick={() => setStep(2)} icon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                ) : (
                  <Link to="/dashboard/teacher">
                    <Button type="button" variant="secondary">
                      Cancel
                    </Button>
                  </Link>
                )}

                <Button type="submit" variant="learner" loading={submitting} icon={<ArrowRight className="w-4 h-4" />}>
                  CREATE LEARNER PROFILE
                </Button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
