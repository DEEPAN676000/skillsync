import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api.js';
import { Course, Category } from '../types/index.js';
import { CourseCard } from '../components/course/CourseCard.js';
import { CourseFilters } from '../components/course/CourseFilters.js';
import { Search, Compass, ChevronLeft, ChevronRight, Layers } from 'lucide-react';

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
    <div className="min-h-screen bg-[#FFFFFF] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="mb-10 pb-6 border-b border-[#111111] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="font-mono text-xs text-[#666666] tracking-widest uppercase mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-[#D7FF38] border border-[#111111]" />
              <span>/01 COURSE ARCHIVE // {totalCount} CLASSES AVAILABLE</span>
            </div>
            <h1 className="font-anton text-4xl sm:text-6xl text-[#111111] tracking-tight uppercase leading-none">
              COURSES
            </h1>
            <p className="font-sans text-sm sm:text-base text-[#555555] tracking-wide mt-2.5 max-w-2xl">
              {selectedCategoryName ? `CATEGORY // ${selectedCategoryName.toUpperCase()}` : 'Explore structured online classes across creative, music, tech, and practical disciplines.'}
            </p>
          </div>

          {/* Search Bar */}
          <div className="w-full md:w-96">
            <div className="relative flex items-center bg-[#F7F7F7] border border-[#111111] px-3 py-2.5 min-h-[46px] rounded-none">
              <Search className="w-4 h-4 text-[#8655FF] mr-2.5 shrink-0" />
              <input
                type="text"
                placeholder="SEARCH COURSES & SKILLS..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent font-mono text-xs sm:text-sm uppercase text-[#111111] outline-none placeholder-[#777777]"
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
              <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3 border border-[#E5E5E5] bg-[#F7F7F7]">
                <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] animate-spin"></div>
                <p className="font-mono text-xs uppercase font-bold text-[#111111] tracking-widest">
                  LOADING COURSES...
                </p>
              </div>
            ) : courses.length === 0 ? (
              <div className="min-h-[40vh] flex flex-col items-center justify-center p-8 bg-[#F7F7F7] border border-[#111111] text-center space-y-4">
                <span className="font-anton text-3xl text-[#111111] uppercase tracking-tight">NO COURSES FOUND</span>
                <p className="font-mono text-xs uppercase text-[#888888] tracking-widest">
                  No courses match your search criteria. Try resetting the filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 font-mono text-xs font-bold uppercase bg-[#111111] text-[#FFFFFF] border border-[#111111] hover:bg-[#8655FF] transition rounded-none"
                >
                  RESET FILTERS ↗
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
              <div className="pt-8 border-t border-[#E5E5E5] flex items-center justify-between font-mono text-xs font-bold uppercase tracking-widest">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 bg-[#FFFFFF] border border-[#111111] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#111111] hover:text-[#FFFFFF] transition rounded-none"
                >
                  ← PREVIOUS
                </button>
                <span className="px-3 py-1.5 bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111]">
                  PAGE {page} / {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 bg-[#FFFFFF] border border-[#111111] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#8655FF] hover:text-[#FFFFFF] transition rounded-none"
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
