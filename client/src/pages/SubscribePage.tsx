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
  const [payAdvanceOnly, setPayAdvanceOnly] = useState(false);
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
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFFFFF]">
        <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] animate-spin" />
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-[60vh] bg-[#FFFFFF] flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-anton text-3xl uppercase text-[#111111]">TEACHER NOT FOUND</h1>
          <Link to="/teachers">
            <Button variant="secondary">Find Teachers</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] bg-[#FFFFFF] flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-anton text-3xl uppercase text-[#111111]">LOG IN REQUIRED</h1>
          <p className="font-sans text-sm text-[#888888]">Please log in as a learner to subscribe.</p>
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
          payAdvanceOnly,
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
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to={`/teachers/${teacher.userId}`}
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#111111] hover:text-[#8655FF]"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO {teacher.user.fullName}
        </Link>

        <div className="p-3.5 bg-[#D7FF38] border border-[#111111] rounded-none flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#111111]">
          <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0" />
          <span>DEMO PAYMENT // NO REAL MONEY IS CHARGED.</span>
        </div>

        {/* Payment Guard Screen */}
        {blockedByDemoGuard ? (
          <Card accent="learner" padding="lg" className="text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-none bg-[#D7FF38] border border-[#111111] flex items-center justify-center">
              <Calendar className="w-7 h-7 text-[#111111]" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h1 className="font-anton text-3xl uppercase text-[#111111]">PLEASE ATTEND A FREE DEMO FIRST</h1>
              <p className="font-sans text-sm text-[#888888]">
                Every learner gets a free demo class with <strong className="text-[#111111]">{teacher.user.fullName}</strong> before starting a monthly subscription.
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
            <AlertCircle className="w-10 h-10 text-[#8655FF] mx-auto" />
            <h1 className="font-anton text-3xl uppercase text-[#111111]">ALREADY SUBSCRIBED</h1>
            <p className="font-sans text-sm text-[#888888]">
              You already have an active monthly subscription for <strong className="text-[#111111]">{selectedSkill}</strong> with {teacher.user.fullName}.
            </p>
            <Link to="/dashboard/learner">
              <Button variant="learner">Manage Subscriptions</Button>
            </Link>
          </Card>
        ) : activeRole === 'teacher' && user.id === teacher.userId ? (
          <Card padding="lg" className="text-center space-y-4">
            <h1 className="font-anton text-3xl uppercase text-[#111111]">OWN PROFILE</h1>
            <p className="font-sans text-sm text-[#888888]">You cannot subscribe to your own teaching profile.</p>
          </Card>
        ) : (
          <Card accent="learner" padding="lg" className="space-y-6">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#666666] block mb-1.5">
                /CHECKOUT // MONTHLY PASS
              </span>
              <h1 className="font-anton text-4xl sm:text-5xl uppercase text-[#111111]">MONTHLY SUBSCRIPTION</h1>
              <p className="font-sans text-sm text-[#555555] mt-1.5">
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
                className="p-3.5 bg-[#111111] border border-[#111111] rounded-none font-mono text-xs font-bold text-[#D7FF38] flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* STEP 1: REVIEW PLAN */}
            {checkoutStep === 1 && (
              <div className="space-y-5">
                <div className="flex items-center gap-4 p-4 bg-[#F7F7F7] border border-[#111111] rounded-none">
                  <img
                    src={teacher.user.avatar}
                    alt={teacher.user.fullName}
                    className="w-14 h-14 rounded-none border border-[#111111] object-cover grayscale"
                  />
                  <div className="flex-1">
                    <p className="font-sans font-bold text-base text-[#111111]">{teacher.user.fullName}</p>
                    <p className="font-mono text-xs uppercase text-[#888888]">{teacher.title}</p>
                  </div>
                </div>

                <div>
                  <label htmlFor="sub-skill" className="block font-mono text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                    Select Skill / Course
                  </label>
                  <select
                    id="sub-skill"
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[46px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs sm:text-sm font-bold text-[#111111]"
                  >
                    {teacher.skills.map((s) => (
                      <option key={s} value={s}>
                        Monthly {s} Classes
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2 font-mono text-xs text-[#111111]">
                  <div className="flex justify-between">
                    <span className="text-[#888888]">LEARNING MODE</span>
                    <strong>ONLINE</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">MONTHLY FEE</span>
                    <strong>{formatCurrencyINR(teacher.monthlyFee)}</strong>
                  </div>
                  <div className="flex justify-between text-[#8655FF]">
                    <span>HIDDEN CHARGES</span>
                    <strong>₹0</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">CLASSES & DURATION</span>
                    <strong>{teacher.packageClassesCount ?? 8} classes / {teacher.packageDurationDays ?? 30} days</strong>
                  </div>
                  <div className="p-2.5 bg-[#F7F7F7] border border-[#111111] space-y-1.5 my-2">
                    <span className="block text-[10px] font-bold uppercase text-[#8655FF]">CONTINUITY PAYMENT OPTION (SIMULATED)</span>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="radio"
                        checked={!payAdvanceOnly}
                        onChange={() => setPayAdvanceOnly(false)}
                      />
                      Full Monthly Package: {formatCurrencyINR(teacher.monthlyFee)}
                    </label>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="radio"
                        checked={payAdvanceOnly}
                        onChange={() => setPayAdvanceOnly(true)}
                      />
                      Reserve with Advance Fee: {formatCurrencyINR(teacher.advanceAmount ?? 300)} (Bal ₹{Math.max(0, teacher.monthlyFee - (teacher.advanceAmount ?? 300))})
                    </label>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E5E5E5] text-sm font-bold text-[#111111]">
                    <span>TOTAL DUE TODAY</span>
                    <span>
                      {formatCurrencyINR(
                        payAdvanceOnly
                          ? Math.min(teacher.monthlyFee, teacher.advanceAmount ?? 300)
                          : teacher.monthlyFee
                      )}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E5E5E5] text-[#888888] space-y-1">
                    <p>START DATE: {formatDateIST(startDate)}</p>
                    <p>
                      NEXT PAYMENT DATE: {formatDateIST(nextPayDate)} (NEXT PAYMENT IN {daysLeft} DAYS)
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
                        className={`p-3.5 rounded-none border font-mono text-xs font-bold uppercase flex items-center gap-2.5 transition min-h-[48px] ${
                          active
                            ? 'bg-[#111111] text-[#D7FF38] border-[#111111]'
                            : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {methodType === 'UPI' && (
                  <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2">
                    <label htmlFor="upi-input" className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#111111]">
                      UPI ID (Format check only — no OTP or PIN)
                    </label>
                    <input
                      id="upi-input"
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@bank"
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-sm outline-none"
                    />
                  </div>
                )}

                {methodType === 'Debit Card' && (
                  <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2">
                    <label htmlFor="card-input" className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#111111]">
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
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-sm tracking-widest outline-none"
                    />
                    <p className="font-sans text-xs text-[#888888]">
                      No CVV, OTP, or PIN is requested in Demo Mode.
                    </p>
                  </div>
                )}

                {methodType === 'Bank Account' && (
                  <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-3">
                    <label htmlFor="bank-sel" className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#111111]">
                      Select Sample Bank
                    </label>
                    <select
                      id="bank-sel"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs font-bold outline-none"
                    >
                      <option value="HDFC Bank">HDFC Bank (XXXXXX1234)</option>
                      <option value="ICICI Bank">ICICI Bank (XXXXXX1234)</option>
                      <option value="State Bank of India">State Bank of India (XXXXXX1234)</option>
                      <option value="Axis Bank">Axis Bank (XXXXXX1234)</option>
                    </select>
                  </div>
                )}

                <label className="flex items-center gap-2 p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="w-4 h-4 accent-[#8655FF]"
                  />
                  <span className="font-mono text-xs font-bold uppercase text-[#111111]">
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
                <div className="p-5 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2.5 font-mono text-xs text-[#111111]">
                  <p><strong className="text-[#888888]">TEACHER:</strong> {teacher.user.fullName}</p>
                  <p><strong className="text-[#888888]">COURSE:</strong> Monthly {selectedSkill} Classes</p>
                  <p><strong className="text-[#888888]">AMOUNT:</strong> {formatCurrencyINR(teacher.monthlyFee)} / month</p>
                  <p><strong className="text-[#888888]">PAYMENT METHOD:</strong> {methodType} ({getMaskedMethodSummary()})</p>
                  <p><strong className="text-[#888888]">NEXT PAYMENT DATE:</strong> {formatDateIST(nextPayDate)}</p>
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
                <div className="p-5 bg-[#D7FF38] border border-[#111111] rounded-none text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-[#111111] mx-auto" />
                  <h2 className="font-anton text-3xl uppercase text-[#111111]">SUBSCRIPTION ACTIVE</h2>
                  <p className="font-mono text-xs uppercase text-[#111111]">
                    Demo payment confirmed. No real money was charged.
                  </p>
                </div>

                <div className="p-5 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2 font-mono text-xs text-[#111111]">
                  <div className="flex items-center gap-2 font-bold text-xs uppercase text-[#111111] pb-2 border-b border-[#E5E5E5]">
                    <Receipt className="w-4 h-4 text-[#8655FF]" />
                    <span>DEMO RECEIPT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">TRANSACTION ID:</span>
                    <strong>{receipt.transactionId}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">DATE:</span>
                    <strong>{formatDateIST(receipt.date)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">TEACHER:</span>
                    <strong>{receipt.teacherName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">COURSE:</span>
                    <strong>{receipt.courseTitle}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">METHOD:</span>
                    <strong>{receipt.methodType} ({receipt.maskedMethod})</strong>
                  </div>
                  <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#E5E5E5]">
                    <span>PAID AMOUNT:</span>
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
