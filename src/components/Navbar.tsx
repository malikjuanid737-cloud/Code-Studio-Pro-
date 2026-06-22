import React, { useState } from 'react';
import { Search, ShoppingCart, Heart, Sun, Moon, LogIn, LogOut, Shield, User, Menu, X, BookOpen } from 'lucide-react';
import { UserProfile, Course } from '../types';

interface NavbarProps {
  user: UserProfile | null;
  onNavigate: (view: 'home' | 'courses' | 'categories' | 'pricing' | 'about' | 'contact' | 'dashboard' | 'admin') => void;
  currentView: string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
}

export default function Navbar({
  user,
  onNavigate,
  currentView,
  theme,
  toggleTheme,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const Logo = () => (
    <div 
      className="flex items-center space-x-3 cursor-pointer group"
      onClick={() => onNavigate('home')}
    >
      <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-700 shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all duration-300 group-hover:scale-105">
        {/* Glowing aura */}
        <div className="absolute inset-0 rounded-xl bg-blue-400 blur-md opacity-20 group-hover:opacity-40 transition-opacity"></div>
        {/* Custom SVG combining processor chip, brackets, and bulb */}
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Processor pins */}
          <rect x="4" y="4" width="16" height="16" rx="2" strokeWidth="2" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
          {/* Bulb filaments inside */}
          <circle cx="12" cy="11" r="3" className="stroke-blue-200 fill-blue-500/10 animate-pulse" />
          {/* Bracket symbols */}
          <path d="M10 11.5l-1.5.5 1.5.5" strokeWidth="1.5" />
          <path d="M14 11.5l1.5.5-1.5.5" strokeWidth="1.5" />
          {/* Bulb stem/thread */}
          <path d="M11 14h2M11.5 15.5h1" strokeWidth="1.5" />
        </svg>
      </div>
      <div>
        <div className="flex items-center">
          <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-300">
            Code Studio Pro
          </span>
        </div>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400 -mt-1">
          Academy
        </div>
      </div>
    </div>
  );

  const navLinks = [
    { label: 'Home', view: 'home' as const },
    { label: 'Courses', view: 'courses' as const },
    { label: 'Categories', view: 'courses' as const }, // Toggles marketplace filter state
    { label: 'About', view: 'about' as const },
    { label: 'Contact', view: 'contact' as const },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-200/80 bg-white/80 backdrop-blur-md dark:border-gray-800/80 dark:bg-slate-900/80 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Left: Logo */}
          <div className="flex-shrink-0">
            <Logo />
          </div>

          {/* Center: Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link, idx) => (
              <button
                key={idx}
                id={`nav-${link.label.toLowerCase()}`}
                onClick={() => {
                  onNavigate(link.view);
                }}
                className={`relative px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  currentView === link.view
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-slate-800/40'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center space-x-2">
            
            {/* Theme Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-slate-800 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* Wishlist Icon */}
            <button
              id="wishlist-toggle-btn"
              onClick={onOpenWishlist}
              className="relative p-2 rounded-lg text-gray-500 hover:text-red-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-slate-800 transition-colors"
              title="My Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Icon */}
            <button
              id="cart-toggle-btn"
              onClick={onOpenCart}
              className="relative p-2 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-slate-800 transition-colors"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Separation boundary */}
            <span className="h-6 w-px bg-gray-200 dark:bg-gray-700 hidden sm:inline-block"></span>

            {/* User Profile / Login Panel */}
            <div className="relative">
              {user ? (
                <div className="flex items-center space-x-1.5">
                  <button
                    id="profile-dropdown-trigger"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-2 p-1 rounded-lg border border-gray-200/60 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-slate-800 transition-all"
                  >
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                      alt={user.fullname}
                      className="w-7 h-7 rounded-md object-cover ring-1 ring-blue-500/30"
                    />
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 hidden lg:inline-block max-w-[100px] truncate">
                      {user.username}
                    </span>
                  </button>

                  {/* Profile Dropdown panel */}
                  {dropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)}></div>
                      <div className="absolute right-0 mt-12 w-56 z-50 rounded-xl border border-gray-100 bg-white p-2 shadow-xl dark:border-gray-800 dark:bg-slate-800 animate-in fade-in slide-in-from-top-2 duration-150">
                        <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700 mb-1">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Signed in as</p>
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{user.fullname}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                          <span className={`inline-flex items-center px-2 py-0.5 mt-1.5 rounded-full text-[10px] font-bold ${
                            user.role === 'admin' 
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' 
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400'
                          }`}>
                            {user.role === 'admin' ? 'Academy Admin' : 'Learner'}
                          </span>
                        </div>

                        <button
                          id="dropdown-dashboard-btn"
                          onClick={() => {
                            onNavigate('dashboard');
                            setDropdownOpen(false);
                          }}
                          className="flex w-full items-center px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-slate-700/60"
                        >
                          <BookOpen className="w-4 h-4 mr-2.5 text-gray-400" />
                          My Learning Portal
                        </button>

                        {user.role === 'admin' && (
                          <button
                            id="dropdown-admin-btn"
                            onClick={() => {
                              onNavigate('admin');
                              setDropdownOpen(false);
                            }}
                            className="flex w-full items-center px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-slate-700/60"
                          >
                            <Shield className="w-4 h-4 mr-2.5 text-blue-500" />
                            Admin Console
                          </button>
                        )}

                        <hr className="my-1 border-gray-100 dark:border-gray-700" />

                        <button
                          id="dropdown-logout-btn"
                          onClick={() => {
                            onLogout();
                            setDropdownOpen(false);
                          }}
                          className="flex w-full items-center px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 font-medium"
                        >
                          <LogOut className="w-4 h-4 mr-2.5" />
                          Log Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-1.5">
                  <button
                    id="init-login-btn"
                    onClick={() => onOpenAuth('login')}
                    className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-blue-600 transition-colors"
                  >
                    Log In
                  </button>
                  <button
                    id="init-register-btn"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg shadow-sm transition-all shadow-blue-500/10 active:scale-95"
                  >
                    <LogIn className="w-3.5 h-3.5 mr-1.5" />
                    Register
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu trigger */}
            <button
              id="mobile-menu-trigger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile drawer block */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 dark:border-gray-800 dark:bg-slate-900 duration-150 animate-in fade-in duration-200">
          <div className="space-y-1.5">
            {navLinks.map((link, idx) => (
              <button
                key={idx}
                onClick={() => {
                  onNavigate(link.view);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center px-3 py-2 text-sm font-semibold rounded-lg ${
                  currentView === link.view
                    ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/20'
                    : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-slate-800/60'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
