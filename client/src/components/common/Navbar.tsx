import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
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
  const [sysTime, setSysTime] = useState(() => new Date().toTimeString().slice(0, 8));

  useEffect(() => {
    const t = setInterval(() => {
      setSysTime(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const isActive = (path: string) => location.pathname === path;
  const isTeacherMode = Boolean(user && activeRole === 'teacher');

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    showToast('LOGGED OUT', 'info');
    navigate('/');
  };

  const handleResetDemo = () => {
    if (window.confirm('Reset all demo data to initial sample state?')) {
      resetDemoData();
      setUserDropdownOpen(false);
      setMobileMenuOpen(false);
      showToast('DEMO DATA RESET', 'info');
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
        targetRole === 'teacher' ? 'SWITCHED TO TEACHER VIEW' : 'SWITCHED TO LEARNER VIEW',
        'success'
      );
      navigate(targetRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner');
    } else {
      navigate(targetRole === 'teacher' ? '/register/teacher' : '/register/learner');
    }
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const becomeLabel = isTeacherMode ? 'BECOME A LEARNER' : 'BECOME A TEACHER';
  const myDashboardLabel = isTeacherMode ? 'TEACHER DASHBOARD' : 'LEARNER DASHBOARD';

  // Strict role navigation per Section 6:
  // Teacher sees REELS, LIVE, COURSES (NO FIND TEACHERS); Learner/Guest sees FIND TEACHERS, REELS, LIVE, COURSES
  const centerLinks = isTeacherMode
    ? [
      { to: '/showcase', label: 'REELS' },
      { to: '/live', label: 'LIVE' },
      { to: '/explore', label: 'COURSES' },
    ]
    : [
      { to: '/teachers', label: 'FIND TEACHERS' },
      { to: '/showcase', label: 'REELS' },
      { to: '/live', label: 'LIVE' },
      { to: '/explore', label: 'COURSES' },
    ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFFFF] border-b border-[#E5E5E5]">
      <DemoBanner />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-3">
          {/* Left: Geometric Logo + Wordmark */}
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/?view=entry" className="flex items-center gap-2.5 group">
              <svg viewBox="0 0 20 20" className="w-5 h-5" aria-hidden="true">
                <rect x="2" y="2" width="7" height="7" fill="#111111" />
                <rect x="11" y="2" width="7" height="7" fill="#8655FF" />
                <rect x="2" y="11" width="7" height="7" fill="#111111" />
                <rect x="11" y="11" width="7" height="7" fill="#D7FF38" />
              </svg>
              <span className="font-mono text-sm font-bold tracking-wider uppercase text-[#111111] group-hover:text-[#8655FF] transition-colors">
                SKILLSYNC_
              </span>
            </Link>
            <span className="hidden lg:block h-5 w-px bg-[#E5E5E5]" aria-hidden="true" />
          </div>

          {/* Center: Small Monospace Uppercase Links with "/" Dividers */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 font-mono text-[11px] uppercase tracking-widest"
          >
            {centerLinks.map((item, idx) => {
              const active = isActive(item.to) || (item.to === '/showcase' && isActive('/reels'));
              return (
                <React.Fragment key={item.to}>
                  {idx > 0 && <span className="text-[#CCCCCC] px-1 select-none">/</span>}
                  <Link
                    to={item.to}
                    className={`px-2.5 py-1.5 transition ${active
                      ? 'bg-[#111111] text-[#FFFFFF] font-bold'
                      : 'text-[#111111] hover:text-[#8655FF]'
                      }`}
                  >
                    {item.label}
                  </Link>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right: SYS.TIME + Auth / Role Actions */}
          <div className="hidden md:flex items-center gap-3">
            <div className="hidden xl:flex flex-col text-right pr-3 border-r border-[#E5E5E5] font-mono text-[10px] leading-tight">
              <span className="text-[#888888]">SYS.TIME</span>
              <span className="text-[#111111] font-bold">{sysTime}</span>
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <NotificationBell />

                <Link
                  to={getDashboardLink()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] bg-[#111111] hover:bg-[#222222] text-[#FFFFFF] font-mono text-[11px] font-bold uppercase tracking-wider border border-[#111111] transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#8655FF]" />
                  <span>DASHBOARD</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8655FF]" />
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    aria-label="Open profile menu"
                    aria-expanded={userDropdownOpen}
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="relative flex items-center gap-1.5 p-1 min-h-[38px] bg-[#FFFFFF] border border-[#E5E5E5] hover:border-[#111111] transition"
                  >
                    <img
                      src={user.avatar}
                      alt={user.fullName}
                      className="w-7 h-7 object-cover grayscale contrast-125"
                    />
                    <ChevronDown className="w-3.5 h-3.5 text-[#111111] mr-0.5" />
                    {otherRoleUnreadCount > 0 && (
                      <span
                        title="Unread notifications in your other role"
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#D7FF38] border border-[#111111]"
                      />
                    )}
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-1.5 w-64 bg-[#FFFFFF] border border-[#111111] z-50 py-2 divide-y divide-[#E5E5E5]"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2.5">
                        <div className="flex items-center justify-between mb-1 font-mono text-[10px] uppercase">
                          <span className="text-[#888888]">ACTIVE_ROLE</span>
                          <span
                            className={`px-1.5 py-0.5 font-bold ${isTeacherMode
                              ? 'bg-[#8655FF] text-[#FFFFFF]'
                              : 'bg-[#D7FF38] text-[#111111]'
                              }`}
                          >
                            {activeRole}
                          </span>
                        </div>
                        <p className="font-mono text-xs font-bold text-[#111111] truncate uppercase">{user.fullName}</p>
                        <p className="font-mono text-[10px] text-[#888888] truncate">{user.email}</p>
                      </div>

                      <div className="py-1.5">
                        <Link
                          to={getDashboardLink()}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 font-mono text-[11px] font-bold uppercase text-[#111111] hover:bg-[#F7F7F7]"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-[#8655FF]" />
                          {myDashboardLabel}
                        </Link>

                        <button
                          type="button"
                          onClick={handleSwitchOrBecomeOtherRole}
                          className="w-full flex items-center justify-between px-4 py-2 font-mono text-[11px] font-bold uppercase text-[#111111] hover:bg-[#F7F7F7] text-left"
                        >
                          <span className="flex items-center gap-2.5">
                            <ArrowLeftRight className="w-3.5 h-3.5 text-[#8655FF]" />
                            {becomeLabel}
                          </span>
                          {otherRoleUnreadCount > 0 && (
                            <span className="px-1.5 py-0.5 bg-[#D7FF38] border border-[#111111] text-[9px]">
                              {otherRoleUnreadCount}
                            </span>
                          )}
                        </button>

                        <Link
                          to="/notifications"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 font-mono text-[11px] font-bold uppercase text-[#111111] hover:bg-[#F7F7F7]"
                        >
                          <Bell className="w-3.5 h-3.5 text-[#111111]" />
                          NOTIFICATIONS
                        </Link>
                      </div>

                      <div className="pt-2 px-3 space-y-1.5">
                        <button
                          type="button"
                          onClick={handleResetDemo}
                          className="w-full flex items-center justify-center gap-2 py-2 font-mono text-[10px] font-bold uppercase text-[#111111] bg-[#F7F7F7] hover:bg-[#D7FF38] border border-[#E5E5E5] transition"
                        >
                          <RotateCcw className="w-3 h-3" />
                          RESET DEMO DATA
                        </button>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center justify-center gap-2 py-2 font-mono text-[10px] font-bold uppercase text-[#FFFFFF] bg-[#111111] hover:bg-[#8655FF] transition"
                        >
                          <LogOut className="w-3 h-3" />
                          LOG OUT
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider font-bold">
                <Link
                  to="/login"
                  className="px-3 py-2 text-[#111111] hover:text-[#8655FF] transition"
                >
                  LOGIN
                </Link>
                <span className="text-[#E5E5E5]">|</span>
                <Link
                  to="/register/teacher"
                  className="px-3 py-2 text-[#111111] border border-[#E5E5E5] hover:border-[#8655FF] hover:text-[#8655FF] transition"
                >
                  TEACH
                </Link>
                <Link
                  to="/register/learner"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#111111] hover:bg-[#8655FF] text-[#FFFFFF] border border-[#111111] transition group"
                >
                  <span>LEARN</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8655FF] group-hover:text-[#D7FF38]" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            {user && <NotificationBell />}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center border border-[#E5E5E5] bg-[#FFFFFF] text-[#111111]"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 pt-3 pb-6 space-y-1.5">
          {centerLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 font-mono text-xs uppercase font-bold text-[#111111] border border-[#E5E5E5] hover:border-[#111111]"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#8655FF]" />
            </Link>
          ))}

          <div className="pt-3 border-t border-[#E5E5E5] flex flex-col gap-2 font-mono text-xs uppercase font-bold">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-[#111111] border border-[#111111]"
                >
                  LOGIN
                </Link>
                <Link
                  to="/register/teacher"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-[#FFFFFF] bg-[#8655FF] border border-[#111111]"
                >
                  TEACH
                </Link>
                <Link
                  to="/register/learner"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-[#FFFFFF] bg-[#111111] border border-[#111111]"
                >
                  LEARN
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 bg-[#111111] text-[#FFFFFF] border border-[#111111]"
                >
                  {myDashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={handleSwitchOrBecomeOtherRole}
                  className="w-full text-center py-2.5 text-[#111111] border border-[#111111]"
                >
                  {becomeLabel}
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="w-full text-center py-2.5 bg-[#D7FF38] text-[#111111] border border-[#111111]"
                >
                  RESET DEMO DATA
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center py-2.5 bg-[#F7F7F7] text-[#111111] border border-[#E5E5E5]"
                >
                  LOG OUT
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
