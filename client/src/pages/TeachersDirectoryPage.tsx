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
  Video,
  CheckCircle2,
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
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [ratingFilter, setRatingFilter] = useState('');
  const [onlyFreeDemo, setOnlyFreeDemo] = useState(false);
  const [onlySkillExchange, setOnlySkillExchange] = useState(false);
  const [onlyNewTeachers, setOnlyNewTeachers] = useState(false);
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

    if (availabilityFilter) {
      list = list.filter((t) => {
        if (availabilityFilter === 'WEEKDAYS') {
          return t.availableDays.some((d) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(d));
        }
        if (availabilityFilter === 'WEEKENDS') {
          return t.availableDays.some((d) => ['Saturday', 'Sunday'].includes(d));
        }
        return t.availableDays.includes(availabilityFilter);
      });
    }

    if (onlyFreeDemo) {
      list = list.filter((t) => t.hasFreeDemo);
    }

    if (onlySkillExchange) {
      list = list.filter((t) => t.openToSkillExchange);
    }

    if (onlyNewTeachers) {
      list = list.filter((t) => t.joinedRecently || t.numReviews === 0);
    }

    const learnerInterests = (user?.learnerProfile?.interests || []).map((i) => i.toLowerCase());

    // Sort with personalization + fair discovery boost for new teachers
    list.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price_asc') return a.monthlyFee - b.monthlyFee;
      if (sortBy === 'price_desc') return b.monthlyFee - a.monthlyFee;
      if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
      if (sortBy === 'newest') {
        return new Date(b.user.createdAt).getTime() - new Date(a.user.createdAt).getTime();
      }
      const aInterestBoost = a.skills.some((s) => learnerInterests.includes(s.toLowerCase())) ? 65 : 0;
      const bInterestBoost = b.skills.some((s) => learnerInterests.includes(s.toLowerCase())) ? 65 : 0;
      const aNewFairBoost = (a.joinedRecently || a.numReviews === 0) && a.verificationStatus !== 'Incomplete' ? 40 : 0;
      const bNewFairBoost = (b.joinedRecently || b.numReviews === 0) && b.verificationStatus !== 'Incomplete' ? 40 : 0;
      const aScore = (a.verificationStatus === 'Verified' ? 45 : 20) + a.rating * 10 + aInterestBoost + aNewFairBoost;
      const bScore = (b.verificationStatus === 'Verified' ? 45 : 20) + b.rating * 10 + bInterestBoost + bNewFairBoost;
      return bScore - aScore;
    });

    return list;
  }, [
    allTeachers,
    debouncedSearch,
    locationFilter,
    experienceFilter,
    availabilityFilter,
    maxPrice,
    ratingFilter,
    onlyFreeDemo,
    onlySkillExchange,
    onlyNewTeachers,
    sortBy,
    user,
  ]);

  const appliedChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (debouncedSearch) appliedChips.push({ key: 'q', label: `Search: "${debouncedSearch}"`, clear: () => setSearchRaw('') });
  if (locationFilter) appliedChips.push({ key: 'loc', label: `Location: ${locationFilter}`, clear: () => setLocationFilter('') });
  if (experienceFilter) appliedChips.push({ key: 'exp', label: `Experience: ${experienceFilter} yrs`, clear: () => setExperienceFilter('') });
  if (availabilityFilter) appliedChips.push({ key: 'avail', label: `Available: ${availabilityFilter}`, clear: () => setAvailabilityFilter('') });
  if (maxPrice < 3500) appliedChips.push({ key: 'price', label: `Up to ${formatCurrencyINR(maxPrice)}/mo`, clear: () => setMaxPrice(3500) });
  if (ratingFilter) appliedChips.push({ key: 'rating', label: `Rating: ${ratingFilter}+`, clear: () => setRatingFilter('') });
  if (onlyFreeDemo) appliedChips.push({ key: 'demo', label: 'Free Demo Only', clear: () => setOnlyFreeDemo(false) });
  if (onlySkillExchange) appliedChips.push({ key: 'swap', label: 'Skill Exchange Open', clear: () => setOnlySkillExchange(false) });
  if (onlyNewTeachers) appliedChips.push({ key: 'new', label: 'New & Rising Teachers', clear: () => setOnlyNewTeachers(false) });

  const clearAllFilters = () => {
    setSearchRaw('');
    setDebouncedSearch('');
    setLocationFilter('');
    setExperienceFilter('');
    setAvailabilityFilter('');
    setMaxPrice(3500);
    setRatingFilter('');
    setOnlyFreeDemo(false);
    setOnlySkillExchange(false);
    setOnlyNewTeachers(false);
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
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div>
          <label htmlFor="f-loc" className="block font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555] mb-2">
            LOCATION
          </label>
          <select
            id="f-loc"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#E5E5E5] focus:border-[#111111] rounded-none font-mono text-xs font-bold text-[#111111] outline-none"
          >
            <option value="">ALL LOCATIONS</option>
            {INDIAN_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="f-avail" className="block font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555] mb-2">
            AVAILABILITY
          </label>
          <select
            id="f-avail"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#E5E5E5] focus:border-[#111111] rounded-none font-mono text-xs font-bold text-[#111111] outline-none"
          >
            <option value="">ANY DAY</option>
            <option value="WEEKDAYS">WEEKDAYS (MON–FRI)</option>
            <option value="WEEKENDS">WEEKENDS (SAT–SUN)</option>
            <option value="Monday">MONDAY</option>
            <option value="Tuesday">TUESDAY</option>
            <option value="Wednesday">WEDNESDAY</option>
            <option value="Thursday">THURSDAY</option>
            <option value="Friday">FRIDAY</option>
            <option value="Saturday">SATURDAY</option>
            <option value="Sunday">SUNDAY</option>
          </select>
        </div>

        <div>
          <label htmlFor="f-exp" className="block font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555] mb-2">
            EXPERIENCE
          </label>
          <select
            id="f-exp"
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#E5E5E5] focus:border-[#111111] rounded-none font-mono text-xs font-bold text-[#111111] outline-none"
          >
            <option value="">ANY EXPERIENCE</option>
            <option value="0-2">0–2 YEARS</option>
            <option value="3-5">3–5 YEARS</option>
            <option value="6-10">6–10 YEARS</option>
            <option value="10+">10+ YEARS</option>
          </select>
        </div>

        <div>
          <label htmlFor="f-rate" className="block font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555] mb-2">
            RATING
          </label>
          <select
            id="f-rate"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#E5E5E5] focus:border-[#111111] rounded-none font-mono text-xs font-bold text-[#111111] outline-none"
          >
            <option value="">ANY RATING</option>
            <option value="4">4+ STARS</option>
            <option value="3">3+ STARS</option>
          </select>
        </div>

        <div>
          <span className="block font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555] mb-2">
            TEACHING MODE
          </span>
          <div className="w-full px-3 py-2.5 min-h-[44px] bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold text-[#111111] flex items-center justify-between uppercase">
            <span className="inline-flex items-center gap-1.5">
              <Video className="w-4 h-4 text-[#111111]" />
              <span>ONLINE</span>
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#111111]" />
          </div>
        </div>

        <div>
          <label htmlFor="f-price" className="block font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555] mb-2">
            MAX FEE: {maxPrice >= 3500 ? 'ANY' : `${formatCurrencyINR(maxPrice)}/MO`}
          </label>
          <div className="pt-3 px-1">
            <input
              id="f-price"
              type="range"
              min={800}
              max={3500}
              step={200}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#8655FF]"
            />
          </div>
        </div>
      </div>

      {/* Quick Feature Pills: Free Demo, Skill Exchange, Fair New Teacher Spotlight */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5E5E5]">
        <button
          type="button"
          onClick={() => setOnlyFreeDemo((v) => !v)}
          className={`px-3 py-1.5 border font-mono text-[11px] font-bold uppercase transition ${onlyFreeDemo ? 'bg-[#111111] text-[#D7FF38] border-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
            }`}
        >
          FREE DEMO ONLY
        </button>
        <button
          type="button"
          onClick={() => setOnlySkillExchange((v) => !v)}
          className={`px-3 py-1.5 border font-mono text-[11px] font-bold uppercase transition ${onlySkillExchange ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
            }`}
        >
          SKILL EXCHANGE OPEN
        </button>
        <button
          type="button"
          onClick={() => setOnlyNewTeachers((v) => !v)}
          className={`px-3 py-1.5 border font-mono text-[11px] font-bold uppercase transition ${onlyNewTeachers ? 'bg-[#D7FF38] text-[#111111] border-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
            }`}
        >
          NEW &amp; RISING TEACHERS
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#111111]">
          <div>
            <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#666666] mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-[#D7FF38] border border-[#111111]" />
              <span>
                /01 TEACHER DIRECTORY // {filteredTeachers.length}{' '}
                {filteredTeachers.length === 1 ? 'TEACHER' : 'TEACHERS'} ONLINE
              </span>
            </div>
            <h1 className="font-anton text-4xl sm:text-6xl text-[#111111] uppercase tracking-tight leading-none">
              FIND TEACHERS
            </h1>
            <p className="font-sans text-sm sm:text-base text-[#555555] mt-2.5 max-w-2xl">
              Browse verified online teachers, read student reviews, and book a free live demo class.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#F7F7F7] border border-[#111111] font-mono text-[11px] font-bold uppercase tracking-widest text-[#111111] shrink-0">
            <Users className="w-4 h-4 text-[#8655FF]" />
            <span>MODE: ONLINE_ONLY</span>
          </div>
        </div>

        {/* Search + Sort + Filter Toolbar */}
        <div className="bg-[#FFFFFF] border border-[#111111] rounded-none p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 flex items-center bg-[#F7F7F7] border border-[#111111] rounded-none px-3.5 min-h-[44px]">
              <Search className="w-4 h-4 text-[#8655FF] mr-2.5 shrink-0" />
              <input
                type="text"
                value={searchRaw}
                onChange={(e) => setSearchRaw(e.target.value)}
                placeholder="SEARCH BY SKILL OR TEACHER NAME..."
                aria-label="Search by skill or teacher name"
                className="w-full bg-transparent font-mono text-xs uppercase text-[#111111] placeholder-[#888888] outline-none"
              />
              {searchRaw && (
                <button
                  type="button"
                  onClick={() => setSearchRaw('')}
                  aria-label="Clear search"
                  className="p-1 text-[#888888] hover:text-[#111111]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#8655FF]" />
                FILTERS
              </button>

              <label htmlFor="sort-teachers" className="sr-only">
                Sort teachers
              </label>
              <select
                id="sort-teachers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111] outline-none"
              >
                <option value="recommended">SORT: RECOMMENDED</option>
                <option value="newest">SORT: NEWEST TEACHERS</option>
                <option value="rating">SORT: HIGHEST RATING</option>
                <option value="price_asc">SORT: PRICE LOW TO HIGH</option>
                <option value="price_desc">SORT: PRICE HIGH TO LOW</option>
                <option value="experience">SORT: MOST EXPERIENCED</option>
              </select>
            </div>
          </div>

          {/* Desktop Filters */}
          <div className="hidden lg:block pt-3 border-t border-[#E5E5E5]">
            <FilterControls />
          </div>

          {/* Applied Filter Chips */}
          {appliedChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E5E5E5]">
              {appliedChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D7FF38] hover:bg-[#111111] hover:text-[#FFFFFF] border border-[#111111] rounded-none font-mono text-[11px] font-bold uppercase text-[#111111] transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="font-mono text-xs font-bold uppercase tracking-widest text-[#8655FF] hover:text-[#111111] underline ml-1"
              >
                CLEAR ALL
              </button>
            </div>
          )}
        </div>

        {/* Mobile Slide-Up Filter Panel */}
        {mobileFilterOpen && (
          <div
            className="fixed inset-0 z-50 bg-[#111111]/75 flex items-end lg:hidden"
            onClick={() => setMobileFilterOpen(false)}
          >
            <div
              className="w-full bg-[#FFFFFF] border-t border-[#111111] rounded-none p-5 space-y-4 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
                <h2 className="font-anton text-xl uppercase text-[#111111]">FILTER TEACHERS</h2>
                <button type="button" onClick={() => setMobileFilterOpen(false)} aria-label="Close filters">
                  <X className="w-5 h-5 text-[#111111]" />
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
          <div className="min-h-[300px] flex items-center justify-center border border-[#E5E5E5] bg-[#F7F7F7]">
            <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] animate-spin" />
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
                    className="group bg-[#FFFFFF] border border-[#111111] rounded-none p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#8655FF] transition-colors"
                  >
                    <div className="space-y-3.5">
                      {/* Header Row */}
                      <div className="flex items-start gap-3.5">
                        <div className="p-0.5 bg-[#F7F7F7] border border-[#111111] rounded-none shrink-0">
                          <img
                            src={teacher.user.avatar}
                            alt={teacher.user.fullName}
                            className="w-16 h-16 rounded-none object-cover grayscale contrast-110 group-hover:grayscale-0 transition-all"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h2 className="font-anton text-2xl uppercase text-[#111111] truncate tracking-tight">
                              {teacher.user.fullName}
                            </h2>
                            {teacher.verificationStatus === 'Verified' && (
                              <span
                                title="Verified Teacher"
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#D7FF38] text-[#111111] border border-[#111111] rounded-none font-mono text-[10px] font-bold uppercase"
                              >
                                <ShieldCheck className="w-3 h-3" /> VERIFIED
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-xs font-bold uppercase text-[#8655FF] line-clamp-1">
                            {teacher.title}
                          </p>
                          <div className="flex items-center gap-3 font-mono text-xs text-[#666666]">
                            <span className="inline-flex items-center gap-1 text-[#111111] font-bold">
                              <Star className="w-3.5 h-3.5 fill-[#111111] text-[#111111]" />
                              {teacher.rating.toFixed(1)} ({teacher.numReviews})
                            </span>
                            <span>{teacher.experienceYears} YRS EXP</span>
                          </div>
                        </div>
                      </div>

                      {/* Badges: Demo Availability, Online, New Teacher, Skill Exchange */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-none border font-mono text-[11px] font-bold uppercase tracking-wider ${teacher.hasFreeDemo
                            ? 'bg-[#F7F7F7] text-[#111111] border-[#111111]'
                            : 'bg-[#F7F7F7] text-[#666666] border-[#E5E5E5]'
                            }`}
                        >
                          {teacher.hasFreeDemo ? 'FREE DEMO AVAILABLE' : 'DIRECT SUBSCRIPTION'}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-none bg-[#111111] border border-[#111111] font-mono text-[11px] font-bold uppercase text-[#D7FF38]">
                          <Video className="w-3 h-3" />
                          ONLINE
                        </span>
                        {(teacher.joinedRecently || teacher.numReviews === 0) && (
                          <span className="px-2 py-0.5 rounded-none bg-[#D7FF38] border border-[#111111] font-mono text-[10px] font-bold uppercase text-[#111111]">
                            NEW TEACHER
                          </span>
                        )}
                        {teacher.openToSkillExchange && (
                          <span className="px-2 py-0.5 rounded-none bg-[#8655FF] border border-[#111111] font-mono text-[10px] font-bold uppercase text-[#FFFFFF]">
                            SKILL SWAP
                          </span>
                        )}
                        {teacher.verificationStatus !== 'Verified' && (
                          <StatusPill status={teacher.verificationStatus} />
                        )}
                      </div>

                      {/* Short Biography */}
                      <p className="font-sans text-sm text-[#555555] leading-relaxed line-clamp-2">
                        {teacher.bio}
                      </p>

                      {/* Location */}
                      <p className="font-mono text-xs uppercase text-[#666666] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#8655FF] shrink-0" />
                        <span>{teacher.location}</span>
                      </p>

                      {/* Skills (max 3 + "+N more") */}
                      <div className="flex flex-wrap gap-1.5">
                        {visibleSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-1 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none font-mono text-[11px] uppercase font-bold text-[#111111]"
                          >
                            {skill}
                          </span>
                        ))}
                        {extraSkillsCount > 0 && (
                          <span className="px-2.5 py-1 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-[11px] uppercase font-bold text-[#111111]">
                            +{extraSkillsCount} MORE
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer Price & Actions */}
                    <div className="pt-3.5 border-t border-[#E5E5E5] space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="font-mono text-[11px] uppercase tracking-widest text-[#666666] block">
                            MONTHLY PLAN
                          </span>
                          <span className="font-anton text-2xl sm:text-3xl text-[#111111]">
                            {formatCurrencyINR(teacher.monthlyFee)}
                          </span>
                          <span className="font-mono text-xs text-[#666666]">/MO</span>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#666666]">
                          {formatCurrencyINR(teacher.pricePerClass)}/CLASS
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to={`/teachers/${teacher.userId}`}
                          className="inline-flex items-center justify-center py-2.5 px-3 min-h-[44px] bg-[#FFFFFF] hover:bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111] transition-colors"
                        >
                          VIEW PROFILE
                        </Link>
                        {teacher.hasFreeDemo ? (
                          <button
                            type="button"
                            onClick={() => handleBookDemoClick(teacher)}
                            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] bg-[#111111] hover:bg-[#8655FF] text-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase transition-colors"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            BOOK DEMO
                          </button>
                        ) : (
                          <Link
                            to={`/subscribe/${teacher.userId}`}
                            className="inline-flex items-center justify-center py-2.5 px-3 min-h-[44px] bg-[#8655FF] hover:bg-[#111111] text-[#FFFFFF] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase transition-colors"
                          >
                            SUBSCRIBE ↗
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
