import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  XCircle,
  Flag,
  DollarSign,
  BookOpen,
  Video,
  FileText,
  Search,
  Check,
  Trash2,
  Palette,
  Sparkles,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [verifications, setVerifications] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'verifications' | 'reports'>('stats');

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, verRes, repRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/users'),
        API.get('/admin/verifications'),
        API.get('/admin/reports'),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.data);
      if (usersRes.data.success) setUsers(usersRes.data.data);
      if (verRes.data.success) setVerifications(resSafe(verRes.data.data));
      if (repRes.data.success) setReports(resSafe(repRes.data.data));
    } catch (err) {
      console.error('Failed to load admin console:', err);
    } finally {
      setLoading(false);
    }
  };

  const resSafe = (val: any) => (Array.isArray(val) ? val : []);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerification = async (profileId: string, status: 'verified' | 'rejected', note?: string) => {
    try {
      const res = await API.put(`/admin/verifications/${profileId}`, { status, note });
      if (res.data.success) {
        fetchAdminData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Verification update failed');
    }
  };

  const handleReportAction = async (reportId: string, action: 'hide_content' | 'dismiss') => {
    try {
      const res = await API.put(`/admin/reports/${reportId}`, {
        status: action === 'dismiss' ? 'dismissed' : 'resolved',
        actionTaken: action,
        adminNotes: `Resolved by ${user?.name}`,
      });
      if (res.data.success) {
        fetchAdminData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Report action failed');
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const res = await API.put(`/admin/users/${userId}`, { role: newRole });
      if (res.data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const res = await API.delete(`/admin/users/${userId}`);
      if (res.data.success) {
        setUsers((prev) => prev.filter((u) => u._id !== userId));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gallery">
        <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
          Mounting Curatorial Control Board...
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen bg-gallery text-charcoal py-8 sm:py-12 relative overflow-hidden">
      {/* Decorative graffiti accent stamps */}
      <div className="absolute top-12 right-6 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-12 block">
          CURATOR
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10">
        {/* Header */}
        <div className="bg-forest text-gallery-canvas p-6 sm:p-8 rounded-2xl border-2 border-charcoal shadow-brutal-lg flex items-center justify-between relative">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-acid text-charcoal border-2 border-charcoal flex items-center justify-center font-bold shadow-brutal-sm">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <span className="font-mono text-xs font-bold text-acid uppercase tracking-wider block">
                CHIEF CURATOR BOARD
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
                SkillSync Curatorial & Moderation Control
              </h1>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex items-center gap-2 border-b-2 border-charcoal pb-3 overflow-x-auto">
          {[
            { id: 'stats', label: 'Platform Ledger' },
            { id: 'verifications', label: `Artist Appraisals (${verifications.length})` },
            { id: 'reports', label: `Critique Moderation (${reports.length})` },
            { id: 'users', label: `Atelier Roster (${users.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
                activeTab === tab.id
                  ? 'bg-charcoal text-acid border-2 border-charcoal shadow-brutal-sm'
                  : 'bg-gallery-canvas text-charcoal hover:bg-gallery-mat border-2 border-transparent hover:border-charcoal/30'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Stats */}
        {activeTab === 'stats' && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="p-6 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1">
                <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">Registered Creators</span>
                <p className="text-3xl font-display font-extrabold text-charcoal">{stats.totalUsers}</p>
                <p className="font-mono text-[11px] text-charcoal/70">
                  {stats.totalTeachers} Masters • {stats.totalLearners} Apprentices
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1">
                <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">Gross Platform Volume</span>
                <p className="text-3xl font-display font-extrabold text-charcoal">
                  ₹{stats.totalRevenue.toLocaleString()}
                </p>
                <p className="font-mono text-[11px] text-forest font-bold">Processed via Razorpay Ledger</p>
              </div>

              <div className="p-6 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1">
                <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">Exhibitions & Reels</span>
                <p className="text-3xl font-display font-extrabold text-charcoal">
                  {stats.totalCourses + stats.totalVideos}
                </p>
                <p className="font-mono text-[11px] text-charcoal/70">
                  {stats.totalCourses} Masterclasses • {stats.totalVideos} Street Drops
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1">
                <span className="font-mono text-xs font-bold text-charcoal/60 uppercase">Pending Actions</span>
                <p className="text-3xl font-display font-extrabold text-tangerine">
                  {stats.pendingVerifications + stats.pendingReports}
                </p>
                <p className="font-mono text-[11px] text-charcoal/70">
                  {stats.pendingVerifications} Appraisals • {stats.pendingReports} Flags
                </p>
              </div>
            </div>

            {/* Recent Transactions Table */}
            <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal overflow-hidden shadow-brutal">
              <div className="p-5 border-b-2 border-charcoal bg-gallery-mat font-mono font-bold text-xs text-charcoal uppercase tracking-wider">
                Recent Completed Acquisitions
              </div>
              <div className="divide-y-2 divide-charcoal/10">
                {stats.recentPayments?.map((p: any) => (
                  <div key={p._id} className="p-4 sm:p-5 flex items-center justify-between text-xs hover:bg-gallery-mat/40 transition">
                    <div className="flex items-center gap-3.5">
                      <img src={p.user?.avatar} alt={p.user?.name} className="w-9 h-9 rounded-lg object-cover border border-charcoal shadow-brutal-sm" />
                      <div>
                        <p className="font-display font-bold text-sm text-charcoal">{p.user?.name}</p>
                        <p className="font-mono text-[11px] text-charcoal/60">
                          {p.itemType.toUpperCase()} • Receipt #{p.receipt}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-sm text-charcoal block">₹{p.amount}</span>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-acid text-charcoal font-mono text-[10px] font-bold uppercase border border-charcoal">
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Verifications Queue */}
        {activeTab === 'verifications' && (
          <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal overflow-hidden shadow-brutal">
            <div className="p-5 border-b-2 border-charcoal bg-gallery-mat font-mono font-bold text-xs text-charcoal uppercase tracking-wider">
              Resident Master Appraisal Queue
            </div>
            <div className="divide-y-2 divide-charcoal/10">
              {verifications.length === 0 ? (
                <div className="p-10 text-center font-mono text-xs text-charcoal/60 italic">
                  No pending artist dossiers for appraisal.
                </div>
              ) : (
                verifications.map((item: any) => (
                  <div key={item._id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={item.user?.avatar}
                        alt={item.user?.name}
                        className="w-14 h-14 rounded-xl object-cover border-2 border-charcoal shadow-brutal-sm"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-display font-bold text-base text-charcoal">{item.user?.name}</h4>
                          <span
                            className={`px-2.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase border border-charcoal ${
                              item.verificationStatus === 'verified'
                                ? 'bg-acid text-charcoal'
                                : item.verificationStatus === 'rejected'
                                ? 'bg-rose/40 text-charcoal'
                                : 'bg-tangerine/30 text-charcoal'
                            }`}
                          >
                            {item.verificationStatus}
                          </span>
                        </div>
                        <p className="font-mono text-xs text-forest font-bold">{item.title}</p>
                        <p className="font-sans text-xs text-charcoal/80 max-w-xl">{item.verificationNote || item.bio}</p>

                        {item.verificationDocuments?.map((doc: any, i: number) => (
                          <a
                            key={i}
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-forest font-bold underline mt-1 mr-3"
                          >
                            <FileText className="w-3.5 h-3.5" /> View Dossier Document {i + 1}
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        onClick={() => handleVerification(item._id, 'verified')}
                        className="px-4 py-2 rounded-xl bg-acid hover:bg-acid/90 text-charcoal font-mono font-bold text-xs border-2 border-charcoal shadow-brutal-sm transition flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-forest" /> Approve Master
                      </button>
                      <button
                        onClick={() => handleVerification(item._id, 'rejected', 'Document does not meet requirements')}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-gallery-mat text-charcoal font-mono font-bold text-xs border-2 border-charcoal shadow-brutal-sm transition flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4 text-tangerine" /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Reports Queue */}
        {activeTab === 'reports' && (
          <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal overflow-hidden shadow-brutal">
            <div className="p-5 border-b-2 border-charcoal bg-gallery-mat font-mono font-bold text-xs text-charcoal uppercase tracking-wider">
              Studio Content Moderation Queue
            </div>
            <div className="divide-y-2 divide-charcoal/10">
              {reports.length === 0 ? (
                <div className="p-10 text-center font-mono text-xs text-charcoal/60 italic">
                  No moderation reports currently pending.
                </div>
              ) : (
                reports.map((r: any) => (
                  <div key={r._id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded bg-rose/40 border border-charcoal font-mono font-bold text-[10px] uppercase text-charcoal">
                          Target: {r.targetType}
                        </span>
                        <span className="font-mono text-xs text-charcoal/60">
                          Reported by {r.reporter?.name || 'Anonymous User'}
                        </span>
                      </div>
                      <p className="font-sans text-xs text-charcoal font-bold">Reason: {r.reason}</p>
                      <p className="font-mono text-[11px] text-charcoal/60">Status: {r.status}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleReportAction(r._id, 'hide_content')}
                        className="px-3.5 py-2 rounded-xl bg-charcoal text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal hover:bg-forest transition"
                      >
                        Hide Content & Resolve
                      </button>
                      <button
                        onClick={() => handleReportAction(r._id, 'dismiss')}
                        className="px-3.5 py-2 rounded-xl bg-white text-charcoal font-mono font-bold text-xs border-2 border-charcoal shadow-brutal-sm hover:bg-gallery-mat transition"
                      >
                        Dismiss Flag
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Users */}
        {activeTab === 'users' && (
          <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal overflow-hidden shadow-brutal">
            <div className="p-5 border-b-2 border-charcoal bg-gallery-mat flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-forest absolute left-3 top-3" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search creators..."
                  className="w-full font-mono text-xs rounded-xl bg-white border-2 border-charcoal pl-9 pr-3 py-2 outline-none shadow-brutal-sm"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="font-mono text-xs font-bold rounded-xl border-2 border-charcoal p-2 bg-white text-charcoal outline-none shadow-brutal-sm"
              >
                <option value="all">All Studio Roles</option>
                <option value="learner">Apprentices</option>
                <option value="teacher">Masters</option>
                <option value="admin">Curators</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-gallery-mat border-b-2 border-charcoal text-charcoal uppercase font-bold text-[10px]">
                  <tr>
                    <th className="p-4">Creator</th>
                    <th className="p-4">Studio Role</th>
                    <th className="p-4">Registered</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-charcoal/10 bg-white">
                  {filteredUsers.map((u: any) => (
                    <tr key={u._id} className="hover:bg-gallery-mat/30 transition">
                      <td className="p-4 flex items-center gap-3">
                        <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-lg object-cover border border-charcoal shadow-brutal-sm" />
                        <div>
                          <p className="font-display font-bold text-sm text-charcoal">{u.name}</p>
                          <p className="font-mono text-charcoal/60 text-[11px]">{u.email}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="font-mono text-xs font-bold rounded-lg border-2 border-charcoal px-2.5 py-1 bg-gallery-canvas shadow-brutal-sm"
                        >
                          <option value="learner">Apprentice</option>
                          <option value="teacher">Master</option>
                          <option value="admin">Curator</option>
                        </select>
                      </td>
                      <td className="p-4 text-charcoal/70">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-2 text-rose hover:bg-rose/20 rounded-lg border border-transparent hover:border-charcoal transition"
                          title="Expel user"
                        >
                          <Trash2 className="w-4 h-4 text-tangerine" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
