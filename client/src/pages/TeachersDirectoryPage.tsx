import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api.js';
import { TeacherProfile, Category } from '../types/index.js';
import { StarRating } from '../components/common/StarRating.js';
import { Search, ShieldCheck, Users, ChevronLeft, ChevronRight, Palette, Sparkles, Filter } from 'lucide-react';

export const TeachersDirectoryPage: React.FC = () => {
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minRate, setMinRate] = useState('');
  const [maxRate, setMaxRate] = useState('');
  const [rating, setRating] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get('/categories');
        if (res.data.success) setCategories(res.data.data);
      } catch (e) {
        // ignore
      }
    };
    fetchCategories();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 8,
        sort,
      };
      if (search) params.search = search;
      if (category) params.category = category;
      if (minRate) params.minRate = minRate;
      if (maxRate) params.maxRate = maxRate;
      if (rating) params.rating = rating;
      if (verifiedOnly) params.verifiedOnly = 'true';

      const res = await API.get('/teachers', { params });
      if (res.data.success) {
        setTeachers(res.data.data);
        setTotalPages(res.data.pagination.pages);
        setTotalCount(res.data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, [search, category, minRate, maxRate, rating, verifiedOnly, sort, page]);

  return (
    <div className="min-h-screen bg-gallery text-charcoal py-8 sm:py-12 relative overflow-hidden">
      {/* Decorative graffiti watermark */}
      <div className="absolute top-16 right-6 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-12 block">
          MASTERS
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 bg-acid px-3 py-1 rounded-full border-2 border-charcoal font-mono text-xs font-black uppercase tracking-wider shadow-brutal-sm mb-3">
            <Users className="w-4 h-4 text-charcoal" /> RESIDENT ATELIER ROSTER
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold text-charcoal tracking-tight">
            Resident Artists & Master Craftsmen
          </h1>
          <p className="font-mono text-xs sm:text-sm text-charcoal/70 mt-2">
            Apprentice under {totalCount} verified creators, studio pioneers, and virtuoso practitioners for 1-on-1 critiques and workshops.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-gallery-canvas p-5 sm:p-6 rounded-2xl border-2 border-charcoal shadow-brutal space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-96 flex items-center bg-white rounded-xl border-2 border-charcoal px-3 py-2.5 shadow-brutal-sm">
              <Search className="w-4 h-4 text-forest mr-2.5 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search master by moniker or craft..."
                className="w-full font-mono text-xs text-charcoal placeholder-charcoal/50 bg-transparent outline-none"
              />
            </div>

            {/* Quick dropdowns */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="font-mono text-xs font-bold rounded-xl border-2 border-charcoal p-2.5 bg-white text-charcoal outline-none shadow-brutal-sm"
              >
                <option value="">All Gallery Wings</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="font-mono text-xs font-bold rounded-xl border-2 border-charcoal p-2.5 bg-white text-charcoal outline-none shadow-brutal-sm"
              >
                <option value="rating">★ Highest Critique Score</option>
                <option value="experience">Most Atelier Experience</option>
                <option value="rate_asc">Critique Rate: Low to High</option>
                <option value="rate_desc">Critique Rate: High to Low</option>
              </select>

              <label className="flex items-center gap-2 font-mono text-xs font-bold text-charcoal cursor-pointer bg-white px-3 py-2.5 rounded-xl border-2 border-charcoal shadow-brutal-sm">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => {
                    setVerifiedOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded border-charcoal text-forest focus:ring-forest"
                />
                <span>Verified Masters Only</span>
              </label>
            </div>
          </div>
        </div>

        {/* Teachers Grid */}
        {loading ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
            <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
              Gathering Resident Artists...
            </p>
          </div>
        ) : teachers.length === 0 ? (
          <div className="p-12 text-center bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal space-y-3">
            <Users className="w-12 h-12 text-charcoal/40 mx-auto" />
            <h3 className="font-display font-bold text-lg text-charcoal">No Resident Masters Found</h3>
            <p className="font-mono text-xs text-charcoal/60">
              Try adjusting your gallery wing filter or search keywords.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {teachers.map((t, idx) => (
                <div
                  key={t._id}
                  className="bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg hover:-translate-y-1 transition duration-300 flex flex-col justify-between overflow-hidden relative"
                >
                  {/* Subtle tape strip */}
                  <div className="absolute top-2 right-2 bg-acid/60 border border-charcoal font-mono text-[9px] font-bold px-1.5 py-0.5 rounded uppercase rotate-[3deg]">
                    RESIDENT #{idx + 1 + (page - 1) * 8}
                  </div>

                  <div className="p-6 text-center border-b-2 border-charcoal/10 flex flex-col items-center bg-gallery-mat/30">
                    <div className="relative mb-3">
                      <div className="p-1 bg-white border-2 border-charcoal rounded-2xl shadow-brutal-sm rotate-[-2deg]">
                        <img
                          src={t.user?.avatar}
                          alt={t.user?.name}
                          className="w-20 h-20 rounded-xl object-cover"
                        />
                      </div>
                      {t.verificationStatus === 'verified' && (
                        <div
                          className="absolute -bottom-1 -right-1 bg-acid text-charcoal p-1 rounded-full border-2 border-charcoal shadow-brutal-sm"
                          title="Verified Resident Artist"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    <h3 className="font-display font-bold text-charcoal text-base hover:text-forest transition">
                      <Link to={`/teachers/${t.user?._id || t._id}`}>{t.user?.name}</Link>
                    </h3>
                    <p className="font-mono text-xs text-forest font-bold mt-0.5 line-clamp-1">
                      {t.title}
                    </p>

                    <div className="mt-2.5">
                      <StarRating rating={t.rating || 5.0} reviewsCount={t.numReviews} size="sm" />
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <p className="font-sans text-xs text-charcoal/70 line-clamp-3 leading-relaxed mb-3">
                        {t.bio}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {t.skills?.slice(0, 3).map((skill, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-white border border-charcoal/30 font-mono text-[10px] font-bold text-charcoal shadow-brutal-sm"
                          >
                            #{skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t-2 border-charcoal/10 flex items-center justify-between">
                      <div>
                        <span className="font-mono text-[10px] text-charcoal/60 block font-bold uppercase">Critique Rate</span>
                        <span className="font-display font-extrabold text-sm text-charcoal">₹{t.hourlyRate}/hr</span>
                      </div>
                      <Link
                        to={`/teachers/${t.user?._id || t._id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-forest hover:bg-forest/90 text-acid font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm hover:-translate-y-0.5 active:translate-y-0 transition"
                      >
                        Monograph →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-6">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2.5 rounded-xl bg-gallery-canvas border-2 border-charcoal text-charcoal hover:bg-white disabled:opacity-40 shadow-brutal-sm transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-4 py-2 font-mono text-xs font-bold text-charcoal bg-white border-2 border-charcoal rounded-xl shadow-brutal-sm">
                  WING PAGE {page} OF {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2.5 rounded-xl bg-gallery-canvas border-2 border-charcoal text-charcoal hover:bg-white disabled:opacity-40 shadow-brutal-sm transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
