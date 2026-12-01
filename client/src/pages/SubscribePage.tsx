import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building2,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Loader2,
  Receipt,
} from 'lucide-react';
import storageService from '../services/storageService.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { SubscriptionPaymentRecord, TeacherDirectoryItem } from '../types/index.js';
import {
  addOneMonth,
  daysUntil,
  formatCurrencyINR,
  formatDateIST,
  isValidUPI,
} from '../utils/formatters.js';
import { Card } from '../components/common/Card.js';
import { Button } from '../components/common/Button.js';
import { Stepper } from '../components/common/Stepper.js';
import { DemoBookingModal } from '../components/course/DemoBookingModal.js';

export const SubscribePage: React.FC = () => {
  const { teacherId } = useParams<{ teacherId: string }>();
  const [searchParams] = useSearchParams();
  const { user, activeRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState<TeacherDirectoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDemoModal, setShowDemoModal] = useState(false);

  const [checkoutStep, setCheckoutStep] = useState<number>(1);
  const [selectedSkill, setSelectedSkill] = useState<string>(searchParams.get('skill') || '');
  const [methodType, setMethodType] = useState<'UPI' | 'Debit Card' | 'Bank Account'>('UPI');
  const [upiId, setUpiId] = useState('learner@okicici');
  const [demoCardInput, setDemoCardInput] = useState('4242 4242 4242 4242');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [simulateFailure, setSimulateFailure] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<SubscriptionPaymentRecord | null>(null);

  useEffect(() => {
    if (teacherId) {
      const found = storageService.getTeacherById(teacherId);
      setTeacher(found);
      if (found && !selectedSkill) {
        setSelectedSkill(found.skills[0] || 'Skill Class');
      }
    }
    setLoading(false);
  }, [teacherId]);

  const hasCompletedDemo = useMemo(() => {
    if (!user || !teacher) return false;
    return storageService.hasCompletedDemoWithTeacher(user.id, teacher.userId);
  }, [user, teacher]);

  const alreadySubscribed = useMemo(() => {
    if (!user || !teacher || !selectedSkill) return false;
    return storageService
      .getSubscriptionsForLearner(user.id)
      .some(
        (s) =>
          s.teacherId === teacher.userId &&
          s.skill.toLowerCase() === selectedSkill.toLowerCase() &&
          s.status === 'Active'
      );
  }, [user, teacher, selectedSkill]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="w-10 h-10 border-4 border-ink border-t-mustard rounded-full animate-spin" />
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-[60vh] bg-cream flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-bungee text-2xl text-ink">Teacher Not Found</h1>
          <Link to="/teachers">
            <Button variant="secondary">Find Teachers</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] bg-cream flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-bungee text-2xl text-ink">Log In Required</h1>
          <p className="font-sans text-sm text-ink-muted">Please log in as a learner to subscribe.</p>
          <Link to="/login">
            <Button variant="primary">Log In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Payment Guard: must complete a free demo first unless teacher turned Free Demo OFF
  const blockedByDemoGuard = teacher.hasFreeDemo && !hasCompletedDemo;
  const startDate = new Date();
  const nextPayDate = addOneMonth(startDate);
  const daysLeft = daysUntil(nextPayDate);

  const getMaskedMethodSummary = (): string => {
    if (methodType === 'UPI') return upiId.trim();
    if (methodType === 'Debit Card') {
      const digits = demoCardInput.replace(/\D/g, '');
      const last4 = digits.slice(-4) || '4242';
      return `Card ending ${last4}`;
    }
    return `${selectedBank} (XXXXXX1234)`;
  };

  const handleValidateMethodAndNext = () => {
    setErrorMsg('');
    if (methodType === 'UPI' && !isValidUPI(upiId)) {
      setErrorMsg('Enter a valid UPI ID format (for example name@bank).');
      return;
    }
    if (methodType === 'Debit Card') {
      const digits = demoCardInput.replace(/\D/g, '');
      if (digits.length !== 16) {
        setErrorMsg('Enter a 16-digit demo card number.');
        return;
      }
    }
    setCheckoutStep(3);
  };

  const handleConfirmPayment = () => {
    setProcessing(true);
    setErrorMsg('');
    const maskedMethod = getMaskedMethodSummary();
    // Clear raw demo card digits immediately
    setDemoCardInput('');

    setTimeout(() => {
      try {
        const res = storageService.startMonthlySubscription({
          learnerId: user.id,
          teacherId: teacher.userId,
          skill: selectedSkill,
          methodType,
          maskedMethod,
          simulateFailure,
        });
        setReceipt(res.payment);
        setCheckoutStep(4);
        showToast('Subscription started!', 'success');
      } catch (err: any) {
        setErrorMsg(err.message || 'Payment Failed – try again');
        showToast('Payment Failed – try again', 'error');
        setCheckoutStep(2);
      } finally {
        setProcessing(false);
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-cream py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to={`/teachers/${teacher.userId}`}
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink hover:text-burgundy"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {teacher.user.fullName}
        </Link>

        <div className="p-3.5 bg-mustard/40 border-2 border-ink rounded-xl flex items-center gap-2 font-mono text-xs font-bold text-ink">
          <ShieldCheck className="w-4 h-4 text-[#2F5D46] shrink-0" />
          <span>Demo payment – no money is charged.</span>
        </div>

        {/* Payment Guard Screen */}
        {blockedByDemoGuard ? (
          <Card accent="learner" padding="lg" className="text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FEF3C7] border-2 border-[#92400E] flex items-center justify-center">
              <Calendar className="w-7 h-7 text-[#92400E]" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h1 className="font-bungee text-2xl text-ink">Please attend a free demo first</h1>
              <p className="font-sans text-sm text-ink-muted">
                Every learner gets a free demo class with <strong>{teacher.user.fullName}</strong> before starting a monthly subscription.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="learner"
                onClick={() => setShowDemoModal(true)}
                icon={<Calendar className="w-4 h-4" />}
              >
                Book Free Demo
              </Button>
              <Link to="/dashboard/learner">
                <Button type="button" variant="secondary">
                  View My Bookings
                </Button>
              </Link>
            </div>
          </Card>
        ) : alreadySubscribed && checkoutStep < 4 ? (
          <Card padding="lg" className="text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-burgundy mx-auto" />
            <h1 className="font-bungee text-2xl text-ink">Already Subscribed</h1>
            <p className="font-sans text-sm text-ink-muted">
              You already have an active monthly subscription for <strong>{selectedSkill}</strong> with {teacher.user.fullName}.
            </p>
            <Link to="/dashboard/learner">
              <Button variant="learner">Manage Subscriptions</Button>
            </Link>
          </Card>
        ) : activeRole === 'teacher' && user.id === teacher.userId ? (
          <Card padding="lg" className="text-center space-y-4">
            <h1 className="font-bungee text-2xl text-ink">Own Profile</h1>
            <p className="font-sans text-sm text-ink-muted">You cannot subscribe to your own teaching profile.</p>
          </Card>
        ) : (
          <Card accent="learner" padding="lg" className="space-y-6">
            <div>
              <h1 className="font-bungee text-2xl sm:text-3xl text-ink">MONTHLY SUBSCRIPTION</h1>
              <p className="font-sans text-xs text-ink-muted">
                Simple monthly pass. Cancel anytime before the next renewal date.
              </p>
            </div>

            <Stepper
              roleTheme="learner"
              currentStep={checkoutStep}
              steps={[
                { id: 1, label: 'Review Plan' },
                { id: 2, label: 'Payment Method' },
                { id: 3, label: 'Confirm' },
                { id: 4, label: 'Success' },
              ]}
            />

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 bg-red-50 border-2 border-red-700 rounded-xl font-mono text-xs font-bold text-red-900 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* STEP 1: REVIEW PLAN */}
            {checkoutStep === 1 && (
              <div className="space-y-5">
                <div className="flex items-center gap-4 p-4 bg-cream border-2 border-ink rounded-xl">
                  <img
                    src={teacher.user.avatar}
                    alt={teacher.user.fullName}
                    className="w-14 h-14 rounded-xl border border-ink object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-sans font-bold text-base text-ink">{teacher.user.fullName}</p>
                    <p className="font-mono text-xs text-ink-muted">{teacher.title}</p>
                  </div>
                </div>

                <div>
                  <label htmlFor="sub-skill" className="block font-mono text-xs font-bold uppercase text-ink mb-1.5">
                    Select Skill / Course
                  </label>
                  <select
                    id="sub-skill"
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                  >
                    {teacher.skills.map((s) => (
                      <option key={s} value={s}>
                        Monthly {s} Classes
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-2 font-mono text-xs">
                  <div className="flex justify-between">
                    <span>Monthly Fee</span>
                    <strong>{formatCurrencyINR(teacher.monthlyFee)}</strong>
                  </div>
                  <div className="flex justify-between text-[#2F5D46]">
                    <span>Hidden Charges</span>
                    <strong>₹0</strong>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-ink/20 text-sm font-bold text-ink">
                    <span>Total Due Today</span>
                    <span>{formatCurrencyINR(teacher.monthlyFee)}</span>
                  </div>
                  <div className="pt-2 border-t border-ink/10 text-ink-muted space-y-1">
                    <p>Start Date: {formatDateIST(startDate)}</p>
                    <p>
                      Next Payment Date: {formatDateIST(nextPayDate)} (Next payment in {daysLeft} days)
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="button" variant="learner" onClick={() => setCheckoutStep(2)}>
                    Continue to Payment Method →
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 2: CHOOSE PAYMENT METHOD */}
            {checkoutStep === 2 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'UPI', label: 'UPI', icon: Smartphone },
                    { id: 'Debit Card', label: 'Debit Card', icon: CreditCard },
                    { id: 'Bank Account', label: 'Bank Account', icon: Building2 },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = methodType === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMethodType(m.id as any);
                          setErrorMsg('');
                        }}
                        className={`p-3.5 rounded-xl border-2 font-mono text-xs font-bold flex items-center gap-2.5 transition min-h-[48px] ${
                          active
                            ? 'bg-[#2F5D46] text-softwhite border-ink shadow-brutal-sm'
                            : 'bg-cream text-ink border-ink/40 hover:border-ink'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {methodType === 'UPI' && (
                  <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-2">
                    <label htmlFor="upi-input" className="block font-mono text-xs font-bold uppercase text-ink">
                      UPI ID (Format check only — no OTP or PIN)
                    </label>
                    <input
                      id="upi-input"
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@bank"
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-mono text-sm"
                    />
                  </div>
                )}

                {methodType === 'Debit Card' && (
                  <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-2">
                    <label htmlFor="card-input" className="block font-mono text-xs font-bold uppercase text-ink">
                      Demo Card Number (Never saved; masked to last 4 digits)
                    </label>
                    <input
                      id="card-input"
                      type="text"
                      inputMode="numeric"
                      value={demoCardInput}
                      onChange={(e) =>
                        setDemoCardInput(
                          e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 16)
                            .replace(/(\d{4})(?=\d)/g, '$1 ')
                        )
                      }
                      placeholder="4242 4242 4242 4242"
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-mono text-sm tracking-widest"
                    />
                    <p className="font-sans text-xs text-ink-muted">
                      No CVV, OTP, or PIN is requested in Demo Mode.
                    </p>
                  </div>
                )}

                {methodType === 'Bank Account' && (
                  <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-3">
                    <label htmlFor="bank-sel" className="block font-mono text-xs font-bold uppercase text-ink">
                      Select Sample Bank
                    </label>
                    <select
                      id="bank-sel"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                    >
                      <option value="HDFC Bank">HDFC Bank (XXXXXX1234)</option>
                      <option value="ICICI Bank">ICICI Bank (XXXXXX1234)</option>
                      <option value="State Bank of India">State Bank of India (XXXXXX1234)</option>
                      <option value="Axis Bank">Axis Bank (XXXXXX1234)</option>
                    </select>
                  </div>
                )}

                <label className="flex items-center gap-2 p-3 bg-cream/60 border border-ink/30 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="w-4 h-4 accent-[#702F40]"
                  />
                  <span className="font-mono text-xs font-bold text-ink">
                    Simulate Payment Failure (Demo test path)
                  </span>
                </label>

                <div className="flex justify-between">
                  <Button type="button" variant="secondary" onClick={() => setCheckoutStep(1)}>
                    Back
                  </Button>
                  <Button type="button" variant="learner" onClick={handleValidateMethodAndNext}>
                    Review & Confirm →
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3: CONFIRM */}
            {checkoutStep === 3 && (
              <div className="space-y-5">
                <div className="p-5 bg-cream border-2 border-ink rounded-xl space-y-2.5 font-sans text-sm">
                  <p><strong>Teacher:</strong> {teacher.user.fullName}</p>
                  <p><strong>Course:</strong> Monthly {selectedSkill} Classes</p>
                  <p><strong>Amount:</strong> {formatCurrencyINR(teacher.monthlyFee)} / month</p>
                  <p><strong>Payment Method:</strong> {methodType} ({getMaskedMethodSummary()})</p>
                  <p><strong>Next Payment Date:</strong> {formatDateIST(nextPayDate)}</p>
                </div>

                <div className="flex justify-between">
                  <Button type="button" variant="secondary" disabled={processing} onClick={() => setCheckoutStep(2)}>
                    Back
                  </Button>
                  <Button
                    type="button"
                    variant="learner"
                    loading={processing}
                    onClick={handleConfirmPayment}
                    icon={processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  >
                    {processing ? 'Processing (Demo)...' : `Confirm Demo Payment • ${formatCurrencyINR(teacher.monthlyFee)}`}
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 4: RECEIPT */}
            {checkoutStep === 4 && receipt && (
              <div className="space-y-5">
                <div className="p-5 bg-[#DCFCE7] border-2 border-[#166534] rounded-2xl text-center space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-[#166534] mx-auto" />
                  <h2 className="font-bungee text-2xl text-ink">SUBSCRIPTION ACTIVE!</h2>
                  <p className="font-sans text-xs text-ink">
                    Demo payment confirmed. No real money was charged.
                  </p>
                </div>

                <div className="p-5 bg-cream border-2 border-ink rounded-xl space-y-2 font-mono text-xs">
                  <div className="flex items-center gap-2 font-bold text-sm text-ink pb-2 border-b border-ink/15">
                    <Receipt className="w-4 h-4 text-burgundy" />
                    <span>Demo Receipt</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Transaction ID:</span>
                    <strong>{receipt.transactionId}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <strong>{formatDateIST(receipt.date)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Teacher:</span>
                    <strong>{receipt.teacherName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Course:</span>
                    <strong>{receipt.courseTitle}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Method:</span>
                    <strong>{receipt.methodType} ({receipt.maskedMethod})</strong>
                  </div>
                  <div className="flex justify-between text-sm font-bold pt-2 border-t border-ink/15">
                    <span>Paid Amount:</span>
                    <span>{formatCurrencyINR(receipt.amount)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                  <Button type="button" variant="secondary" onClick={() => navigate('/teachers')}>
                    Explore More Teachers
                  </Button>
                  <Button type="button" variant="learner" onClick={() => navigate('/dashboard/learner')}>
                    View My Subscriptions
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>

      {showDemoModal && (
        <DemoBookingModal
          teacher={teacher}
          isOpen={showDemoModal}
          onClose={() => setShowDemoModal(false)}
          onSuccess={() => setShowDemoModal(false)}
        />
      )}
    </div>
  );
};
