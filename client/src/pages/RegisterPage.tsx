import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Sparkles, User as UserIcon, Mail, Phone, Lock, Image, ArrowRight, AlertCircle, Check, Palette } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState<'learner' | 'teacher'>('learner');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (searchParams.get('role') === 'teacher') {
      setRole('teacher');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register({
        name,
        email,
        phone,
        password,
        role,
        avatar: avatar || undefined,
      });

      if (role === 'teacher') {
        navigate('/dashboard/teacher');
      } else {
        navigate('/dashboard/learner');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gallery relative overflow-hidden">
      {/* Decorative graffiti accent stamps */}
      <div className="absolute top-10 right-10 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-12 block">
          ATELIER
        </span>
      </div>

      <div className="max-w-md w-full space-y-6 bg-gallery-canvas p-8 sm:p-10 rounded-2xl border-2 border-charcoal shadow-brutal-lg relative z-10">
        {/* Tape strip top decoration */}
        <div className="absolute -top-3 left-10 bg-acid px-3 py-0.5 border border-charcoal font-mono text-[10px] font-bold tracking-widest text-charcoal uppercase shadow-brutal-sm rotate-[-1deg]">
          STUDIO REGISTRATION • PASS ISSUANCE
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
          <h2 className="text-2xl font-display font-extrabold text-charcoal tracking-tight">Create Artist Dossier</h2>
          <p className="font-mono text-xs text-charcoal/70">
            Join SkillSync as an apprentice learner or resident studio master.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-gallery-mat border-2 border-charcoal">
          <button
            type="button"
            onClick={() => setRole('learner')}
            className={`py-2 rounded-lg font-mono font-bold text-xs transition flex items-center justify-center gap-1.5 ${
              role === 'learner'
                ? 'bg-charcoal text-acid shadow-brutal-sm'
                : 'text-charcoal hover:bg-white/60'
            }`}
          >
            {role === 'learner' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            Apprentice (Learn)
          </button>
          <button
            type="button"
            onClick={() => setRole('teacher')}
            className={`py-2 rounded-lg font-mono font-bold text-xs transition flex items-center justify-center gap-1.5 ${
              role === 'teacher'
                ? 'bg-charcoal text-acid shadow-brutal-sm'
                : 'text-charcoal hover:bg-white/60'
            }`}
          >
            {role === 'teacher' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            Master (Teach)
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold flex items-center gap-2 shadow-brutal-sm">
            <AlertCircle className="w-4 h-4 text-tangerine shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Full Name *
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Maya Lin"
                className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-2.5 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maya@atelier.com"
                className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-2.5 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-2.5 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Passcode *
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
                className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-2.5 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Atelier Avatar URL (optional)
            </label>
            <div className="relative">
              <Image className="w-4 h-4 text-forest absolute left-3.5 top-3.5" />
              <input
                type="url"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full font-mono text-xs sm:text-sm pl-10 pr-3 py-2.5 rounded-xl border-2 border-charcoal bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'CREATING DOSSIER...' : `JOIN AS ${role === 'teacher' ? 'RESIDENT MASTER' : 'APPRENTICE'}`}
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </form>

        <p className="text-center font-mono text-xs text-charcoal/70 pt-2">
          Already hold a studio pass?{' '}
          <Link to="/login" className="font-bold text-forest underline hover:text-charcoal">
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  );
};
