import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Sparkles, Mail, Lock, ArrowRight, AlertCircle, Palette } from 'lucide-react';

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
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gallery relative overflow-hidden">
      {/* Decorative graffiti accent stamps */}
      <div className="absolute top-10 right-10 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-12 block">
          ACCESS
        </span>
      </div>

      <div className="max-w-md w-full space-y-6 bg-gallery-canvas p-8 sm:p-10 rounded-2xl border-2 border-charcoal shadow-brutal-lg relative z-10">
        {/* Tape strip top decoration */}
        <div className="absolute -top-3 left-10 bg-acid px-3 py-0.5 border border-charcoal font-mono text-[10px] font-bold tracking-widest text-charcoal uppercase shadow-brutal-sm rotate-[-1deg]">
          ATELIER ACCESS PASS • SIGN IN
        </div>

        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-1 group">
            <div className="w-10 h-10 rounded-xl bg-forest border-2 border-charcoal flex items-center justify-center text-acid shadow-brutal-sm group-hover:rotate-6 transition">
              <Palette className="w-5 h-5" />
            </div>
            <span className="font-display font-extrabold text-2xl tracking-tight text-charcoal">
              SKILL<span className="text-forest underline decoration-acid decoration-4">SYNC</span>
            </span>
          </Link>
          <h2 className="text-2xl font-display font-extrabold text-charcoal tracking-tight">Studio Gate Check</h2>
          <p className="font-mono text-xs text-charcoal/70">
            Sign in to unlock your atelier dashboard, active exhibitions, and critiques.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold flex items-center gap-2 shadow-brutal-sm">
            <AlertCircle className="w-4 h-4 text-tangerine shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Demo Credentials Helper Pill */}
        <div className="p-4 rounded-xl bg-gallery-mat border-2 border-charcoal text-xs space-y-2 shadow-brutal-sm">
          <p className="font-mono text-[11px] font-bold flex items-center gap-1.5 text-charcoal uppercase">
            <Sparkles className="w-3.5 h-3.5 text-forest" /> Quick Demo Studio Passes:
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('david@example.com');
                setPassword('password123');
              }}
              className="px-2.5 py-1 rounded-lg bg-white text-charcoal font-mono text-xs font-bold border border-charcoal hover:bg-acid transition shadow-brutal-sm"
            >
              Apprentice (David)
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('elena.violin@skillsync.com');
                setPassword('password123');
              }}
              className="px-2.5 py-1 rounded-lg bg-white text-charcoal font-mono text-xs font-bold border border-charcoal hover:bg-acid transition shadow-brutal-sm"
            >
              Master (Elena)
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@skillsync.com');
                setPassword('admin123');
              }}
              className="px-2.5 py-1 rounded-lg bg-white text-charcoal font-mono text-xs font-bold border border-charcoal hover:bg-acid transition shadow-brutal-sm"
            >
              Curator Admin
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="artist@atelier.com"
                className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-3 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider">
                Passcode
              </label>
              <Link
                to="/forgot-password"
                className="font-mono text-xs font-bold text-forest hover:text-charcoal underline"
              >
                Forgot passcode?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-3 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING PASS...' : 'ENTER STUDIO'}
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </form>

        <p className="text-center font-mono text-xs text-charcoal/70 pt-2">
          New to the atelier community?{' '}
          <Link to="/register" className="font-bold text-forest underline hover:text-charcoal">
            Claim Studio Pass Free
          </Link>
        </p>
      </div>
    </div>
  );
};
