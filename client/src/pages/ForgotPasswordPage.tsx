import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api.js';
import { Sparkles, Mail, ArrowRight, CheckCircle2, AlertCircle, Palette } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetTokenDev, setResetTokenDev] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await API.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setSent(true);
        if (res.data.resetToken) {
          setResetTokenDev(res.data.resetToken);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process request');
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
          <h2 className="text-2xl font-display font-extrabold text-charcoal tracking-tight">Recover Studio Passcode</h2>
          <p className="font-mono text-xs text-charcoal/70">
            Enter your registered atelier email address and we'll dispatch a secure recovery token.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold flex items-center gap-2 shadow-brutal-sm">
            <AlertCircle className="w-4 h-4 text-tangerine shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {sent ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-12 h-12 rounded-xl bg-acid text-charcoal border-2 border-charcoal mx-auto flex items-center justify-center shadow-brutal-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-charcoal text-lg">Check Your Atelier Inbox</h3>
            <p className="font-mono text-xs text-charcoal/70">
              We have dispatched a passcode reset token to <strong className="text-charcoal">{email}</strong>.
            </p>

            {resetTokenDev && (
              <div className="p-3.5 rounded-xl bg-gallery-mat border-2 border-charcoal text-xs font-mono text-left space-y-1 shadow-brutal-sm">
                <span className="font-bold block text-forest">Development Secret Token:</span>
                <Link
                  to={`/reset-password/${resetTokenDev}`}
                  className="underline break-all text-charcoal font-bold block"
                >
                  Proceed to Passcode Reset screen →
                </Link>
              </div>
            )}

            <Link
              to="/login"
              className="inline-block mt-4 font-mono text-xs font-bold text-forest hover:text-charcoal underline"
            >
              Return to Studio Gate
            </Link>
          </div>
        ) : (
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
                  placeholder="name@atelier.com"
                  className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-3 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'DISPATCHING TOKEN...' : 'SEND RECOVERY LINK'}
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
