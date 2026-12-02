import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';

export const Footer: React.FC = () => {
  const { user, activeRole } = useAuth();
  const isTeacherMode = Boolean(user && activeRole === 'teacher');

  return (
    <footer className="bg-[#F7F7F7] text-[#111111] border-t border-[#E5E5E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Col 1: Brand Info */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1 space-y-4">
            <Link to="/?view=entry" className="inline-flex items-center gap-2">
              <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
                <rect x="2" y="2" width="7" height="7" fill="#111111" />
                <rect x="11" y="2" width="7" height="7" fill="#8655FF" />
                <rect x="2" y="11" width="7" height="7" fill="#111111" />
                <rect x="11" y="11" width="7" height="7" fill="#D7FF38" />
              </svg>
              <span className="font-mono text-xs font-bold uppercase tracking-wider">SKILLSYNC_</span>
            </Link>
            <p className="font-mono text-[10px] text-[#888888] leading-relaxed uppercase">
              © 2026 SKILLSYNC STUDIO.
              <br />
              ONLINE LEARNING PLATFORM.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-3">
              NAVIGATION
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px] text-[#111111]">
              {!isTeacherMode && (
                <li>
                  <Link to="/teachers" className="hover:text-[#8655FF] transition">
                    Find Teachers
                  </Link>
                </li>
              )}
              <li>
                <Link to="/showcase" className="hover:text-[#8655FF] transition">
                  Reels
                </Link>
              </li>
              <li>
                <Link to="/live" className="hover:text-[#8655FF] transition">
                  Live Classes
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-[#8655FF] transition">
                  Courses
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Learning Resources */}
          <div>
            <h4 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-3">
              LEARNING
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px] text-[#111111]">
              <li>
                <Link to="/register/learner" className="hover:text-[#8655FF] transition">
                  Start Learning
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#8655FF] transition">
                  Learner Login
                </Link>
              </li>
              {!isTeacherMode && (
                <li>
                  <Link to="/teachers" className="hover:text-[#8655FF] transition">
                    Book Free Demo
                  </Link>
                </li>
              )}
              <li>
                <Link to="/live" className="hover:text-[#8655FF] transition">
                  Join Live Stream
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Teacher Resources */}
          <div>
            <h4 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-3">
              TEACHING
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px] text-[#111111]">
              <li>
                <Link to="/register/teacher" className="hover:text-[#8655FF] transition">
                  Become a Teacher
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#8655FF] transition">
                  Teacher Login
                </Link>
              </li>
              <li>
                <Link to="/showcase" className="hover:text-[#8655FF] transition">
                  Upload Reels
                </Link>
              </li>
              <li>
                <Link to="/dashboard/teacher" className="hover:text-[#8655FF] transition">
                  Teacher Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Social Links */}
          <div>
            <h4 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-3">
              SOCIALS
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px] text-[#111111]">
              <li>
                <Link to="/showcase" className="hover:text-[#8655FF] transition">
                  Reels Feed
                </Link>
              </li>
              <li>
                <Link to="/live" className="hover:text-[#8655FF] transition">
                  Live Rooms
                </Link>
              </li>
              <li>
                <Link to="/notifications" className="hover:text-[#8655FF] transition">
                  Notifications
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 6: Global Node / Platform Info */}
          <div className="col-span-2 sm:col-span-1 space-y-2">
            <h4 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888]">
              GLOBAL NODE
            </h4>
            <div className="font-mono text-[10px] text-[#111111] flex items-center gap-1.5 flex-wrap">
              <span>BLR</span>
              <span className="w-1.5 h-1.5 bg-[#8655FF] inline-block" />
              <span>BOM</span>
              <span className="w-1.5 h-1.5 bg-[#8655FF] inline-block" />
              <span>DEL</span>
              <span className="w-1.5 h-1.5 bg-[#D7FF38] border border-[#111111] inline-block" />
              <span>ONLINE</span>
            </div>
            {/* Dotted pixel world silhouette matching reference bottom-right */}
            <svg viewBox="0 0 180 72" className="w-full max-w-[180px] h-14 text-[#DCDCDC]" aria-hidden="true">
              {[20, 32, 44, 56, 76, 88, 100, 112, 128, 140, 152].map((cx, i) => (
                <rect
                  key={cx}
                  x={cx}
                  y={16 + ((i * 7) % 24)}
                  width="6"
                  height="6"
                  fill={i === 3 || i === 7 || i === 9 ? '#8655FF' : 'currentColor'}
                />
              ))}
              {[28, 42, 64, 82, 96, 116, 134, 148].map((cx, i) => (
                <rect
                  key={`b-${cx}`}
                  x={cx}
                  y={36 + ((i * 5) % 20)}
                  width="5"
                  height="5"
                  fill={i === 5 ? '#8655FF' : 'currentColor'}
                />
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Thin Technical Status Bar (Exact Reference Replication) */}
      <div className="border-t border-[#E5E5E5] bg-[#FFFFFF] grid grid-cols-1 md:grid-cols-3 font-mono text-[10px] uppercase tracking-widest">
        <div className="px-4 sm:px-8 py-2.5 flex items-center gap-2 text-[#111111] border-b md:border-b-0 md:border-r border-[#E5E5E5]">
          <span className="w-1.5 h-1.5 bg-[#D7FF38] border border-[#111111]" />
          <span>CONNECTION SECURE</span>
        </div>

        <div className="px-4 py-2.5 bg-[#8655FF] text-[#FFFFFF] text-center font-bold">
          &gt; ACCESS GRANTED_
        </div>

        <div className="px-4 sm:px-8 py-2.5 flex items-center justify-between md:justify-end gap-4 text-[#111111] border-t md:border-t-0 md:border-l border-[#E5E5E5]">
          <span>SYSTEM STATUS: ONLINE</span>
          <span className="text-[#888888]">NODE: SKILLSYNC_01</span>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
