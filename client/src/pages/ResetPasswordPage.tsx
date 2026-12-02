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
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 bg-[#FFFFFF] cyber-grid-bg relative overflow-hidden">
      <div className="max-w-md w-full bg-[#FFFFFF] p-8 sm:p-10 rounded-none border border-[#111111] space-y-6 relative z-10">
        <div className="space-y-2">
          <div className="inline-block bg-[#D7FF38] border border-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#111111]">
            /PASSWORD RESET
          </div>
          <h2 className="text-3xl font-anton uppercase text-[#111111] tracking-tight">SET NEW PASSWORD</h2>
          <p className="font-mono text-xs text-[#888888]">
            Please choose a secure password with at least 6 characters.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-none bg-[#111111] border border-[#111111] text-[#D7FF38] font-mono text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="text-center space-y-3 py-6">
            <div className="w-14 h-14 rounded-none bg-[#D7FF38] text-[#111111] border border-[#111111] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-[#111111]" />
            </div>
            <h3 className="font-anton uppercase text-[#111111] text-xl">PASSWORD UPDATED</h3>
            <p className="font-mono text-xs text-[#888888]">Redirecting to dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] font-bold text-[#888888] uppercase tracking-widest mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8655FF] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-3 rounded-none border border-[#111111] bg-[#F7F7F7] outline-none focus:bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold text-[#888888] uppercase tracking-widest mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8655FF] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-3 rounded-none border border-[#111111] bg-[#F7F7F7] outline-none focus:bg-[#FFFFFF]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-none font-mono font-bold text-xs uppercase text-[#FFFFFF] bg-[#111111] border border-[#111111] hover:bg-[#8655FF] transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'SAVING...' : 'SAVE NEW PASSWORD'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
