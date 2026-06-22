import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, BookOpen, Star, Clock, User, Heart, ShoppingCart, Tag, Sparkles } from 'lucide-react';
import { Course, CategoryType } from '../types';

interface MarketplaceProps {
  courses: Course[];
  onSelectCourse: (id: string) => void;
  cartItemIds: string[];
  wishlistItemIds: string[];
  onAddToCart: (course: Course) => void;
  onToggleWishlist: (courseId: string) => void;
}

const CATEGORIES: CategoryType[] = [
  'Web Development',
  'Frontend Development',
  'Backend Development',
  'Full Stack Development',
  'React Development',
  'Node.js Development',
  'Flutter Development',
  'Android Development',
  'AI & Machine Learning',
  'Data Science',
  'Cyber Security',
  'Ethical Hacking',
  'Cloud Computing',
  'DevOps',
  'UI UX Design'
];

export default function Marketplace({
  courses,
  onSelectCourse,
  cartItemIds,
  wishlistItemIds,
  onAddToCart,
  onToggleWishlist
}: MarketplaceProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'All'>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'>('All');
  const [maxPrice, setMaxPrice] = useState<number>(250);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'price-low' | 'price-high' | 'title'>('popular');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filter & Search Logic
  const filteredCourses = useMemo(() => {
    let result = [...courses];

    // Text search
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        c =>
          c.title.toLowerCase().includes(term) ||
          c.instructorName.toLowerCase().includes(term) ||
          c.description.toLowerCase().includes(term)
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      result = result.filter(c => c.category === selectedCategory);
    }

    // Difficulty level filter
    if (selectedLevel !== 'All') {
      result = result.filter(c => c.level === selectedLevel);
    }

    // Price filter
    result = result.filter(c => c.discountPrice <= maxPrice);

    // Rating filter
    if (minRating > 0) {
      result = result.filter(c => c.rating >= minRating);
    }

    // Sorter logic
    result.sort((a, b) => {
      if (sortBy === 'popular') return b.studentCount - a.studentCount;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price-low') return a.discountPrice - b.discountPrice;
      if (sortBy === 'price-high') return b.discountPrice - a.discountPrice;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

    return result;
  }, [courses, searchTerm, selectedCategory, selectedLevel, maxPrice, minRating, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-100 dark:border-gray-800 pb-6 mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center">
            <BookOpen className="w-6 h-6 mr-2.5 text-blue-600 dark:text-blue-400" />
            Academy Course Marketplace
          </h2>
          <p className="text-sm text-gray-400 dark:text-gray-400 mt-1">
            Browse through {courses.length} specialized coding modules crafted by top-tier engineering leads.
          </p>
        </div>

        {/* Real-time search element */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <input
              id="search-input-field"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Title, Instructor, Stack..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-800"
            />
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-gray-400" />
          </div>

          <button
            id="mobile-filters-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-700 hover:text-blue-600 text-sm font-semibold dark:bg-slate-800 dark:border-gray-700 dark:text-gray-200 cursor-pointer lg:hidden"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>
      </div>

      {/* Category Pills Navigation */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-8 scrollbar-thin scrollbar-thumb-gray-200">
        <button
          onClick={() => setSelectedCategory('All')}
          id="category-pill-all"
          className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-150 ${
            selectedCategory === 'All'
              ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/10'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-slate-700'
          }`}
        >
          All Tech Branches
        </button>
        {CATEGORIES.map((cat, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedCategory(cat)}
            id={`category-pill-${idx}`}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-150 ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/10'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="lg:grid lg:grid-cols-4 lg:gap-8 items-start">
        
        {/* Sidebar Filters (Hidden on small, sticky on wide) */}
        <aside className={`${sidebarOpen ? 'block' : 'hidden'} lg:block lg:sticky lg:top-24 border border-gray-100 dark:border-gray-800 bg-white dark:bg-slate-900 rounded-xl p-5 shadow-xs mb-8 lg:mb-0`}>
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-3 mb-4">
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider flex items-center">
              <SlidersHorizontal className="w-4 h-4 mr-2 text-blue-600" />
              Advanced Filters
            </h3>
            {sidebarOpen && (
              <button onClick={() => setSidebarOpen(false)} className="text-xs text-gray-400 hover:text-red-500 lg:hidden">
                Close
              </button>
            )}
          </div>

          {/* Level Option */}
          <div className="mb-5">
            <label className="block text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest mb-2.5">Course Level</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as any)}
              className="w-full text-xs bg-gray-50 border border-gray-200 rounded-md p-2 text-gray-800 dark:bg-slate-800 dark:border-gray-700 dark:text-white focus:outline-hidden"
            >
              <option value="All">All Expertise Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="All Levels">All Levels</option>
            </select>
          </div>

          {/* Rating Option */}
          <div className="mb-5">
            <label className="block text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest mb-2.5">Minimum Rating</label>
            <div className="space-y-2">
              {[4.8, 4.5, 4.0, 0].map((star, idx) => (
                <label key={idx} className="flex items-center space-x-2.5 cursor-pointer group">
                  <input
                    type="radio"
                    name="min-rating"
                    checked={minRating === star}
                    onChange={() => setMinRating(star)}
                    className="h-3.5 w-3.5 rounded-full text-blue-600 border-gray-200"
                  />
                  <span className="text-xs text-gray-600 dark:text-gray-300 group-hover:text-blue-500 flex items-center">
                    {star === 0 ? 'Any Rating' : `${star} ★ and above`}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Max Price filter */}
          <div className="mb-5">
            <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
              <span>Max Price Limit</span>
              <span className="text-blue-600 dark:text-blue-400 font-extrabold text-sm">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="10"
              max="250"
              step="5"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="w-full accent-blue-600 dark:accent-blue-400"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1.5 font-bold">
              <span>$10</span>
              <span>$250</span>
            </div>
          </div>

          {/* Sorting */}
          <div className="mb-5 border-t border-gray-100 dark:border-gray-800 pt-4">
            <label className="block text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest mb-2.5">Sort Sequences</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full text-xs bg-gray-50 border border-gray-200 rounded-md p-2 text-gray-800 dark:bg-slate-800 dark:border-gray-700 dark:text-white focus:outline-hidden"
            >
              <option value="popular">Most Students (Popular)</option>
              <option value="rating">Highest Quality Ratings</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="title">Alphabetical Order</option>
            </select>
          </div>

          {/* Reset button */}
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSelectedLevel('All');
              setMaxPrice(250);
              setMinRating(0);
              setSortBy('popular');
              setSearchTerm('');
            }}
            className="w-full text-center text-xs font-semibold py-2 rounded-md bg-gray-50 border border-gray-200/60 hover:bg-gray-100 text-gray-700 dark:bg-slate-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-slate-700 transition"
          >
            Reset Filters
          </button>
        </aside>

        {/* Course Card Grid results */}
        <div className="lg:col-span-3">
          {filteredCourses.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl bg-gray-55/10">
              <Search className="w-10 h-10 text-gray-300 mb-3 animate-pulse" />
              <h4 className="text-base font-bold text-gray-800 dark:text-gray-200">No results found for current filters</h4>
              <p className="text-xs text-gray-400 text-center mt-1 max-w-sm">
                Try revising your text term or expanding the maximum budget range to see matching courses.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => {
                const isItemInCart = cartItemIds.includes(course.id);
                const isItemWishlisted = wishlistItemIds.includes(course.id);

                return (
                  <div
                    key={course.id}
                    id={`course-card-${course.id}`}
                    className="relative flex flex-col h-full rounded-2xl border border-gray-150 bg-white overflow-hidden shadow-xs hover:shadow-[0_15px_30px_rgba(37,99,235,0.08)] hover:-translate-y-1.5 transition-all duration-300 dark:border-slate-850 dark:bg-slate-900 group"
                  >
                    
                    {/* Bestseller banner */}
                    {course.bestseller && (
                      <span className="absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950 uppercase tracking-widest shadow-md">
                        <Sparkles className="w-2.5 h-2.5 mr-1 text-slate-950 animate-spin" />
                        Bestseller
                      </span>
                    )}

                    {/* Wishlist Float heart icon */}
                    <button
                      id={`wishlist-btn-${course.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(course.id);
                      }}
                      className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-xs border border-gray-100 text-gray-400 hover:text-red-500 hover:scale-110 shadow-md transition-all dark:bg-slate-850/80 dark:border-gray-800"
                    >
                      <Heart className={`w-4 h-4 ${isItemWishlisted ? 'fill-red-500 text-red-500 scale-105' : ''}`} />
                    </button>

                    {/* Image Preview - Clickable to Detail page */}
                    <div 
                      className="relative h-44 overflow-hidden bg-slate-100 cursor-pointer"
                      onClick={() => onSelectCourse(course.id)}
                    >
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      {/* Gradient bottom overlay */}
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/40 text-transparent"></div>
                    </div>

                    {/* Info */}
                    <div className="flex flex-col flex-1 p-4">
                      
                      {/* Category and Level info */}
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
                        <span className="truncate max-w-[150px]">{course.category}</span>
                        <span className="bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-sm lowercase font-semibold text-gray-500 dark:text-gray-400">
                          {course.level}
                        </span>
                      </div>

                      {/* Title click leading to details page */}
                      <h4 
                        onClick={() => onSelectCourse(course.id)}
                        className="text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors cursor-pointer dark:text-white line-clamp-2 h-10 mt-1"
                      >
                        {course.title}
                      </h4>

                      {/* Instructor subline */}
                      <div className="flex items-center space-x-2 mt-2.5">
                        <img 
                          src={course.instructorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} 
                          alt={course.instructorName}
                          className="w-5.5 h-5.5 rounded-full object-cover"
                        />
                        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate">{course.instructorName}</span>
                      </div>

                      {/* Multi-Stars and reviews */}
                      <div className="flex items-center space-x-1.5 mt-3 text-xs">
                        <span className="font-extrabold text-amber-600 dark:text-amber-400">{course.rating}</span>
                        <div className="flex text-amber-500">
                          <Star className="w-3 h-3 fill-currentColor text-amber-500" />
                        </div>
                        <span className="text-gray-400 text-[10px]">({course.studentCount.toLocaleString()} grads)</span>
                      </div>

                      {/* Duration */}
                      <div className="flex items-center text-[10px] text-gray-400 dark:text-gray-500 space-x-3.5 mt-2 border-b border-gray-50 dark:border-gray-950 pb-3">
                        <span className="flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-1" />
                          {course.duration} value
                        </span>
                      </div>

                      {/* Prices and action controls */}
                      <div className="flex items-center justify-between mt-auto pt-3">
                        <div>
                          <div className="flex items-baseline space-x-1.5">
                            <span className="text-base font-black text-gray-900 dark:text-white">${course.discountPrice}</span>
                            {course.price > course.discountPrice && (
                              <span className="text-xs text-gray-400 font-medium line-through">${course.price}</span>
                            )}
                          </div>
                        </div>

                        {/* Cart CTA */}
                        {isItemInCart ? (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-1 rounded-md border border-emerald-200">
                            In Cart
                          </span>
                        ) : (
                          <button
                            id={`add-to-cart-btn-${course.id}`}
                            onClick={() => onAddToCart(course)}
                            className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition active:scale-95 cursor-pointer"
                          >
                            <ShoppingCart className="w-3 h-3 mr-1" />
                            Enroll
                          </button>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
