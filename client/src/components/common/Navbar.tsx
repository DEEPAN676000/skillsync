import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Palette,
  Users,
  Sparkles,
  Radio,
  LogIn,
  LayoutDashboard,
  User as UserIcon,
  ChevronDown,
  LogOut,
  Menu,
  X,
  Compass,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { NotificationBell } from './NotificationBell.js';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserDropdownOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/dashboard/admin';
    if (user.role === 'teacher') return '/dashboard/teacher';
    return '/dashboard/learner';
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F0E5]/95 backdrop-blur-md border-b-2 border-ink transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo: Clean Studio Mark */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-burgundy border-2 border-ink shadow-brutal-sm flex items-center justify-center text-softwhite group-hover:rotate-3 transition-transform">
              <span className="font-bungee text-lg text-mustard">S</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bungee text-xl tracking-tight text-ink group-hover:text-burgundy transition-colors">
                  SKILLSYNC
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-mustard border border-ink text-ink font-bold tracking-wider -rotate-1 shadow-brutal-sm">
                  ATELIER
                </span>
              </div>
              <span className="text-[10px] font-mono tracking-wider uppercase text-ink-muted">
                Creative Learning Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 font-mono text-xs uppercase tracking-wider font-bold">
            <Link
              to="/explore"
              className={`px-3 py-2 border transition flex items-center gap-1.5 ${
                isActive('/explore')
                  ? 'bg-sage text-ink border-ink shadow-brutal-sm -rotate-1'
                  : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-ink" />
              Gallery
            </Link>
            <Link
              to="/teachers"
              className={`px-3 py-2 border transition flex items-center gap-1.5 ${
                isActive('/teachers')
                  ? 'bg-terracotta text-softwhite border-ink shadow-brutal-sm rotate-1'
                  : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-ink" />
              Resident Artists
            </Link>
            <Link
              to="/showcase"
              className={`px-3 py-2 border transition flex items-center gap-1.5 ${
                isActive('/showcase')
                  ? 'bg-mustard text-ink border-ink shadow-brutal-sm -rotate-1'
                  : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-burgundy" />
              Graffiti Wall
            </Link>
            <Link
              to="/live"
              className={`px-3 py-2 border transition flex items-center gap-1.5 ${
                isActive('/live')
                  ? 'bg-burgundy text-softwhite border-ink shadow-brutal-sm rotate-1'
                  : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-terracotta opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-terracotta"></span>
              </span>
              Live Ateliers
            </Link>
          </nav>

          {/* Action CTAs & Auth Controls */}
          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-3">
                <NotificationBell />

                <Link
                  to={getDashboardLink()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink bg-sage border-2 border-ink shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-ink" />
                  Dashboard
                </Link>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1 bg-softwhite border-2 border-ink shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition"
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 object-cover border border-ink"
                    />
                    <ChevronDown className="w-3.5 h-3.5 text-ink" />
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-64 bg-softwhite border-2 border-ink shadow-brutal-lg z-50 py-3 divide-y-2 divide-ink/10"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 pb-2.5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-ink-muted">
                            Account
                          </span>
                          <span className="px-1.5 py-0.2 font-mono text-[9px] font-bold uppercase bg-mustard border border-ink text-ink">
                            {user.role}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-ink truncate">{user.name}</p>
                        <p className="text-xs font-mono text-ink-muted truncate">{user.email}</p>
                      </div>

                      <div className="py-2 space-y-1">
                        <Link
                          to={getDashboardLink()}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-1.5 font-mono text-xs font-bold text-ink hover:bg-sage transition"
                        >
                          <LayoutDashboard className="w-4 h-4 text-ink" />
                          Enter Atelier
                        </Link>
                        {user.role === 'teacher' && (
                          <Link
                            to={`/teachers/${user.id}`}
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-1.5 font-mono text-xs font-bold text-ink hover:bg-terracotta hover:text-softwhite transition"
                          >
                            <UserIcon className="w-4 h-4" />
                            Artist Profile
                          </Link>
                        )}
                      </div>

                      <div className="pt-2 px-3">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center justify-center gap-2 py-1.5 font-mono text-xs font-bold text-softwhite bg-ink hover:bg-burgundy transition border border-ink"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:bg-[#EFE4D2] border border-ink/40 transition"
                >
                  Enter Atelier
                </Link>
                <Link
                  to="/register/teacher"
                  className="px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-softwhite bg-terracotta border-2 border-ink shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-brutal transition flex items-center gap-1.5"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  Start Teaching
                </Link>
                <Link
                  to="/join"
                  className="px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink bg-sage border-2 border-ink shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-brutal transition flex items-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Join Atelier
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            {user && <NotificationBell />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 border-2 border-ink bg-softwhite text-ink shadow-brutal-sm hover:bg-mustard transition"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t-2 border-ink bg-[#F7F0E5] px-4 pt-3 pb-6 space-y-2.5 shadow-brutal-xl">
          <Link
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 font-mono text-xs uppercase font-bold text-ink hover:bg-sage border border-ink bg-softwhite"
          >
            <Palette className="w-4 h-4 text-burgundy" />
            Gallery
          </Link>
          <Link
            to="/teachers"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 font-mono text-xs uppercase font-bold text-ink hover:bg-terracotta hover:text-softwhite border border-ink bg-softwhite"
          >
            <Users className="w-4 h-4 text-terracotta" />
            Resident Artists
          </Link>
          <Link
            to="/showcase"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 font-mono text-xs uppercase font-bold text-ink hover:bg-mustard border border-ink bg-softwhite"
          >
            <Sparkles className="w-4 h-4 text-burgundy" />
            Graffiti Wall
          </Link>
          <Link
            to="/live"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 font-mono text-xs uppercase font-bold text-ink hover:bg-burgundy hover:text-softwhite border border-ink bg-softwhite"
          >
            <Radio className="w-4 h-4 text-terracotta" />
            Live Ateliers
          </Link>

          <div className="pt-3 border-t border-ink/20 flex flex-col gap-2">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-mono text-xs uppercase font-bold text-ink bg-[#EFE4D2] border border-ink"
                >
                  Enter Atelier
                </Link>
                <Link
                  to="/register/teacher"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-mono text-xs uppercase font-bold text-softwhite bg-terracotta border-2 border-ink shadow-brutal-sm"
                >
                  Start Teaching
                </Link>
                <Link
                  to="/join"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-mono text-xs uppercase font-bold text-ink bg-sage border-2 border-ink shadow-brutal-sm"
                >
                  Join Atelier
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-mono text-xs uppercase font-bold text-ink bg-sage border-2 border-ink"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 font-mono text-xs uppercase font-bold text-softwhite bg-ink border border-ink"
                >
                  Log Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
export default Navbar;
