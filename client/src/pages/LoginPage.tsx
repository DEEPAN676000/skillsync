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
      badgeClass: 'bg-[#111111] text-[#D7FF38]',
    },
    {
      label: 'Teacher Only',
      name: 'Elena Rostova',
      email: 'elena.violin@skillsync.com',
      pass: 'Teacher123',
      badgeClass: 'bg-[#8655FF] text-[#FFFFFF]',
    },
    {
      label: 'Both Roles',
      name: 'Priya Sharma',
      email: 'priya.dual@skillsync.com',
      pass: 'DualRole123',
      badgeClass: 'bg-[#D7FF38] text-[#111111]',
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
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-[#FFFFFF] cyber-grid-bg">
      <div className="max-w-md w-full space-y-6">
        <div className="bg-[#FFFFFF] p-7 sm:p-10 rounded-none border border-[#111111] relative">
          <div className="inline-block bg-[#D7FF38] px-3 py-1 border border-[#111111] font-mono text-[11px] font-bold tracking-widest text-[#111111] uppercase mb-5">
            /01 AUTHENTICATION // LOG IN
          </div>

          <div className="space-y-2.5 mb-7">
            <h1 className="font-anton text-4xl sm:text-5xl text-[#111111] uppercase tracking-tight leading-none">
              WELCOME BACK
            </h1>
            <p className="font-sans text-sm text-[#555555]">
              Sign in with your SkillSync account to open your dashboard.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-none bg-[#111111] border border-[#111111] text-[#D7FF38] font-mono text-xs font-bold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block font-mono text-xs font-bold text-[#111111] uppercase tracking-wider mb-2"
              >
                Email Address <span className="text-[#8655FF]">*</span>
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#8655FF] absolute left-3.5 top-3.5" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 min-h-[46px] bg-[#F7F7F7] border border-[#E5E5E5] focus:border-[#111111] font-mono text-xs sm:text-sm text-[#111111] focus:bg-[#FFFFFF] rounded-none outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="login-password"
                  className="block font-mono text-xs font-bold text-[#111111] uppercase tracking-wider"
                >
                  Password <span className="text-[#8655FF]">*</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="font-mono text-xs text-[#8655FF] hover:text-[#111111] font-bold uppercase hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#8655FF] absolute left-3.5 top-3.5" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-11 py-2.5 min-h-[46px] bg-[#F7F7F7] border border-[#E5E5E5] focus:border-[#111111] font-mono text-xs sm:text-sm text-[#111111] focus:bg-[#FFFFFF] rounded-none outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-2 p-2 text-[#666666] hover:text-[#111111] rounded-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-[#8655FF]"
              />
              <span className="font-mono text-xs uppercase text-[#555555]">Remember me on this browser</span>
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

          <div className="pt-5 mt-5 border-t border-[#E5E5E5] text-center text-sm font-sans text-[#555555]">
            New to SkillSync?{' '}
            <Link to="/?view=entry" className="font-bold text-[#8655FF] hover:text-[#111111] underline font-mono text-xs uppercase">
              Create an account →
            </Link>
          </div>
        </div>

        {/* Small Demo Accounts Panel */}
        <div className="bg-[#F7F7F7] border border-[#111111] rounded-none p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase text-[#111111] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#8655FF]" />
              DEMO ACCOUNTS
            </span>
            <span className="font-mono text-[11px] text-[#666666] uppercase">ONE-CLICK LOGIN</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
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
                className="flex items-center justify-between gap-3 p-3 min-h-[48px] bg-[#FFFFFF] hover:border-[#8655FF] border border-[#111111] rounded-none text-left transition"
              >
                <div className="min-w-0">
                  <p className="font-sans text-sm font-bold text-[#111111] truncate">{acc.name}</p>
                  <p className="font-mono text-xs text-[#666666] truncate">{acc.email}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-none font-mono text-[11px] font-bold uppercase border border-[#111111] shrink-0 ${acc.badgeClass}`}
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
