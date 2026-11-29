import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api.js';
import { Sparkles, Lock, ArrowRight, CheckCircle2, AlertCircle, Palette } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passcodes do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await API.post(`/auth/reset-password/${token}`, { password });
      if (res.data.success) {
        setSuccess(true);
        if (res.data.token) {
          localStorage.setItem('token', res.data.token);
        }
        setTimeout(() => {
          navigate('/dashboard/learner');
        }, 2000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid or expired reset token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 bg-gallery relative overflow-hidden">
      <div className="max-w-md w-full bg-gallery-canvas p-8 sm:p-10 rounded-2xl border-2 border-charcoal shadow-brutal-lg space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-forest border-2 border-charcoal flex items-center justify-center text-acid mx-auto shadow-brutal-sm">
            <Palette className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-display font-extrabold text-charcoal tracking-tight">Set New Passcode</h2>
          <p className="font-mono text-xs text-charcoal/70">
            Please choose a secure passcode with at least 6 characters.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold flex items-center gap-2 shadow-brutal-sm">
            <AlertCircle className="w-4 h-4 text-tangerine shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="text-center space-y-3 py-6">
            <div className="w-14 h-14 rounded-xl bg-acid text-charcoal border-2 border-charcoal mx-auto flex items-center justify-center shadow-brutal-sm">
              <CheckCircle2 className="w-8 h-8 text-charcoal" />
            </div>
            <h3 className="font-display font-bold text-charcoal text-lg">Passcode Updated Successfully!</h3>
            <p className="font-mono text-xs text-charcoal/70">Authenticated. Transporting to apprentice studio...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
                New Passcode
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-3 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
                Confirm Passcode
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat passcode"
                  className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-3 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'SECURING PASSCODE...' : 'SAVE NEW PASSCODE'}
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
