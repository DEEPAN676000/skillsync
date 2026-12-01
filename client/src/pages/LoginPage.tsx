import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { Mail, Lock, ArrowRight, AlertCircle, Paintbrush, Eye, EyeOff, UserCheck } from 'lucide-react';
import { Button } from '../components/common/Button.js';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const demoAccounts = [
    {
      label: 'Learner Only',
      name: 'Aarav Mehta',
      email: 'aarav.learner@skillsync.com',
      pass: 'Learner123',
      badgeClass: 'bg-[#2F5D46] text-softwhite',
    },
    {
      label: 'Teacher Only',
      name: 'Elena Rostova',
      email: 'elena.violin@skillsync.com',
      pass: 'Teacher123',
      badgeClass: 'bg-terracotta text-softwhite',
    },
    {
      label: 'Both Roles',
      name: 'Priya Sharma',
      email: 'priya.dual@skillsync.com',
      pass: 'DualRole123',
      badgeClass: 'bg-burgundy text-softwhite',
    },
  ];

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setLoading(true);
    setError('');
    try {
      const loggedIn = await login(loginEmail, loginPass, rememberMe);
      showToast(`Welcome back, ${loggedIn.fullName.split(' ')[0]}`, 'success');
      const from = (location.state as any)?.from?.pathname;
      if (from && !from.includes('/login')) {
        navigate(from, { replace: true });
      } else {
        navigate(loggedIn.activeRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner', {
          replace: true,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Email or password is incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email or password is incorrect');
      return;
    }
    await performLogin(email, password);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-cream">
      <div className="max-w-md w-full space-y-6">
        <div className="bg-softwhite p-7 sm:p-9 rounded-2xl border-2 border-ink shadow-[6px_6px_0px_#292523] relative">
          <div className="absolute -top-3.5 left-8 bg-mustard px-3 py-0.5 border border-ink font-mono text-[10px] font-bold tracking-widest text-ink uppercase shadow-brutal-sm -rotate-1">
            LOG IN
          </div>

          <div className="text-center space-y-2 mb-6">
            <Link to="/?view=entry" className="inline-flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-burgundy border-2 border-ink flex items-center justify-center text-mustard shadow-brutal-sm group-hover:rotate-6 transition-transform">
                <Paintbrush className="w-5 h-5" />
              </div>
              <span className="font-bungee text-2xl tracking-tight text-ink">SKILLSYNC</span>
            </Link>
            <h1 className="font-bungee text-2xl sm:text-3xl text-ink tracking-tight pt-1">
              WELCOME BACK
            </h1>
            <p className="font-sans text-xs text-ink-muted">
              Sign in with your SkillSync account to open your dashboard.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-xl bg-red-50 border-2 border-red-700 text-red-900 font-mono text-xs font-bold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block font-mono text-xs font-bold text-ink uppercase tracking-wider mb-1.5"
              >
                Email Address <span className="text-red-700">*</span>
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-ink/50 absolute left-3 top-3.5" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 min-h-[44px] bg-cream border-2 border-ink font-sans text-sm text-ink focus:bg-softwhite rounded-xl"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block font-mono text-xs font-bold text-ink uppercase tracking-wider"
                >
                  Password <span className="text-red-700">*</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="font-mono text-xs text-burgundy hover:text-terracotta font-bold hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-ink/50 absolute left-3 top-3.5" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-11 py-2.5 min-h-[44px] bg-cream border-2 border-ink font-sans text-sm text-ink focus:bg-softwhite rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1.5 p-2 text-ink/60 hover:text-ink rounded-lg"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-[#702F40]"
              />
              <span className="font-sans text-xs text-ink">Remember me on this browser</span>
            </label>

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              icon={<ArrowRight className="w-4 h-4" />}
              className="w-full"
            >
              Log In
            </Button>
          </form>

          <div className="pt-4 mt-4 border-t border-ink/10 text-center text-xs font-sans text-ink-muted">
            New to SkillSync?{' '}
            <Link to="/?view=entry" className="font-bold text-burgundy underline hover:text-terracotta font-mono">
              Create an account →
            </Link>
          </div>
        </div>

        {/* Small Demo Accounts Panel (3 accounts: Learner only, Teacher only, Both roles) */}
        <div className="bg-softwhite border-2 border-ink rounded-2xl p-4 shadow-brutal-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase text-ink flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-burgundy" />
              Demo Accounts
            </span>
            <span className="font-mono text-[10px] text-ink-muted uppercase">One-click fill</span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                  setError('');
                  performLogin(acc.email, acc.pass);
                }}
                className="flex items-center justify-between gap-3 p-2.5 min-h-[44px] bg-cream hover:bg-mustard/30 border border-ink rounded-xl text-left transition"
              >
                <div className="min-w-0">
                  <p className="font-sans text-xs font-bold text-ink truncate">{acc.name}</p>
                  <p className="font-mono text-[11px] text-ink-muted truncate">{acc.email}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase border border-ink shrink-0 ${acc.badgeClass}`}
                >
                  {acc.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
