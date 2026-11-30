import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api.js';
import { Course, Category } from '../types/index.js';
import { CourseCard } from '../components/course/CourseCard.js';
import { CourseFilters } from '../components/course/CourseFilters.js';
import { Search, Compass, ChevronLeft, ChevronRight, Sparkles, Palette, Layers } from 'lucide-react';
import { BubbleText } from '../components/common/BubbleText.js';

export const ExploreCoursesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state initialized from URL
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || 'all');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get('/categories');
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 9,
        sort,
      };

      if (search) params.search = search;
      if (category) params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (difficulty && difficulty !== 'all') params.difficulty = difficulty;
      if (rating) params.rating = rating;

      const res = await API.get('/courses', { params });
      if (res.data.success) {
        setCourses(res.data.data);
        setTotalPages(res.data.pagination.pages);
        setTotalCount(res.data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch courses', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [search, category, minPrice, maxPrice, difficulty, rating, sort, page]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setDifficulty('all');
    setRating('');
    setSort('popular');
    setPage(1);
    setSearchParams({});
  };

  const selectedCategoryName = categories.find((c) => c._id === category)?.name;

  return (
    <div className="min-h-screen bg-cream py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="mb-10 pb-6 border-b-2 border-ink/20 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-mustard text-ink font-mono text-xs font-bold uppercase tracking-widest border border-ink shadow-brutal-sm mb-2">
              <Palette className="w-3.5 h-3.5 text-burgundy" /> THE GALLERY // {totalCount} CLASSES AVAILABLE
            </div>
            <h1 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
              THE GALLERY
            </h1>
            <p className="font-sans text-xs sm:text-sm text-ink/70 tracking-wide mt-1.5">
              {selectedCategoryName ? `CATEGORY // ${selectedCategoryName.toUpperCase()}` : 'Explore hands-on crafts, music masterclasses, and creative disciplines.'}
            </p>
          </div>

          {/* Search Bar */}
          <div className="w-full md:w-80">
            <div className="relative flex items-center bg-softwhite border-2 border-ink shadow-brutal p-1.5 rounded-xl">
              <Search className="w-4 h-4 text-ink ml-2 mr-1" />
              <input
                type="text"
                placeholder="Search classes & skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent font-sans text-xs font-medium text-ink outline-none placeholder-ink/40"
              />
            </div>
          </div>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Filter Column */}
          <div className="lg:col-span-1">
            <CourseFilters
              categories={categories}
              selectedCategory={category}
              onSelectCategory={(id) => {
                setCategory(id);
                setPage(1);
              }}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onMinPriceChange={setMinPrice}
              onMaxPriceChange={setMaxPrice}
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
              rating={rating}
              onRatingChange={setRating}
              sort={sort}
              onSortChange={setSort}
              onReset={handleResetFilters}
            />
          </div>

          {/* Right Column: Course Cards */}
          <div className="lg:col-span-3 space-y-6">
            {loading ? (
              <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 border-4 border-charcoal border-t-acid animate-spin"></div>
                <p className="font-mono text-xs uppercase font-bold text-charcoal tracking-wider">
                  LOADING COURSES...
                </p>
              </div>
            ) : courses.length === 0 ? (
              <div className="min-h-[40vh] flex flex-col items-center justify-center p-8 bg-gallery-canvas border-2 border-charcoal shadow-brutal text-center space-y-3">
                <span className="font-graffiti text-3xl text-tangerine">NO COURSES FOUND</span>
                <p className="font-mono text-xs uppercase text-charcoal/70">
                  No courses match your search criteria. Try resetting the filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 font-mono text-xs font-bold uppercase bg-acid text-charcoal border border-charcoal shadow-brutal-sm"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <CourseCard key={course._id} course={course} />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pt-8 border-t-2 border-charcoal/20 flex items-center justify-between font-mono text-xs font-bold">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 bg-gallery-canvas border-2 border-charcoal shadow-brutal-sm disabled:opacity-30 disabled:cursor-not-allowed hover:bg-acid transition"
                >
                  ← PREVIOUS
                </button>
                <span className="px-3 py-1 bg-gallery-mat border border-charcoal">
                  PAGE {page} OF {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 bg-gallery-canvas border-2 border-charcoal shadow-brutal-sm disabled:opacity-30 disabled:cursor-not-allowed hover:bg-acid transition"
                >
                  NEXT →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
