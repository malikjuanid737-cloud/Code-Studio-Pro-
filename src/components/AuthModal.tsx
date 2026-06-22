import React, { useState } from 'react';
import { Mail, Lock, User, Phone, CheckCircle, Eye, EyeOff, Sparkles, X, Github, Chrome, KeyRound } from 'lucide-react';
import { UserProfile } from '../types';
import { db } from '../lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode: 'login' | 'register';
  onAuthSuccess: (profile: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, initialMode, onAuthSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'otp'>('login');
  
  // Login Field States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Register Fields
  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);

  // OTP field
  const [otpCode, setOtpCode] = useState('');

  // Auxiliary states
  const [pendingUserReg, setPendingUserReg] = useState<any | null>(null);

  if (!isOpen) return null;

  // Initialize state based on trigger mode
  React.useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  // Evaluate Password Strength
  const getPasswordStrength = (pass: string) => {
    if (pass.length === 0) return { score: 0, label: 'Unset', color: 'bg-gray-100' };
    if (pass.length < 5) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (pass.length < 8) return { score: 2, label: 'Moderate', color: 'bg-amber-400' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(regPassword);

  // Handle local authenticate Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmail === '' || loginPassword === '') return;

    // Retrieve from our db profiles directory
    const profiles = await db.getUsersAdminList();
    const match = profiles.find(p => p.email === loginEmail);

    if (match) {
      if (match.banned) {
        alert('This user profile is currently banned by the Academy Administrators.');
        return;
      }
      onAuthSuccess(match);
      onClose();
    } else {
      // Direct registration on password
      const newProfile: UserProfile = {
        id: `user-${Date.now()}`,
        fullname: loginEmail.split('@')[0],
        username: loginEmail.split('@')[0],
        email: loginEmail,
        role: 'student',
        created_at: new Date().toISOString()
      };
      const saved = await db.saveProfile(newProfile);
      onAuthSuccess(saved);
      onClose();
    }
  };

  // Register form triggers OTP mode
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword !== confirmPassword) {
      alert('Passwords do not match! Review confirmation.');
      return;
    }
    if (!termsAccepted) {
      alert('You must accept terms & conditions to learn at Code Studio Pro!');
      return;
    }

    const regData = {
      fullname,
      username: username ? username.toLowerCase() : regEmail.split('@')[0],
      email: regEmail,
      phone,
      regPassword
    };

    setPendingUserReg(regData);
    setMode('otp');
  };

  // Confirm Verification code OTP
  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUserReg) return;

    // Create Profile dynamically
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      fullname: pendingUserReg.fullname,
      username: pendingUserReg.username,
      email: pendingUserReg.email,
      phone: pendingUserReg.phone,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      role: 'student',
      created_at: new Date().toISOString()
    };

    const saved = await db.saveProfile(profile);
    onAuthSuccess(saved);
    onClose();
    alert('Welcome aboard! Account verified and logged in.');
  };

  // Admin and Guest testers helper bypass
  const handleQuickAdminLogin = async () => {
    // Force set Admin profile
    const profiles = await db.getUsersAdminList();
    const adminMatch = profiles.find(p => p.role === 'admin') || {
      id: 'admin-user-id',
      fullname: 'Chief Academic Admin',
      username: 'admin',
      email: 'admin@codestudio.pro',
      phone: '+923001234567',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
      role: 'admin',
      created_at: new Date().toISOString()
    };
    onAuthSuccess(adminMatch as UserProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 text-xs font-semibold">
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose}></div>

      {/* Main card box */}
      <div className="relative bg-white dark:bg-slate-950 max-w-sm w-full p-6 sm:p-7 rounded-2xl border border-gray-150 shadow-2xl z-20 dark:border-gray-800 animate-in zoom-in-95 duration-150">
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 p-1 hover:bg-gray-100 text-gray-400 rounded-lg dark:hover:bg-slate-800 cursor-pointer">
          <X className="w-4.5 h-4.5" />
        </button>

        {mode === 'login' && (
          /* Login Dialog */
          <div>
            <div className="text-center mb-6">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white leading-none uppercase tracking-wider">Access My Account</h3>
              <p className="text-[10px] text-gray-400 mt-1">Ready to resume your certified class tracks?</p>
            </div>

            {/* Quick Guest Admin login banner */}
            <button
              id="admin-bypass-btn"
              onClick={handleQuickAdminLogin}
              className="w-full flex items-center justify-center px-4 py-2 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold rounded-lg mb-4 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 mr-2" />
              Developer Guest: Use Admin Bypass
            </button>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    placeholder="learner@codestudio.pro"
                    className="w-full text-xs pl-8 pr-3 py-2 border border-gray-200 bg-white rounded-lg focus:outline-hidden dark:bg-slate-950 dark:border-gray-800 text-gray-900 dark:text-white"
                  />
                  <Mail className="absolute left-2.5 top-2.5 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full text-xs pl-8 pr-8 py-2 border border-gray-200 bg-white rounded-lg focus:outline-hidden dark:bg-slate-950 dark:border-gray-800 text-gray-900 dark:text-white"
                  />
                  <Lock className="absolute left-2.5 top-2.5 w-4 h-4 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded-sm"
                  />
                  <span className="text-[10px] font-semibold text-gray-500">Remember Account</span>
                </label>
                <button
                  type="button"
                  onClick={() => alert('Sending dynamic token reset link directly to email endpoint...') }
                  className="text-[10px] text-blue-600 hover:underline dark:text-blue-400 font-bold"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition duration-150 cursor-pointer"
              >
                Log In
              </button>
            </form>

            {/* SSO buttons Mockups */}
            <div className="mt-5 border-t border-gray-100 dark:border-gray-850 pt-5 space-y-2">
              <p className="text-[10px] text-gray-400 text-center font-bold uppercase tracking-wider mb-2">Or continue with third-party keys</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => alert('Starting secure OAuth with standard Google auth parameters...')}
                  className="flex items-center justify-center p-2 border border-gray-200 hover:bg-gray-50 rounded-lg dark:border-gray-800 dark:hover:bg-slate-900 font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                >
                  <Chrome className="w-4 h-4 mr-2 text-red-500" />
                  Google
                </button>
                <button
                  onClick={() => alert('Starting GitHub authorization parameters...')}
                  className="flex items-center justify-center p-2 border border-gray-200 hover:bg-gray-50 rounded-lg dark:border-gray-800 dark:hover:bg-slate-900 font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                >
                  <Github className="w-4 h-4 mr-2 text-gray-900 dark:text-white" />
                  GitHub
                </button>
              </div>
            </div>

            <p className="text-[10px] text-gray-400 text-center mt-6">
              New to Code Studio?{' '}
              <button onClick={() => setMode('register')} className="text-blue-600 font-bold hover:underline dark:text-blue-400">
                Register a new profile
              </button>
            </p>
          </div>
        )}

        {mode === 'register' && (
          /* Registration Form */
          <div>
            <div className="text-center mb-4">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white leading-none uppercase tracking-wider">Register Profile</h3>
              <p className="text-[10px] text-gray-400 mt-1">Begin studying with certified syllabus schedules today.</p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  placeholder="e.g. Mohammad Ali"
                  className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white dark:bg-slate-950 dark:border-gray-850 text-gray-900 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Username</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="user123"
                    className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white dark:bg-slate-950 dark:border-gray-850 text-gray-900 dark:text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+923001234567"
                    className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white dark:bg-slate-950 dark:border-gray-850 text-gray-900 dark:text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Email address</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ali@codestudio.pro"
                  className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white dark:bg-slate-950 dark:border-gray-850 text-gray-900 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Password</label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white dark:bg-slate-950 dark:border-gray-850 text-gray-900 dark:text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Confirm</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white dark:bg-slate-950 dark:border-gray-850 text-gray-900 dark:text-white focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Password strength meter */}
              {regPassword.length > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-bold text-gray-400">
                    <span>Password Strength:</span>
                    <span className="text-gray-600 dark:text-gray-300">{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden dark:bg-slate-800">
                    <div
                      className={`h-full ${strength.color}`} 
                      style={{ width: `${(strength.score / 3) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <label className="flex items-start space-x-2.5 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="h-4 w-4 mt-0.5"
                />
                <span className="text-[10px] font-semibold text-gray-400 leading-normal">
                  I accept the Terms of Use, Privacy Policy, and study commitments.
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition duration-150 cursor-pointer"
              >
                Sign Up & Generate Code
              </button>
            </form>

            <p className="text-[10px] text-gray-400 text-center mt-5">
              Already possess an profile?{' '}
              <button onClick={() => setMode('login')} className="text-blue-600 font-bold hover:underline dark:text-blue-400">
                Log In
              </button>
            </p>
          </div>
        )}

        {mode === 'otp' && (
          /* OTP Verification simulation */
          <div>
            <div className="text-center mb-6">
              <h3 className="text-base font-extrabold text-blue-600 dark:text-blue-400 leading-none uppercase tracking-wider flex items-center justify-center">
                <Sparkles className="w-4 h-4 mr-1.5 animate-spin" />
                Phone Verification OTP
              </h3>
              <p className="text-[10px] text-gray-400 mt-1.5">
                A verification passcode has been dispatched directly to the number <span className="text-gray-900 font-bold dark:text-white">{pendingUserReg?.phone}</span>. Enter it now:
              </p>
            </div>

            <form onSubmit={handleOtpVerify} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center mb-2">Verified Passcode (OTP)</label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-32 mx-auto text-center font-extrabold text-lg tracking-[0.25em] py-2 border rounded-lg focus:outline-hidden text-gray-850 dark:bg-slate-950 dark:border-gray-800 dark:text-white block"
                />
              </div>

              <div className="flex justify-center text-[10px]">
                <button
                  type="button"
                  onClick={() => alert('Sending fresh OTP parameters...')}
                  className="text-blue-600 hover:underline font-bold"
                >
                  Resend OTP in 30 seconds
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition"
              >
                Validate & Login Product
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
