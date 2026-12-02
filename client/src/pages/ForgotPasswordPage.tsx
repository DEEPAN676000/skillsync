import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { isValidEmail } from '../utils/formatters.js';
import { Button } from '../components/common/Button.js';
import { Card } from '../components/common/Card.js';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="min-h-[75vh] bg-[#FFFFFF] cyber-grid-bg flex items-center justify-center py-12 px-4">
      <Card padding="lg" className="max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-anton text-3xl sm:text-4xl uppercase text-[#111111]">FORGOT PASSWORD</h1>
          <p className="font-sans text-xs text-[#888888]">
            Demo screen — enter your email to simulate a reset link.
          </p>
        </div>

        {submitted ? (
          <div className="p-5 rounded-none bg-[#D7FF38] border border-[#111111] text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[#111111] mx-auto" />
            <p className="font-sans text-sm font-bold text-ink">Reset link sent</p>
            <p className="font-sans text-xs text-ink/80">
              If an account exists for <strong>{email}</strong>, password reset instructions have been prepared (Demo mode).
            </p>
            <Link to="/login" className="inline-block pt-2">
              <Button variant="primary" size="sm">
                Back to Log In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p role="alert" className="font-sans text-xs font-semibold text-red-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                {error}
              </p>
            )}
            <div>
              <label
                htmlFor="reset-email"
                className="block font-mono text-xs font-bold uppercase text-ink mb-1.5"
              >
                Email Address <span className="text-red-700">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink/50 absolute left-3 top-3.5" />
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs text-[#111111] outline-none"
                />
              </div>
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Send Reset Link
            </Button>
          </form>
        )}

        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-burgundy hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Log In
          </Link>
        </div>
      </Card>
    </div>
  );
};
