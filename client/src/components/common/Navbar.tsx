import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Palette,
  Users,
  Sparkles,
  Radio,
  LayoutDashboard,
  ChevronDown,
  LogOut,
  Menu,
  X,
  Compass,
  GraduationCap,
  ArrowLeftRight,
  RotateCcw,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useNotifications } from '../../context/NotificationContext.js';
import { useToast } from '../../context/ToastContext.js';
import { NotificationBell } from './NotificationBell.js';
import { DemoBanner } from './DemoBanner.js';

export const Navbar: React.FC = () => {
  const { user, activeRole, switchRole, logout, resetDemoData } = useAuth();
  const { otherRoleUnreadCount } = useNotifications();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;
  const isTeacherMode = Boolean(user && activeRole === 'teacher');

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    showToast('Logged out successfully', 'info');
    navigate('/');
  };

  const handleResetDemo = () => {
    if (window.confirm('Reset all demo data to initial sample state?')) {
      resetDemoData();
      setUserDropdownOpen(false);
      setMobileMenuOpen(false);
      showToast('Demo data reset', 'info');
      navigate('/');
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    return activeRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner';
  };

  const handleSwitchOrBecomeOtherRole = () => {
    if (!user) return;
    const targetRole = activeRole === 'learner' ? 'teacher' : 'learner';
    const hasTargetProfile =
      targetRole === 'teacher' ? Boolean(user.teacherProfile) : Boolean(user.learnerProfile);

    if (hasTargetProfile) {
      switchRole(targetRole);
      showToast(
        targetRole === 'teacher' ? 'Switched to Teacher mode' : 'Switched to Learner mode',
        'success'
      );
      navigate(targetRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner');
    } else {
      navigate(targetRole === 'teacher' ? '/register/teacher' : '/register/learner');
    }
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const becomeLabel = isTeacherMode ? 'Become a Learner' : 'Become a Teacher';
  const myDashboardLabel = isTeacherMode ? 'My Teacher Dashboard' : 'My Learner Dashboard';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F0E5]/95 backdrop-blur-md border-b-2 border-ink transition-all">
      <DemoBanner />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Brand Logo: returns to entry page explicitly */}
          <Link to="/?view=entry" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 bg-burgundy border-2 border-ink shadow-brutal-sm flex items-center justify-center text-softwhite group-hover:rotate-3 transition-transform">
              <span className="font-bungee text-lg text-mustard">S</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bungee text-xl tracking-tight text-ink group-hover:text-burgundy transition-colors">
                  SKILLSYNC
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-mustard border border-ink text-ink font-bold tracking-wider -rotate-1 shadow-brutal-sm hidden sm:inline-block">
                  STUDIO
                </span>
              </div>
              <span className="text-[10px] font-mono tracking-wider uppercase text-ink-muted hidden sm:block">
                Learn & Teach Skills
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links — Strict Role Separation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-2 font-mono text-xs uppercase tracking-wider font-bold"
          >
            {/* Find Teachers: Learner / Guest ONLY (hidden in Teacher Mode) */}
            {!isTeacherMode && (
              <Link
                to="/teachers"
                className={`px-3.5 py-2 border transition flex items-center gap-1.5 min-h-[40px] ${
                  isActive('/teachers')
                    ? 'bg-[#2F5D46] text-softwhite border-ink shadow-brutal-sm'
                    : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Find Teachers
              </Link>
            )}

            {/* Reels: Both roles */}
            <Link
              to="/showcase"
              className={`px-3.5 py-2 border transition flex items-center gap-1.5 min-h-[40px] ${
                isActive('/showcase') || isActive('/reels')
                  ? 'bg-mustard text-ink border-ink shadow-brutal-sm'
                  : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-burgundy" />
              Reels
            </Link>

            {/* Live: Both roles */}
            <Link
              to="/live"
              className={`px-3.5 py-2 border transition flex items-center gap-1.5 min-h-[40px] ${
                isActive('/live')
                  ? isTeacherMode
                    ? 'bg-terracotta text-softwhite border-ink shadow-brutal-sm'
                    : 'bg-burgundy text-softwhite border-ink shadow-brutal-sm'
                  : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-terracotta" />
              Live
            </Link>

            {/* Courses: Learner / Guest only */}
            {!isTeacherMode && (
              <Link
                to="/explore"
                className={`px-3.5 py-2 border transition flex items-center gap-1.5 min-h-[40px] ${
                  isActive('/explore')
                    ? 'bg-[#2F5D46] text-softwhite border-ink shadow-brutal-sm'
                    : 'border-transparent text-ink hover:bg-[#EFE4D2] hover:border-ink/40'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                Courses
              </Link>
            )}
          </nav>

          {/* Action CTAs: Notifications, Dashboard, Profile Menu */}
          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2.5">
                <NotificationBell />

                <Link
                  to={getDashboardLink()}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl font-mono text-xs font-bold uppercase tracking-wider border-2 border-ink shadow-brutal-sm transition ${
                    isTeacherMode
                      ? 'bg-terracotta text-softwhite hover:bg-terracotta-hover'
                      : 'bg-[#2F5D46] text-softwhite hover:bg-[#244A37]'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{isTeacherMode ? 'Teacher Dashboard' : 'Learner Dashboard'}</span>
                </Link>

                {/* Profile Icon & Account Menu (with Become a Learner / Become a Teacher) */}
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Open profile menu"
                    aria-expanded={userDropdownOpen}
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="relative flex items-center gap-1.5 p-1 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl shadow-brutal-sm hover:bg-cream-dark transition"
                  >
                    <img
                      src={user.avatar}
                      alt={user.fullName}
                      className="w-8 h-8 rounded-lg object-cover border border-ink"
                    />
                    <ChevronDown className="w-3.5 h-3.5 text-ink mr-1" />
                    {otherRoleUnreadCount > 0 && (
                      <span
                        title="Unread notifications in your other role"
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-mustard border border-ink"
                      />
                    )}
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-64 bg-softwhite border-2 border-ink rounded-2xl shadow-brutal-lg z-50 py-3 divide-y-2 divide-ink/10"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 pb-2.5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-ink-muted">
                            Signed in as
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase border border-ink ${
                              isTeacherMode
                                ? 'bg-terracotta text-softwhite'
                                : 'bg-[#2F5D46] text-softwhite'
                            }`}
                          >
                            {activeRole}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-ink truncate">{user.fullName}</p>
                        <p className="text-xs font-mono text-ink-muted truncate">{user.email}</p>
                      </div>

                      <div className="py-2 space-y-1">
                        <Link
                          to={getDashboardLink()}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 font-mono text-xs font-bold text-ink hover:bg-cream transition"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          {myDashboardLabel}
                        </Link>

                        <button
                          type="button"
                          onClick={handleSwitchOrBecomeOtherRole}
                          className="w-full flex items-center justify-between px-4 py-2 font-mono text-xs font-bold text-ink hover:bg-cream transition text-left"
                        >
                          <span className="flex items-center gap-2.5">
                            <ArrowLeftRight className="w-4 h-4 text-burgundy" />
                            {becomeLabel}
                          </span>
                          {otherRoleUnreadCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-mustard border border-ink text-[10px]">
                              {otherRoleUnreadCount}
                            </span>
                          )}
                        </button>

                        <Link
                          to="/notifications"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 font-mono text-xs font-bold text-ink hover:bg-cream transition"
                        >
                          <Bell className="w-4 h-4" />
                          Notifications
                        </Link>
                      </div>

                      <div className="pt-2 px-3 space-y-2">
                        <button
                          type="button"
                          onClick={handleResetDemo}
                          className="w-full flex items-center justify-center gap-2 py-2 font-mono text-xs font-bold text-ink bg-cream hover:bg-mustard transition border border-ink rounded-lg"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset Demo Data
                        </button>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center justify-center gap-2 py-2 font-mono text-xs font-bold text-softwhite bg-ink hover:bg-burgundy transition border border-ink rounded-lg"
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
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 min-h-[44px] inline-flex items-center font-mono text-xs font-bold uppercase tracking-wider text-ink hover:bg-[#EFE4D2] border-2 border-ink/40 rounded-xl transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register/teacher"
                  className="px-3.5 py-2 min-h-[44px] rounded-xl font-mono text-xs font-bold uppercase tracking-wider text-softwhite bg-terracotta border-2 border-ink shadow-brutal-sm hover:translate-y-[-1px] transition flex items-center gap-1.5"
                >
                  <GraduationCap className="w-4 h-4" />
                  Teach
                </Link>
                <Link
                  to="/register/learner"
                  className="px-3.5 py-2 min-h-[44px] rounded-xl font-mono text-xs font-bold uppercase tracking-wider text-softwhite bg-[#2F5D46] border-2 border-ink shadow-brutal-sm hover:translate-y-[-1px] transition flex items-center gap-1.5"
                >
                  <Compass className="w-4 h-4" />
                  Learn
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            {user && <NotificationBell />}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center border-2 border-ink rounded-xl bg-softwhite text-ink shadow-brutal-sm hover:bg-mustard transition"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu — Strict Role Separation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t-2 border-ink bg-[#F7F0E5] px-4 pt-3 pb-6 space-y-2.5 shadow-brutal-xl">
          {!isTeacherMode && (
            <Link
              to="/teachers"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-ink border-2 border-ink rounded-xl bg-softwhite"
            >
              <Users className="w-4 h-4 text-[#2F5D46]" />
              Find Teachers
            </Link>
          )}
          <Link
            to="/showcase"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-ink border-2 border-ink rounded-xl bg-softwhite"
          >
            <Sparkles className="w-4 h-4 text-burgundy" />
            Reels
          </Link>
          <Link
            to="/live"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-ink border-2 border-ink rounded-xl bg-softwhite"
          >
            <Radio className="w-4 h-4 text-terracotta" />
            Live
          </Link>
          {!isTeacherMode && (
            <Link
              to="/explore"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-ink border-2 border-ink rounded-xl bg-softwhite"
            >
              <Palette className="w-4 h-4 text-[#2F5D46]" />
              Courses
            </Link>
          )}

          <div className="pt-3 border-t border-ink/20 flex flex-col gap-2">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-ink bg-softwhite border-2 border-ink rounded-xl"
                >
                  Log In
                </Link>
                <Link
                  to="/register/teacher"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-softwhite bg-terracotta border-2 border-ink rounded-xl shadow-brutal-sm"
                >
                  Start Teaching
                </Link>
                <Link
                  to="/register/learner"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-softwhite bg-[#2F5D46] border-2 border-ink rounded-xl shadow-brutal-sm"
                >
                  Start Learning
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`w-full text-center py-3 min-h-[44px] font-mono text-xs uppercase font-bold border-2 border-ink rounded-xl ${
                    isTeacherMode ? 'bg-terracotta text-softwhite' : 'bg-[#2F5D46] text-softwhite'
                  }`}
                >
                  {myDashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={handleSwitchOrBecomeOtherRole}
                  className="w-full text-center py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-ink bg-softwhite border-2 border-ink rounded-xl"
                >
                  {becomeLabel}
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="w-full text-center py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-ink bg-mustard border-2 border-ink rounded-xl"
                >
                  Reset Demo Data
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center py-3 min-h-[44px] font-mono text-xs uppercase font-bold text-softwhite bg-ink border-2 border-ink rounded-xl"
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
