import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Award, CheckCircle, Tag, Video, Star, Smile, Sparkles, ShoppingCart, User, Youtube } from 'lucide-react';
import { Course, Review, UserProfile } from '../types';
import { db } from '../lib/supabase';

interface CourseDetailProps {
  courseId: string;
  onBack: () => void;
  user: UserProfile | null;
  onAddToCart: (course: Course) => void;
  cartItemIds: string[];
  onDirectBuy: (course: Course) => void;
}

export default function CourseDetail({
  courseId,
  onBack,
  user,
  onAddToCart,
  cartItemIds,
  onDirectBuy
}: CourseDetailProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [openModuleId, setOpenModuleId] = useState<string>('');
  const [hasPurchased, setHasPurchased] = useState(false);

  // New review form states
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Video mockup playing state
  const [playingPreview, setPlayingPreview] = useState(false);

  useEffect(() => {
    async function loadData() {
      // Find course
      const all = await db.getCourses();
      const match = all.find(c => c.id === courseId);
      if (match) {
        setCourse(match);
        if (match.curriculum.length > 0) {
          setOpenModuleId(match.curriculum[0].id);
        }
        // Load reviews
        const revs = await db.getReviews(match.id);
        setReviews(revs);
      }

      // Check if user already purchased this course
      if (user) {
        const orders = await db.getOrders(user.id);
        const purchased = orders.some(o => o.courseId === courseId && o.paymentStatus === 'paid');
        setHasPurchased(purchased);
      }
    }
    loadData();
  }, [courseId, user]);

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-sm text-gray-500">Loading curriculum data...</p>
      </div>
    );
  }

  // Handle rating submission
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in with Registration or Auth menu to post a student review!');
      return;
    }
    if (newComment.trim() === '') return;

    setSubmittingReview(true);
    const review: Review = {
      id: `rev-${Date.now()}`,
      userId: user.id,
      userName: user.fullname,
      userAvatar: user.avatar,
      courseId: course.id,
      rating: newRating,
      comment: newComment,
      createdAt: new Date().toISOString()
    };

    const saved = await db.addReview(review);
    setReviews([saved, ...reviews]);
    setNewComment('');
    setSubmittingReview(false);
  };

  const isInCart = cartItemIds.includes(course.id);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Navigation back */}
      <button
        onClick={onBack}
        className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        Back to Marketplace
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Curriculum Details & Overview */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Info Header */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs dark:bg-slate-900 dark:border-gray-800">
            <span className="inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 mb-4 tracking-wider">
              {course.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
              {course.title}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-gray-500 dark:text-gray-300 leading-relaxed">
              {course.description}
            </p>

            {/* Sub attributes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 border-t border-gray-50 dark:border-gray-800 pt-4 text-xs font-semibold text-gray-500 dark:text-gray-400">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Rating</p>
                <span className="text-gray-900 dark:text-white font-extrabold mt-0.5 flex items-center">
                  {course.rating} ★
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Level</p>
                <span className="text-gray-900 dark:text-white mt-0.5">{course.level}</span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Lectures</p>
                <span className="text-gray-900 dark:text-white mt-0.5">
                  {course.curriculum.reduce((acc, currentVal) => acc + currentVal.lessons.length, 0)} Lessons
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Duration</p>
                <span className="text-gray-900 dark:text-white mt-0.5">{course.duration} value</span>
              </div>
            </div>
          </div>

          {/* Outcomes */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs dark:bg-slate-900 dark:border-gray-800">
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white mb-4 uppercase tracking-wider flex items-center">
              <CheckCircle className="w-4.5 h-4.5 mr-2 text-emerald-500" />
              What You'll Learn & Active Portfolio Outcomes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {course.learningOutcomes.map((outcome, idx) => (
                <div key={idx} className="flex items-start space-x-2 text-xs">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600 dark:text-gray-300 leading-normal">{outcome}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum with Expandable Modules */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs dark:bg-slate-900 dark:border-gray-800">
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white mb-4 uppercase tracking-wider flex items-center">
              <Video className="w-4.5 h-4.5 mr-2 text-blue-600" />
              Syllabus Curriculum Course Structure
            </h2>
            <p className="text-xs text-gray-400 mb-6">
              Preview open clips are labeled with Preview badges. Full curriculum unlocks upon enrollment.
            </p>

            <div className="space-y-3.5">
              {course.curriculum.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-xl border border-gray-100 overflow-hidden dark:border-gray-800 bg-gray-50/50 dark:bg-slate-800/30"
                >
                  {/* Module header */}
                  <button
                    onClick={() => setOpenModuleId(openModuleId === mod.id ? '' : mod.id)}
                    className="w-full flex items-center justify-between p-4 text-left font-bold text-sm text-gray-800 hover:text-blue-600 dark:text-gray-200"
                  >
                    <span>{mod.title}</span>
                    <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold uppercase">
                      {openModuleId === mod.id ? 'Collapse' : 'Expand'} ({mod.lessons.length} lessons)
                    </span>
                  </button>

                  {/* Lessons list inside block */}
                  {openModuleId === mod.id && (
                    <div className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-slate-900/40 divide-y divide-gray-100 dark:divide-slate-800">
                      {mod.lessons.map((lesson) => (
                        <div key={lesson.id} className="flex items-center justify-between p-3 text-xs leading-none">
                          <div className="flex items-center space-x-2.5 max-w-[80%]">
                            <Video className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-700 dark:text-gray-300 truncate font-medium">{lesson.title}</span>
                          </div>
                          
                          <div className="flex items-center space-x-3.5">
                            <span className="text-gray-400 text-[10px]">{lesson.duration}</span>
                            {lesson.isPreview ? (
                              <button
                                onClick={() => setPlayingPreview(true)}
                                className="px-2 py-0.5 rounded-sm bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 font-bold uppercase text-[9px] tracking-wider"
                              >
                                Preview Clip
                              </button>
                            ) : (
                              <span className="text-[9px] text-gray-400 dark:text-gray-600 uppercase font-bold tracking-widest leading-none">
                                Locked
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Instructor profile detailed section */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs dark:bg-slate-900 dark:border-gray-800">
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white mb-4 uppercase tracking-wider flex items-center">
              <User className="w-4.5 h-4.5 mr-2 text-indigo-500" />
              Academic Instructor Bio
            </h2>
            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-5">
              <img
                src={course.instructorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                alt={course.instructorName}
                className="w-20 h-20 rounded-2xl object-cover ring-2 ring-blue-500/10"
              />
              <div className="text-center sm:text-left">
                <h3 className="text-base font-bold text-gray-900 dark:text-white leading-tight">
                  {course.instructorName}
                </h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-bold tracking-tight mt-0.5">
                  {course.instructorExp || 'Senior Engineering Lecturer'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-300 mt-2.5 leading-relaxed">
                  Passionate educator with years of industry-honed engineering experience. Designs curriculums around core development outputs using verified production systems and scalable stacks.
                </p>
              </div>
            </div>
          </div>

          {/* Reviews List & Comment block */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs dark:bg-slate-900 dark:border-gray-800">
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white mb-6 uppercase tracking-wider flex items-center">
              <Star className="w-4.5 h-4.5 mr-2 text-amber-500 fill-amber-500" />
              Student Feedback Ratings ({reviews.length})
            </h2>

            {/* Leave dynamic review form */}
            {user ? (
              <form onSubmit={handleAddReview} className="mb-8 border-b border-gray-100 dark:border-gray-800 pb-6">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3.5">Submit Your Review</h4>
                
                <div className="flex items-center space-x-2.5 mb-3.5">
                  <span className="text-xs text-gray-600 dark:text-gray-300 font-semibold leading-none">Your Star Rating:</span>
                  <div className="flex text-amber-500 space-x-1">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setNewRating(val)}
                        className="p-0.5 hover:scale-110 transition cursor-pointer"
                        title={`${val} Stars`}
                      >
                        <Star className={`w-5 h-5 ${newRating >= val ? 'fill-amber-500 text-amber-500' : 'text-gray-200 dark:text-gray-700'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3 items-start">
                  <textarea
                    rows={2}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write your honest comments regarding this module syllabus..."
                    required
                    className="flex-1 text-xs border border-gray-200 bg-white p-3.5 rounded-lg dark:border-gray-800 dark:bg-slate-950 dark:text-white focus:outline-hidden text-gray-850"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-xs font-bold transition flex-shrink-0 cursor-pointer"
                  >
                    Post 
                  </button>
                </div>
              </form>
            ) : (
              <div className="mb-6 p-4 rounded-xl bg-gray-50 border border-gray-100 text-center dark:bg-slate-950 dark:border-gray-850">
                <p className="text-xs text-gray-500">
                  Please log in through the top header to write reviews and track progress!
                </p>
              </div>
            )}

            {/* List items */}
            {reviews.length === 0 ? (
              <p className="text-xs text-gray-400 text-center">Be the first to leave a verified rating feedback for this course module!</p>
            ) : (
              <div className="space-y-4 divide-y divide-gray-100 dark:divide-gray-850">
                {reviews.map((rev, idx) => (
                  <div key={rev.id} className={`${idx > 0 ? 'pt-4' : ''} text-xs`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={rev.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                          alt={rev.userName}
                          className="w-7 h-7 rounded-sm object-cover"
                        />
                        <div>
                          <p className="font-bold text-gray-800 dark:text-gray-200">{rev.userName}</p>
                          <div className="flex text-amber-500 mt-0.5">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-currentColor text-amber-500" />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="mt-2 text-gray-600 dark:text-gray-300 leading-normal pl-9">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Checkout Banner Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 border border-gray-150 rounded-2xl bg-white overflow-hidden shadow-xl dark:border-slate-800 dark:bg-slate-950">
            {/* Thumbnail Video Banner placeholder */}
            <div className="relative h-44 bg-slate-900 group">
              {playingPreview ? (
                <div className="absolute inset-0">
                  <iframe
                    src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                    title="Course Preview"
                    className="w-full h-full"
                    allow="autoplay"
                  />
                  <button
                    onClick={() => setPlayingPreview(false)}
                    className="absolute top-2 right-2 px-2 py-0.5 rounded-sm bg-black/60 text-white text-[10px] font-bold uppercase z-20"
                  >
                    Close Video
                  </button>
                </div>
              ) : (
                <>
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover opacity-80"
                    referrerPolicy="no-referrer"
                  />
                  {/* Play circle trigger */}
                  <div
                    onClick={() => setPlayingPreview(true)}
                    className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer bg-black/30 group-hover:bg-black/50 transition-colors"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-blue-600 shadow-xl scale-95 group-hover:scale-105 transition-all">
                      <Video className="w-6 h-6 fill-blue-600 text-blue-600" />
                    </div>
                    <span className="text-[11px] font-black uppercase text-white mt-2.5 tracking-wider">
                      Watch Video Demo
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Bottom info section */}
            <div className="p-5 space-y-4">
              
              {/* Promo tag */}
              <div className="flex items-center justify-between text-xs font-black uppercase bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 p-2.5 rounded-lg border border-blue-100 dark:border-blue-900">
                <span className="flex items-center">
                  <Tag className="w-3.5 h-3.5 mr-1.5" />
                  Code Studio Scholarship tier
                </span>
                <span>Active 85% Off</span>
              </div>

              {/* Pricing breakdown */}
              <div className="pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">
                    ${course.discountPrice}
                  </span>
                  {course.price > course.discountPrice && (
                    <span className="text-sm text-gray-400 font-bold line-through">
                      ${course.price}
                    </span>
                  )}
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md">
                    Save {(100 - (course.discountPrice / course.price) * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Full terminal access & certified outputs included</p>
              </div>

              {/* Requirements summary listing */}
              <div className="space-y-2 text-xs">
                <p className="font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-widest text-[10px]">What is needed:</p>
                {course.requirements.map((req, i) => (
                  <p key={i} className="text-xs text-gray-500 dark:text-gray-400 flex items-start">
                    <span className="text-blue-500 mr-2 font-bold">•</span>
                    {req}
                  </p>
                ))}
              </div>

              {/* Main action block */}
              <div className="space-y-2 pt-4">
                {hasPurchased ? (
                  <span className="block w-full text-center px-4 py-3 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900 leading-normal">
                    ✓ You own this module. Access it inside your Student Portal!
                  </span>
                ) : (
                  <>
                    {/* Add to Cart check */}
                    {isInCart ? (
                      <span className="block w-full text-center py-2.5 text-xs font-bold text-gray-500 bg-gray-50 border border-gray-200 rounded-xl">
                        Course added in Shopping Cart
                      </span>
                    ) : (
                      <button
                        id="details-add-to-cart"
                        onClick={() => onAddToCart(course)}
                        className="w-full inline-flex items-center justify-center px-4 py-3 rounded-xl bg-blue-600 text-white font-extrabold hover:bg-blue-700 text-xs shadow-xs-blue transition active:scale-95 cursor-pointer"
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Add To Cart
                      </button>
                    )}

                    {/* Direct Buy */}
                    <button
                      id="details-direct-buy"
                      onClick={() => onDirectBuy(course)}
                      className="w-full inline-flex items-center justify-center px-4 py-3 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-900 dark:hover:bg-blue-950/20 font-extrabold text-xs transition active:scale-95 cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </>
                )}
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
