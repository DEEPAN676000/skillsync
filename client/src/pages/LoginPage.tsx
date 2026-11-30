import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Sparkles, Mail, Lock, ArrowRight, AlertCircle, Paintbrush } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(email, password);
      const from = (location.state as any)?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (storedUser.role === 'teacher') {
          navigate('/dashboard/teacher');
        } else if (storedUser.role === 'admin') {
          navigate('/dashboard/admin');
        } else {
          navigate('/dashboard/learner');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-cream relative overflow-hidden">
      <div className="max-w-md w-full space-y-6 bg-softwhite p-8 sm:p-10 rounded-2xl border-2 border-ink shadow-[6px_6px_0px_#292523] relative z-10">
        {/* Washi tape strip decoration */}
        <div className="absolute -top-3.5 left-10 bg-mustard px-3 py-0.5 border border-ink font-mono text-[10px] font-bold tracking-widest text-ink uppercase shadow-brutal-sm rotate-[-1deg]">
          ENTER ATELIER
        </div>

        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-1 group">
            <div className="w-10 h-10 rounded-xl bg-burgundy border-2 border-ink flex items-center justify-center text-mustard shadow-brutal-sm group-hover:rotate-6 transition-transform">
              <Paintbrush className="w-5 h-5" />
            </div>
            <span className="font-bungee text-2xl tracking-tight text-ink">
              SKILLSYNC
            </span>
          </Link>
          <div className="pt-1">
            <h1 className="font-bungee text-2xl sm:text-3xl text-ink tracking-tight">
              SIGN IN
            </h1>
          </div>
          <p className="font-sans text-xs text-ink/70">
            Enter your credentials to access your classes and studio dashboard.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-terracotta/20 border-2 border-ink text-ink font-mono text-xs font-bold flex items-center gap-2 shadow-brutal-sm">
            <AlertCircle className="w-4 h-4 text-burgundy shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink/40">
                <Mail className="h-4 w-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block font-mono text-xs font-bold text-ink uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="font-mono text-[11px] text-burgundy hover:text-terracotta font-bold hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink/40">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 bg-cream border-2 border-ink font-sans text-xs text-ink focus:bg-softwhite outline-none rounded-lg"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-burgundy hover:bg-burgundy-light text-softwhite font-mono text-xs font-bold uppercase tracking-wider border-2 border-ink shadow-brutal hover:shadow-brutal-lg transition flex items-center justify-center gap-2 rounded-xl disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin text-mustard" />
                Signing In...
              </span>
            ) : (
              <>
                <span>Enter Studio</span>
                <ArrowRight className="w-4 h-4 text-mustard" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center text-xs font-sans text-ink/70">
          New to SkillSync?{' '}
          <Link to="/join" className="font-bold text-burgundy underline hover:text-terracotta font-mono">
            Choose Your Path →
          </Link>
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
