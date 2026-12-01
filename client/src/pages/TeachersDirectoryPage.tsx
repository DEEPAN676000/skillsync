import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  ShieldCheck,
  MapPin,
  Star,
  SlidersHorizontal,
  X,
  Calendar,
} from 'lucide-react';
import storageService from '../services/storageService.js';
import { INDIAN_LOCATIONS } from '../mockData/index.js';
import { TeacherDirectoryItem } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { formatCurrencyINR } from '../utils/formatters.js';
import { StatusPill } from '../components/common/StatusPill.js';
import { Button } from '../components/common/Button.js';
import { EmptyState } from '../components/common/EmptyState.js';
import { DemoBookingModal } from '../components/course/DemoBookingModal.js';

export const TeachersDirectoryPage: React.FC = () => {
  const { user, activeRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [allTeachers, setAllTeachers] = useState<TeacherDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchRaw, setSearchRaw] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [ratingFilter, setRatingFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [sortBy, setSortBy] = useState('recommended');

  const [visibleCount, setVisibleCount] = useState(9);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [demoTeacher, setDemoTeacher] = useState<TeacherDirectoryItem | null>(null);

  const loadTeachers = () => {
    setAllTeachers(storageService.getAllTeachers());
    setLoading(false);
  };

  useEffect(() => {
    loadTeachers();
    const onUpdate = () => loadTeachers();
    window.addEventListener('skillsync-storage-update', onUpdate);
    return () => window.removeEventListener('skillsync-storage-update', onUpdate);
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchRaw.trim().replace(/\s+/g, ' ').toLowerCase());
      setVisibleCount(9);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchRaw]);

  const filteredTeachers = useMemo(() => {
    let list = [...allTeachers];

    if (debouncedSearch) {
      list = list.filter(
        (t) =>
          t.user.fullName.toLowerCase().includes(debouncedSearch) ||
          t.title.toLowerCase().includes(debouncedSearch) ||
          t.skills.some((s) => s.toLowerCase().includes(debouncedSearch))
      );
    }

    if (locationFilter) {
      list = list.filter((t) => t.location.toLowerCase().includes(locationFilter.toLowerCase()));
    }

    if (experienceFilter) {
      list = list.filter((t) => {
        if (experienceFilter === '0-2') return t.experienceYears >= 0 && t.experienceYears <= 2;
        if (experienceFilter === '3-5') return t.experienceYears >= 3 && t.experienceYears <= 5;
        if (experienceFilter === '6-10') return t.experienceYears >= 6 && t.experienceYears <= 10;
        if (experienceFilter === '10+') return t.experienceYears > 10;
        return true;
      });
    }

    if (maxPrice < 3500) {
      list = list.filter((t) => t.monthlyFee <= maxPrice);
    }

    if (ratingFilter) {
      const minR = Number(ratingFilter);
      list = list.filter((t) => t.rating >= minR);
    }

    if (modeFilter) {
      list = list.filter((t) => t.mode === modeFilter || t.mode === 'Both');
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price_asc') return a.monthlyFee - b.monthlyFee;
      if (sortBy === 'price_desc') return b.monthlyFee - a.monthlyFee;
      if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
      // Recommended: verified first, then rating * reviews
      const aScore = (a.verificationStatus === 'Verified' ? 100 : 0) + a.rating * 10;
      const bScore = (b.verificationStatus === 'Verified' ? 100 : 0) + b.rating * 10;
      return bScore - aScore;
    });

    return list;
  }, [allTeachers, debouncedSearch, locationFilter, experienceFilter, maxPrice, ratingFilter, modeFilter, sortBy]);

  const appliedChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (debouncedSearch) appliedChips.push({ key: 'q', label: `Search: "${debouncedSearch}"`, clear: () => setSearchRaw('') });
  if (locationFilter) appliedChips.push({ key: 'loc', label: `Location: ${locationFilter}`, clear: () => setLocationFilter('') });
  if (experienceFilter) appliedChips.push({ key: 'exp', label: `Experience: ${experienceFilter} yrs`, clear: () => setExperienceFilter('') });
  if (maxPrice < 3500) appliedChips.push({ key: 'price', label: `Up to ${formatCurrencyINR(maxPrice)}/mo`, clear: () => setMaxPrice(3500) });
  if (ratingFilter) appliedChips.push({ key: 'rating', label: `Rating: ${ratingFilter}+`, clear: () => setRatingFilter('') });
  if (modeFilter) appliedChips.push({ key: 'mode', label: `Mode: ${modeFilter}`, clear: () => setModeFilter('') });

  const clearAllFilters = () => {
    setSearchRaw('');
    setDebouncedSearch('');
    setLocationFilter('');
    setExperienceFilter('');
    setMaxPrice(3500);
    setRatingFilter('');
    setModeFilter('');
    setSortBy('recommended');
    setVisibleCount(9);
  };

  const handleBookDemoClick = (teacher: TeacherDirectoryItem) => {
    if (!user) {
      showToast('Please log in to book a demo', 'info');
      navigate('/login');
      return;
    }
    if (user.id === teacher.userId) {
      showToast('Cannot book demo with yourself', 'error');
      return;
    }
    if (activeRole === 'teacher' && user.learnerProfile) {
      showToast('Switch to Learner mode to book a demo', 'info');
    }
    setDemoTeacher(teacher);
  };

  const visibleTeachers = filteredTeachers.slice(0, visibleCount);

  const FilterControls = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div>
        <label htmlFor="f-loc" className="block font-mono text-[10px] font-bold uppercase text-ink-muted mb-1">
          Location
        </label>
        <select
          id="f-loc"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-xs font-semibold"
        >
          <option value="">All Locations</option>
          {INDIAN_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-exp" className="block font-mono text-[10px] font-bold uppercase text-ink-muted mb-1">
          Experience
        </label>
        <select
          id="f-exp"
          value={experienceFilter}
          onChange={(e) => setExperienceFilter(e.target.value)}
          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-xs font-semibold"
        >
          <option value="">Any Experience</option>
          <option value="0-2">0–2 years</option>
          <option value="3-5">3–5 years</option>
          <option value="6-10">6–10 years</option>
          <option value="10+">10+ years</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-rate" className="block font-mono text-[10px] font-bold uppercase text-ink-muted mb-1">
          Rating
        </label>
        <select
          id="f-rate"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-xs font-semibold"
        >
          <option value="">Any Rating</option>
          <option value="4">4+ Stars</option>
          <option value="3">3+ Stars</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-mode" className="block font-mono text-[10px] font-bold uppercase text-ink-muted mb-1">
          Teaching Mode
        </label>
        <select
          id="f-mode"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-xs font-semibold"
        >
          <option value="">All Modes</option>
          <option value="Online">Online</option>
          <option value="Offline">Offline</option>
          <option value="Both">Both</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-price" className="block font-mono text-[10px] font-bold uppercase text-ink-muted mb-1">
          Max Fee: {maxPrice >= 3500 ? 'Any' : `${formatCurrencyINR(maxPrice)}/mo`}
        </label>
        <div className="pt-2 px-1">
          <input
            id="f-price"
            type="range"
            min={800}
            max={3500}
            step={200}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#D98778]"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-terracotta text-softwhite border-2 border-ink rounded-full font-mono text-xs font-bold uppercase shadow-brutal-sm mb-2">
              <Users className="w-4 h-4" />
              {filteredTeachers.length} {filteredTeachers.length === 1 ? 'teacher' : 'teachers'} found
            </div>
            <h1 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
              FIND TEACHERS
            </h1>
            <p className="font-sans text-sm text-ink-muted mt-1">
              Search by skill or teacher name, compare fees, and book a free demo class.
            </p>
          </div>
        </div>

        {/* Search + Sort + Filter Toolbar */}
        <div className="bg-softwhite border-2 border-ink rounded-2xl p-4 sm:p-5 shadow-brutal space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 flex items-center bg-cream border-2 border-ink rounded-xl px-3.5 min-h-[44px]">
              <Search className="w-4 h-4 text-burgundy mr-2.5 shrink-0" />
              <input
                type="text"
                value={searchRaw}
                onChange={(e) => setSearchRaw(e.target.value)}
                placeholder="Search by skill or teacher name..."
                aria-label="Search by skill or teacher name"
                className="w-full bg-transparent font-sans text-sm text-ink outline-none"
              />
              {searchRaw && (
                <button
                  type="button"
                  onClick={() => setSearchRaw('')}
                  aria-label="Clear search"
                  className="p-1 text-ink/50 hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-xs font-bold uppercase"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>

              <label htmlFor="sort-teachers" className="sr-only">
                Sort teachers
              </label>
              <select
                id="sort-teachers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-xs font-bold"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="rating">Sort: Highest Rating</option>
                <option value="price_asc">Sort: Price Low to High</option>
                <option value="price_desc">Sort: Price High to Low</option>
                <option value="experience">Sort: Most Experienced</option>
              </select>
            </div>
          </div>

          {/* Desktop Filters */}
          <div className="hidden lg:block pt-2 border-t border-ink/10">
            <FilterControls />
          </div>

          {/* Applied Filter Chips */}
          {appliedChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-ink/10">
              {appliedChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-mustard/50 hover:bg-mustard border border-ink rounded-full font-mono text-xs font-bold text-ink"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="font-mono text-xs font-bold text-burgundy underline ml-1"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Mobile Slide-Up Filter Panel */}
        {mobileFilterOpen && (
          <div
            className="fixed inset-0 z-50 bg-ink/70 flex items-end lg:hidden"
            onClick={() => setMobileFilterOpen(false)}
          >
            <div
              className="w-full bg-softwhite border-t-2 border-ink rounded-t-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-ink/15 pb-3">
                <h2 className="font-bungee text-lg text-ink">Filter Teachers</h2>
                <button type="button" onClick={() => setMobileFilterOpen(false)} aria-label="Close filters">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <FilterControls />
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={clearAllFilters} className="flex-1">
                  Clear All
                </Button>
                <Button type="button" variant="teacher" onClick={() => setMobileFilterOpen(false)} className="flex-1">
                  Show {filteredTeachers.length} Teachers
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Teacher Grid */}
        {loading ? (
          <div className="min-h-[300px] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-ink border-t-mustard rounded-full animate-spin" />
          </div>
        ) : filteredTeachers.length === 0 ? (
          <EmptyState
            title="No teachers match your search"
            description="Try removing one or more filters or searching for another skill."
            actionLabel="Clear filters"
            onAction={clearAllFilters}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleTeachers.map((teacher) => {
                const visibleSkills = teacher.skills.slice(0, 3);
                const extraSkillsCount = teacher.skills.length - visibleSkills.length;

                return (
                  <article
                    key={teacher.id}
                    className="bg-softwhite border-2 border-ink rounded-2xl p-5 shadow-[5px_5px_0px_#D98778] flex flex-col justify-between gap-4 hover:translate-y-[-2px] transition"
                  >
                    <div className="space-y-4">
                      {/* Header Row */}
                      <div className="flex items-start gap-3.5">
                        <img
                          src={teacher.user.avatar}
                          alt={teacher.user.fullName}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-ink shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h2 className="font-display text-lg text-ink truncate">
                              {teacher.user.fullName}
                            </h2>
                            {teacher.verificationStatus === 'Verified' && (
                              <span
                                title="Verified Teacher"
                                className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-[#DCFCE7] text-[#166534] border border-[#166534] rounded-full font-mono text-[10px] font-bold uppercase"
                              >
                                <ShieldCheck className="w-3 h-3" /> Verified
                              </span>
                            )}
                          </div>
                          <p className="font-sans text-xs font-semibold text-terracotta-dark line-clamp-1">
                            {teacher.title}
                          </p>
                          <div className="flex items-center gap-3 font-mono text-xs text-ink-muted">
                            <span className="inline-flex items-center gap-1 text-ink font-bold">
                              <Star className="w-3.5 h-3.5 fill-mustard text-ink" />
                              {teacher.rating.toFixed(1)} ({teacher.numReviews})
                            </span>
                            <span>{teacher.experienceYears} yrs exp</span>
                          </div>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-bold uppercase ${
                            teacher.hasFreeDemo
                              ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]'
                              : 'bg-gray-100 text-gray-700 border-gray-400'
                          }`}
                        >
                          {teacher.hasFreeDemo ? 'Free demo' : 'No free demo'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-cream border border-ink/40 font-mono text-[10px] font-bold uppercase">
                          {teacher.mode}
                        </span>
                        {teacher.verificationStatus !== 'Verified' && (
                          <StatusPill status={teacher.verificationStatus} />
                        )}
                      </div>

                      {/* Location */}
                      <p className="font-sans text-xs text-ink-muted flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-burgundy shrink-0" />
                        <span>{teacher.location}</span>
                      </p>

                      {/* Skills (max 3 + "+N more") */}
                      <div className="flex flex-wrap gap-1.5">
                        {visibleSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-1 bg-cream border border-ink rounded-lg font-mono text-[11px] font-bold text-ink"
                          >
                            {skill}
                          </span>
                        ))}
                        {extraSkillsCount > 0 && (
                          <span className="px-2.5 py-1 bg-mustard/40 border border-ink rounded-lg font-mono text-[11px] font-bold text-ink">
                            +{extraSkillsCount} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer Price & Actions */}
                    <div className="pt-3 border-t-2 border-ink/10 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="font-mono text-[10px] uppercase text-ink-muted block">Monthly Fee</span>
                          <span className="font-bungee text-xl text-ink">
                            {formatCurrencyINR(teacher.monthlyFee)}
                          </span>
                          <span className="font-mono text-xs text-ink-muted">/mo</span>
                        </div>
                        <span className="font-mono text-xs text-ink-muted">
                          {formatCurrencyINR(teacher.pricePerClass)}/class
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to={`/teachers/${teacher.userId}`}
                          className="inline-flex items-center justify-center py-2.5 px-3 min-h-[44px] bg-softwhite hover:bg-cream border-2 border-ink rounded-xl font-mono text-xs font-bold uppercase text-ink transition"
                        >
                          View Profile
                        </Link>
                        {teacher.hasFreeDemo ? (
                          <button
                            type="button"
                            onClick={() => handleBookDemoClick(teacher)}
                            className="inline-flex items-center justify-center gap-1 py-2.5 px-3 min-h-[44px] bg-[#2F5D46] hover:bg-[#244A37] text-softwhite border-2 border-ink rounded-xl font-mono text-xs font-bold uppercase transition"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            Book Free Demo
                          </button>
                        ) : (
                          <Link
                            to={`/subscribe/${teacher.userId}`}
                            className="inline-flex items-center justify-center py-2.5 px-3 min-h-[44px] bg-terracotta hover:bg-terracotta-hover text-softwhite border-2 border-ink rounded-xl font-mono text-xs font-bold uppercase transition"
                          >
                            Subscribe
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {visibleCount < filteredTeachers.length && (
              <div className="text-center pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setVisibleCount((c) => c + 9)}
                >
                  Load more ({filteredTeachers.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Demo Booking Modal */}
      {demoTeacher && (
        <DemoBookingModal
          teacher={demoTeacher}
          isOpen={Boolean(demoTeacher)}
          onClose={() => setDemoTeacher(null)}
          onSuccess={() => loadTeachers()}
        />
      )}
    </div>
  );
};
