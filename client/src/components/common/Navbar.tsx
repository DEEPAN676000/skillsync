import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Compass,
  Video,
  Radio,
  Users,
  Sparkles,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  User as UserIcon,
  ChevronDown,
  Paintbrush,
  Palette,
  Eye,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { NotificationBell } from './NotificationBell.js';
import { Badge } from './Badge.js';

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
    <header className="sticky top-0 z-40 w-full bg-[#F5F0E8]/95 backdrop-blur-md border-b-2 border-charcoal transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo: Contemporary Art Gallery + Graffiti Tag */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 bg-forest border-2 border-charcoal shadow-brutal flex items-center justify-center text-acid group-hover:rotate-6 group-hover:scale-105 transition-all">
              <Paintbrush className="w-5 h-5 text-acid" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black font-display tracking-tight text-forest group-hover:text-tangerine transition">
                  SKILL
                </span>
                <span className="font-graffiti text-2xl text-tangerine -rotate-3 group-hover:rotate-0 transition">
                  SYNC
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono uppercase bg-acid border border-charcoal text-charcoal font-bold tracking-wider rotate-2 shadow-brutal-sm">
                  ATELIER
                </span>
              </div>
              <span className="text-[10px] font-mono tracking-widest uppercase text-charcoal/70">
                Gallery & Street Art Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (Gallery Wings) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 font-mono text-xs uppercase tracking-wider font-bold">
            <Link
              to="/explore"
              className={`px-3 py-2 border border-transparent transition flex items-center gap-1.5 ${
                isActive('/explore')
                  ? 'bg-acid text-charcoal border-charcoal shadow-brutal-sm -rotate-1'
                  : 'text-charcoal hover:text-forest hover:bg-gallery-mat hover:border-charcoal/40'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              The Gallery
            </Link>
            <Link
              to="/teachers"
              className={`px-3 py-2 border border-transparent transition flex items-center gap-1.5 ${
                isActive('/teachers')
                  ? 'bg-tangerine text-white border-charcoal shadow-brutal-sm rotate-1'
                  : 'text-charcoal hover:text-forest hover:bg-gallery-mat hover:border-charcoal/40'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Resident Artists
            </Link>
            <Link
              to="/showcase"
              className={`px-3 py-2 border border-transparent transition flex items-center gap-1.5 ${
                isActive('/showcase')
                  ? 'bg-lavender text-charcoal border-charcoal shadow-brutal-sm -rotate-1'
                  : 'text-charcoal hover:text-forest hover:bg-gallery-mat hover:border-charcoal/40'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-forest" />
              Graffiti Wall
            </Link>
            <Link
              to="/live"
              className={`px-3 py-2 border border-transparent transition flex items-center gap-1.5 ${
                isActive('/live')
                  ? 'bg-rose text-charcoal border-charcoal shadow-brutal-sm rotate-1'
                  : 'text-charcoal hover:text-forest hover:bg-gallery-mat hover:border-charcoal/40'
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tangerine opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-tangerine"></span>
              </span>
              Live Ateliers
            </Link>
          </nav>

          {/* Action CTAs & Auth Controls */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <NotificationBell />

                <Link
                  to={getDashboardLink()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-acid border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-brutal transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-forest" />
                  Studio Console
                </Link>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1 bg-gallery-canvas border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] transition"
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 object-cover border border-charcoal"
                    />
                    <ChevronDown className="w-3.5 h-3.5 text-charcoal" />
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-64 bg-gallery-canvas border-2 border-charcoal shadow-brutal-lg z-50 py-3 divide-y-2 divide-charcoal/10"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 pb-2.5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-charcoal/60">
                            Exhibitor Pass
                          </span>
                          <span className="px-1.5 py-0.2 font-mono text-[9px] font-bold uppercase bg-acid border border-charcoal">
                            {user.role}
                          </span>
                        </div>
                        <p className="text-sm font-black font-display text-forest truncate">{user.name}</p>
                        <p className="text-xs font-mono text-charcoal/70 truncate">{user.email}</p>
                      </div>

                      <div className="py-2 space-y-1">
                        <Link
                          to={getDashboardLink()}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-1.5 font-mono text-xs font-bold text-charcoal hover:bg-acid transition"
                        >
                          <LayoutDashboard className="w-4 h-4 text-forest" />
                          My Studio & Dashboard
                        </Link>
                        {user.role === 'teacher' && (
                          <Link
                            to={`/teachers/${user.id}`}
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-1.5 font-mono text-xs font-bold text-charcoal hover:bg-tangerine hover:text-white transition"
                          >
                            <UserIcon className="w-4 h-4" />
                            Public Artist Portfolio
                          </Link>
                        )}
                      </div>

                      <div className="pt-2 px-3">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center justify-center gap-2 py-1.5 font-mono text-xs font-bold text-white bg-charcoal hover:bg-tangerine transition border border-charcoal"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out of Gallery
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-charcoal hover:text-forest hover:bg-gallery-mat border border-charcoal/40 transition"
                >
                  Enter Atelier
                </Link>
                <Link
                  to="/register?role=teacher"
                  className="hidden lg:inline-flex px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-lavender border-2 border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-brutal transition"
                >
                  Exhibit / Teach
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-charcoal bg-acid border-2 border-charcoal shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brutal-lg transition"
                >
                  Get Artist Pass
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            {user && <NotificationBell />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 border-2 border-charcoal bg-gallery-canvas text-charcoal shadow-brutal-sm hover:bg-acid transition"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t-2 border-charcoal bg-gallery-paper px-4 pt-3 pb-6 space-y-2 shadow-brutal-xl">
          <Link
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 font-mono text-xs uppercase font-bold text-charcoal hover:bg-acid border border-charcoal/30 bg-gallery-canvas"
          >
            🎨 The Gallery (Explore Skills)
          </Link>
          <Link
            to="/teachers"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 font-mono text-xs uppercase font-bold text-charcoal hover:bg-tangerine hover:text-white border border-charcoal/30 bg-gallery-canvas"
          >
            🧑‍🎨 Resident Artists & Masters
          </Link>
          <Link
            to="/showcase"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 font-mono text-xs uppercase font-bold text-charcoal hover:bg-lavender border border-charcoal/30 bg-gallery-canvas"
          >
            📼 Graffiti Wall & Showcase
          </Link>
          <Link
            to="/live"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 font-mono text-xs uppercase font-bold text-charcoal hover:bg-rose border border-charcoal/30 bg-gallery-canvas"
          >
            🔴 Live Studio Masterclasses
          </Link>

          {user ? (
            <div className="pt-3 border-t-2 border-charcoal/20 space-y-2">
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center py-2.5 bg-acid text-charcoal font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm"
              >
                Go to Studio Console
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-center py-2 bg-charcoal text-white font-mono text-xs font-bold uppercase"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t-2 border-charcoal/20 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 bg-gallery-canvas text-charcoal font-mono text-xs font-bold uppercase border border-charcoal"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 bg-acid text-charcoal font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm"
              >
                Get Artist Pass
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
