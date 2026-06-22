import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marketplace from './components/Marketplace';
import CourseDetail from './components/CourseDetail';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import CartAndCheckout from './components/CartAndCheckout';
import AuthModal from './components/AuthModal';
import { Course, UserProfile, Order } from './types';
import { db } from './lib/supabase';
import { Heart, Search, ShoppingCart, Mail, Globe, MapPin, Phone, MessageSquare, ChevronRight, BookOpen, Star, HelpCircle, ShieldAlert, X, User, Sparkles } from 'lucide-react';

export default function App() {
  // Navigation router view
  const [currentView, setCurrentView] = useState<'home' | 'courses' | 'dashboard' | 'admin' | 'about' | 'contact'>('home');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  // Authentication profile
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  // Course Catalog lists
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Cart & Wishlist arrays
  const [cart, setCart] = useState<Course[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  // Drawers trigger states
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  // Theme control ('light' | 'dark')
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Load catalogs on mount
  useEffect(() => {
    async function loadCatalog() {
      setLoading(true);
      const list = await db.getCourses();
      setCourses(list);

      // Restore active user session from cache
      const cached = localStorage.getItem('academy_active_user');
      if (cached) {
        try {
          setUser(JSON.parse(cached));
        } catch (e) {}
      }

      setLoading(false);
    }
    loadCatalog();
  }, []);

  // Update wishlist and sessions when user logs in
  useEffect(() => {
    async function syncUserData() {
      if (user) {
        const wish = await db.getWishlist(user.id);
        setWishlistIds(wish.map(w => w.courseId));
      } else {
        setWishlistIds([]);
      }
    }
    syncUserData();
  }, [user]);

  // Synchronize CSS class with HTML tag for dark mode support
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Handle Login or registration success
  const handleAuthSuccess = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('academy_active_user', JSON.stringify(profile));
    setAuthModalOpen(false);
    // Automatically route students to portal dashboard
    if (profile.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('dashboard');
    }
  };

  // Log out
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('academy_active_user');
    setCurrentView('home');
    alert('Logged out from Academy workspace.');
  };

  // Add course item to Cart
  const handleAddToCart = (course: Course) => {
    if (cart.some(item => item.id === course.id)) return;
    setCart([...cart, course]);
    alert(`Course "${course.title}" successfully added to enrollment cart.`);
  };

  const handleRemoveFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // Toggle wishlist state
  const handleToggleWishlist = async (courseId: string) => {
    if (!user) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }

    const isAdded = await db.toggleWishlist(user.id, courseId);
    if (isAdded) {
      setWishlistIds([...wishlistIds, courseId]);
    } else {
      setWishlistIds(wishlistIds.filter(id => id !== courseId));
    }
  };

  // Directly checkout standard Item bypass
  const handleDirectBuy = (course: Course) => {
    if (!cart.some(item => item.id === course.id)) {
      setCart([...cart, course]);
    }
    setCartOpen(true);
  };

  const handleMoveToCart = (course: Course) => {
    handleAddToCart(course);
    setWishlistIds(wishlistIds.filter(id => id !== course.id));
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 flex flex-col ${
      theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Primary header bar */}
      <Navbar
        user={user}
        onNavigate={(view) => {
          setSelectedCourseId(null);
          setCurrentView(view);
        }}
        currentView={currentView}
        theme={theme}
        toggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        cartCount={cart.length}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAuth={(mode) => {
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      {/* Primary layout container with sidebar */}
      <div className="flex flex-1 flex-row overflow-hidden">
        {/* Left high-density sidebar (hidden on mobile, present on wide screens) */}
        <aside className="hidden lg:flex w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-gray-800 p-6 flex-col gap-8 shrink-0 transition-all duration-300">
          <div>
            <p className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-4">Main Menu</p>
            <nav className="space-y-1">
              <button
                onClick={() => {
                  setSelectedCourseId(null);
                  setCurrentView('home');
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                  currentView === 'home'
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 font-extrabold'
                    : 'text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <Globe className="w-4 h-4 text-blue-500" />
                <span>Home Showcase</span>
              </button>

              <button
                onClick={() => {
                  setSelectedCourseId(null);
                  setCurrentView('courses');
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                  currentView === 'courses'
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 font-extrabold'
                    : 'text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <BookOpen className="w-4 h-4 text-blue-500" />
                <span>All Courses</span>
              </button>

              {user ? (
                <button
                  onClick={() => {
                    setSelectedCourseId(null);
                    setCurrentView('dashboard');
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                    currentView === 'dashboard'
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 font-extrabold'
                      : 'text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <User className="w-4 h-4 text-blue-500" />
                  <span>My Learning Portal</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-slate-800/40 text-left cursor-pointer"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  <span>Login / Register</span>
                </button>
              )}

              <button
                onClick={() => setWishlistOpen(true)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold text-gray-600 hover:text-red-500 dark:text-gray-300 dark:hover:text-red-400 hover:bg-gray-50 dark:hover:bg-slate-800/40 text-left transition-all cursor-pointer"
              >
                <Heart className="w-4 h-4 text-red-500" />
                <span>My Wishlist ({wishlistIds.length})</span>
              </button>
            </nav>
          </div>

          <div>
            <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-4">Top Categories</p>
            <div className="space-y-2">
              <div 
                onClick={() => {
                  setSelectedCourseId(null);
                  setCurrentView('courses');
                }}
                className="flex items-center justify-between group cursor-pointer text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                <span>Web Development</span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded text-slate-400 font-bold uppercase">10+ Modules</span>
              </div>
              <div 
                onClick={() => {
                  setSelectedCourseId(null);
                  setCurrentView('courses');
                }}
                className="flex items-center justify-between group cursor-pointer text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                <span>AI & Machine Learning</span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded text-slate-400 font-bold uppercase">4+ Modules</span>
              </div>
              <div 
                onClick={() => {
                  setSelectedCourseId(null);
                  setCurrentView('courses');
                }}
                className="flex items-center justify-between group cursor-pointer text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                <span>Cyber Security</span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded text-slate-400 font-bold uppercase">2+ Modules</span>
              </div>
            </div>
          </div>

          {/* Upgrade promo card from Design HTML */}
          <div className="mt-auto p-4 bg-slate-900 border border-slate-800 rounded-2xl text-white relative overflow-hidden shadow-xl">
            <div className="relative z-10">
              <p className="text-[10px] font-bold text-blue-400 mb-1 tracking-wider uppercase">NEW FEATURES</p>
              <p className="text-xs font-bold mb-3 leading-snug">Master AI with our Pro Subscription</p>
              <button 
                onClick={() => alert("Welcome to the Code Studio Pro Suite. All sandbox tools unlocked!")}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-wider py-2 rounded-lg cursor-pointer transition-colors"
              >
                Go Pro Now
              </button>
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600 blur-[40px] opacity-25 -mr-10 -mt-10"></div>
          </div>
        </aside>

        {/* Dynamic content viewport component */}
        <div className="flex-1 flex flex-col overflow-y-auto">
          <main className="flex-grow">
            {selectedCourseId ? (
              /* Detailed Course page View */
              <CourseDetail
                courseId={selectedCourseId}
                onBack={() => setSelectedCourseId(null)}
                user={user}
                onAddToCart={handleAddToCart}
                cartItemIds={cart.map(i => i.id)}
                onDirectBuy={handleDirectBuy}
              />
            ) : (
              <>
                {currentView === 'home' && (
                  <>
                    <Hero
                      onExplore={() => {
                        setCurrentView('courses');
                      }}
                      onStartLearning={() => {
                        if (user) {
                          setCurrentView('dashboard');
                        } else {
                          setAuthModalMode('login');
                          setAuthModalOpen(true);
                        }
                      }}
                    />
                    
                    {/* Embedded featured showcase catalog */}
                    <div className="bg-slate-100 dark:bg-slate-900/40 py-12">
                      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-10">
                          <span className="text-[10px] uppercase tracking-widest font-black text-blue-600 dark:text-blue-400">Featured Curriculums</span>
                          <h3 className="text-2xl font-black mt-2">Bestseller Fast-Track Modules</h3>
                          <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">Acquire real developer competencies through high-fidelity source models and assessments.</p>
                        </div>

                        <Marketplace
                          courses={courses.slice(0, 3)}
                          onSelectCourse={(id) => {
                            setSelectedCourseId(id);
                          }}
                          cartItemIds={cart.map(i => i.id)}
                          wishlistItemIds={wishlistIds}
                          onAddToCart={handleAddToCart}
                          onToggleWishlist={handleToggleWishlist}
                        />
                      </div>
                    </div>
                  </>
                )}

                {currentView === 'courses' && (
                  <Marketplace
                    courses={courses}
                    onSelectCourse={(id) => {
                      setSelectedCourseId(id);
                    }}
                    cartItemIds={cart.map(i => i.id)}
                    wishlistItemIds={wishlistIds}
                    onAddToCart={handleAddToCart}
                    onToggleWishlist={handleToggleWishlist}
                  />
                )}

                {currentView === 'dashboard' && user && (
                  <Dashboard
                    user={user}
                    onUpdateUser={(updated) => setUser(updated)}
                    onNavigate={(v) => {
                      setSelectedCourseId(null);
                      setCurrentView(v);
                    }}
                  />
                )}

                {currentView === 'admin' && user && user.role === 'admin' && (
                  <AdminPanel
                    user={user}
                    courses={courses}
                    onCourseChange={async () => {
                      const refreshed = await db.getCourses();
                      setCourses(refreshed);
                    }}
                  />
                )}

                {currentView === 'about' && (
                  /* High quality static educational overview and values */
                  <div className="max-w-4xl mx-auto px-4 py-16 space-y-12">
                    <div className="text-center">
                      <h3 className="text-3xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent uppercase">
                        Code Studio Pro Academy Creed
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 max-w-xl mx-auto leading-relaxed">
                        Designed around ultimate craftsmanship. We reject standard rote memorization tutorials to deploy project-first, high-density structural code environments.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs leading-relaxed text-gray-600 dark:text-gray-300 font-semibold">
                      <div className="border border-gray-150 p-6 rounded-2xl bg-white dark:bg-slate-900 dark:border-gray-800 shadow-sm">
                        <h4 className="font-extrabold text-sm text-gray-950 dark:text-white mb-2 uppercase flex items-center">
                          <BookOpen className="w-4 h-4 mr-2 text-blue-500" />
                          1. Production Rigor
                        </h4>
                        We design mock environments and code schedules utilizing authentic terminal tools, modern React architectures, NextJS frameworks, and cloud configurations. Every single lesson pushes the limits.
                      </div>

                      <div className="border border-gray-150 p-6 rounded-2xl bg-white dark:bg-slate-900 dark:border-gray-800 shadow-sm">
                        <h4 className="font-extrabold text-sm text-gray-950 dark:text-white mb-2 uppercase flex items-center">
                          <Star className="w-4 h-4 mr-2 text-amber-500" />
                          2. Verified Graduations
                        </h4>
                        Alumni must score 80% or greater on strict module quiz evaluations. Dynamic cryptographically generated certificates display student records and QR identifiers on graduation.
                      </div>
                    </div>
                  </div>
                )}

                {currentView === 'contact' && (
                  /* Contact support ticket box */
                  <div className="max-w-lg mx-auto px-4 py-16">
                    <div className="bg-white border border-gray-150 p-6 sm:p-8 rounded-2xl shadow-xl dark:border-gray-850 dark:bg-slate-900 text-xs">
                      <h3 className="text-base font-extrabold text-gray-950 dark:text-white uppercase tracking-wider mb-2">Submit support Ticket</h3>
                      <p className="text-gray-400 mb-6 font-semibold">Our certified help desk corresponds within 12 business hours.</p>

                      <form onSubmit={(e) => { e.preventDefault(); alert('Helpdesk ticket logged. Thank you!'); }} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Your email address</label>
                          <input
                            type="email"
                            required
                            className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg dark:bg-slate-950 dark:border-gray-800 dark:text-white focus:outline-hidden"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Reason for inquiry</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Scholarship credential reset, volume syncs"
                            className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg dark:bg-slate-950 dark:border-gray-800 dark:text-white focus:outline-hidden"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ticket Description</label>
                          <textarea
                            rows={4}
                            required
                            className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg dark:bg-slate-950 dark:border-gray-800 dark:text-white focus:outline-hidden"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold uppercase tracking-wider"
                        >
                          Authorize Helpdesk ticket
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>

          {/* Global Interactive Footer */}
          <footer className="border-t border-gray-150 bg-white py-12 dark:border-gray-850 dark:bg-slate-950 text-xs text-gray-500 dark:text-gray-400/80 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center space-x-2.5 mb-4">
                  <span className="font-extrabold text-base bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                    Code Studio Pro Academy
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-gray-400">
                  The premier certified online curriculum terminal. Learn NextSaaS architectures, Gemini agent logics, ethical pen-testing networks and Figma tokens.
                </p>
              </div>

              <div>
                <h5 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">Enterprise Channels</h5>
                <ul className="space-y-1.5 text-[11px]">
                  <li><button onClick={() => setCurrentView('courses')} className="hover:text-blue-500 transition-colors">Course catalog</button></li>
                  <li><button onClick={() => setCurrentView('about')} className="hover:text-blue-500 transition-colors">Our methodology</button></li>
                  <li><button onClick={() => alert('Global expansion channels!')} className="hover:text-blue-500 transition-colors">Corporate Academy</button></li>
                  <li><button onClick={() => alert('Available careers on dev modules!')} className="hover:text-blue-500 transition-colors">Careers</button></li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">Resource Portal</h5>
                <ul className="space-y-1.5 text-[11px]">
                  <li><button onClick={() => alert('Public directory listing active')} className="hover:text-blue-500 transition-colors">API docs</button></li>
                  <li><button onClick={() => alert('FAQs updated')} className="hover:text-blue-500 transition-colors">Frequently Asked Questions</button></li>
                  <li><button onClick={() => alert('Help center')} className="hover:text-blue-500 transition-colors">Help Center Forum</button></li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">Compliance Legal</h5>
                <ul className="space-y-1.5 text-[11px]">
                  <li><button onClick={() => alert('Cookie policy: standard session retention')} className="hover:text-blue-500 transition-colors">Privacy Policy</button></li>
                  <li><button onClick={() => alert('Terms of Service agreement')} className="hover:text-blue-500 transition-colors">Terms & Conditions</button></li>
                  <li><button onClick={() => alert('Security audit credentials: raw logs only')} className="hover:text-blue-500 transition-colors">Security framework</button></li>
                </ul>
              </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-gray-100 dark:border-gray-850 mt-10 pt-6 text-center text-[10px] text-gray-400">
              <p>© 2026 Code Studio Pro Academy. All rights reserved. Registered certified terminal platform.</p>
            </div>
          </footer>
        </div>
      </div>

      {/* Cart Payment Drawer slider */}
      {cartOpen && (
        <CartAndCheckout
          user={user}
          cartItems={cart}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={() => setCart([])}
          onClose={() => setCartOpen(false)}
          onCheckoutComplete={() => setCurrentView('dashboard')}
        />
      )}

      {/* Saved wishlist drawer slider */}
      {wishlistOpen && (
        <>
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 animate-fade-in" onClick={() => setWishlistOpen(false)}></div>
          <div className="fixed inset-y-0 right-0 max-w-sm w-full bg-white dark:bg-slate-950 shadow-2xl p-6 z-50 flex flex-col h-full animate-in slide-in-from-right duration-250 border-l border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-center pb-4 mb-5 border-b border-gray-100 dark:border-gray-800">
              <h4 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center">
                <Heart className="w-5 h-5 mr-2 text-red-500 fill-red-500" />
                My Wishlist Inventory
              </h4>
              <button onClick={() => setWishlistOpen(false)} className="p-1 rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4">
              {wishlistIds.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-10">Your academy wishlist is currently empty.</p>
              ) : (
                courses.filter(c => wishlistIds.includes(c.id)).map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl dark:border-gray-850 bg-white dark:bg-slate-900">
                    <div className="flex items-center space-x-2.5 truncate max-w-[70%]">
                      <img src={item.thumbnail} alt="" className="w-10 h-10 rounded-md object-cover" />
                      <div className="truncate">
                        <p className="font-bold text-gray-900 dark:text-white truncate leading-none">{item.title}</p>
                        <span className="text-[9px] text-gray-400 mt-0.5 inline-block">${item.discountPrice}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleMoveToCart(item)}
                      className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[10px] font-bold"
                    >
                      Enr.
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Global verification login registration modal overlay */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
        onAuthSuccess={handleAuthSuccess}
      />

    </div>
  );
}
