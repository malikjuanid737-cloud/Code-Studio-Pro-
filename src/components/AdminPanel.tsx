import React, { useState, useEffect } from 'react';
import { Shield, Plus, Edit, Trash2, Users, DollarSign, BookOpen, AlertOctagon, BarChart2, Tag, CheckCircle2, ChevronRight } from 'lucide-react';
import { Course, UserProfile, Coupon, CategoryType } from '../types';
import { db } from '../lib/supabase';

interface AdminPanelProps {
  user: UserProfile;
  courses: Course[];
  onCourseChange: () => void;
}

export default function AdminPanel({ user, courses, onCourseChange }: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'courses' | 'users' | 'coupons'>('analytics');
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Analytics placeholders
  const [revenueTotal, setRevenueTotal] = useState(14850);
  const [ordersCount, setOrdersCount] = useState(124);

  // Forms states
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Course Add/Edit Form Fields
  const [cTitle, setCTitle] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cCategory, setCCategory] = useState<CategoryType>('Web Development');
  const [cThumbnail, setCThumbnail] = useState('');
  const [cInstructor, setCInstructor] = useState('');
  const [cPrice, setCPrice] = useState(99);
  const [cDiscountPrice, setCDiscountPrice] = useState(19);
  const [cDuration, setCDuration] = useState('25 Hours');
  const [cLevel, setCLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'>('All Levels');
  const [cBestseller, setCBestseller] = useState(false);

  // Coupons Form
  const [cpCode, setCpCode] = useState('');
  const [cpPercent, setCpPercent] = useState(25);
  const [cpDesc, setCpDesc] = useState('');

  useEffect(() => {
    async function loadAdminData() {
      // Users list
      const u = await db.getUsersAdminList();
      setUsersList(u);

      // Coupons list
      const cps = db.getCoupons();
      setCoupons(cps);

      // Orders calculation
      const ords = await db.getOrders();
      const revenue = ords
        .filter(o => o.paymentStatus === 'paid')
        .reduce((sum, current) => sum + (current.price || 0), 0);

      setRevenueTotal(14850 + revenue); // Preseed + dynamic orders
      setOrdersCount(124 + ords.length);
    }
    loadAdminData();
  }, [courses]);

  // Open course modal
  const openCourseAdd = () => {
    setEditingCourse(null);
    setCTitle('');
    setCDesc('');
    setCCategory('Web Development');
    setCThumbnail('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600');
    setCInstructor('Dr. Arthur Dent');
    setCPrice(99);
    setCDiscountPrice(19);
    setCDuration('20 Hours');
    setCLevel('All Levels');
    setCBestseller(false);
    setShowCourseModal(true);
  };

  const openCourseEdit = (course: Course) => {
    setEditingCourse(course);
    setCTitle(course.title);
    setCDesc(course.description);
    setCCategory(course.category);
    setCThumbnail(course.thumbnail);
    setCInstructor(course.instructorName);
    setCPrice(course.price);
    setCDiscountPrice(course.discountPrice);
    setCDuration(course.duration);
    setCLevel(course.level);
    setCBestseller(course.bestseller);
    setShowCourseModal(true);
  };

  // Submit course
  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCourse) {
      const updated: Course = {
        ...editingCourse,
        title: cTitle,
        description: cDesc,
        category: cCategory,
        thumbnail: cThumbnail,
        instructorName: cInstructor,
        price: cPrice,
        discountPrice: cDiscountPrice,
        duration: cDuration,
        level: cLevel,
        bestseller: cBestseller
      };
      await db.updateCourse(updated);
    } else {
      const added: Course = {
        id: `course-${Date.now()}`,
        title: cTitle,
        description: cDesc,
        category: cCategory,
        thumbnail: cThumbnail,
        instructorName: cInstructor,
        price: cPrice,
        discountPrice: cDiscountPrice,
        rating: 4.8,
        studentCount: 1,
        duration: cDuration,
        level: cLevel,
        bestseller: cBestseller,
        learningOutcomes: [
          'Develop mastery within structural guidelines',
          'Deploy components on local test beds'
        ],
        requirements: ['Standard IDE setup', 'Local browser environment'],
        curriculum: [
          {
            id: 'mod-dynamic-1',
            title: 'Syllabus Core Fundamentals',
            lessons: [
              { id: 'les-dyn-1', title: 'Chapter introduction', duration: '12:00', videoUrl: 'https://www.w3schools.com/html/movie.mp4', isPreview: true }
            ]
          }
        ]
      };
      await db.addCourse(added);
    }
    setShowCourseModal(false);
    onCourseChange();
    alert('Curriculum list successfully synchronized!');
  };

  const handleCourseDelete = async (id: string) => {
    if (confirm('Are you absolutely sure you want to delete this course from the public academy?')) {
      await db.deleteCourse(id);
      onCourseChange();
    }
  };

  // Student Ban Toggle
  const handleToggleBan = async (uId: string) => {
    const list = [...usersList];
    const idx = list.findIndex(u => u.id === uId);
    if (idx !== -1) {
      const updatedUserProfile = {
        ...list[idx],
        banned: !list[idx].banned
      };
      const saved = await db.saveProfile(updatedUserProfile);
      list[idx] = saved;
      setUsersList(list);
      alert(`User profile ${saved.username} ${saved.banned ? 'Banned' : 'Re-instated'} successfully!`);
    }
  };

  // Add Coupon Code
  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (cpCode.trim() === '') return;
    const newCoupon: Coupon = {
      code: cpCode.trim().toUpperCase(),
      discountPercent: cpPercent,
      description: cpDesc
    };
    const updated = [newCoupon, ...coupons];
    db.saveCoupons(updated);
    setCoupons(updated);
    setCpCode('');
    setCpDesc('');
    alert('Promo coupon code registered successfully!');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="flex items-center space-x-3 mb-8 border-b border-gray-150 pb-5 dark:border-gray-800">
        <Shield className="w-7 h-7 text-blue-600 dark:text-blue-400" />
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 dark:text-white tracking-tight">Admin Console Control</h2>
          <p className="text-xs text-gray-400 dark:text-gray-400">Academy Analytics, Syllabus Configurator, Users directory, and promotional actions.</p>
        </div>
      </div>

      {/* Selector pills list */}
      <div className="flex border-b border-gray-100 dark:border-gray-800 gap-4 mb-6">
        {[
          { key: 'analytics' as const, label: 'Performance Analytics', icon: <BarChart2 className="w-4 h-4 mr-1.5" /> },
          { key: 'courses' as const, label: 'Course Catalog Management', icon: <BookOpen className="w-4 h-4 mr-1.5" /> },
          { key: 'users' as const, label: 'Learners Directory', icon: <Users className="w-4 h-4 mr-1.5" /> },
          { key: 'coupons' as const, label: 'Promo Coupons', icon: <Tag className="w-4 h-4 mr-1.5" /> }
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveSubTab(item.key)}
            className={`pb-3 px-1 inline-flex items-center text-xs font-bold transition border-b-2 cursor-pointer ${
              activeSubTab === item.key
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 font-extrabold'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Admin screens */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-8">
          
          {/* Numbers grid metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-100 p-5 rounded-2xl dark:bg-slate-900 dark:border-gray-800">
              <span className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 inline-block">
                <DollarSign className="w-5 h-5" />
              </span>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mt-4">Calculated Revenue</p>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-1">${revenueTotal.toLocaleString()} USD</h3>
              <p className="text-[10px] text-gray-400 mt-1">Real-time checkout invoice tallies combined</p>
            </div>

            <div className="bg-white border border-gray-100 p-5 rounded-2xl dark:bg-slate-900 dark:border-gray-800">
              <span className="p-2.5 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 inline-block">
                <BookOpen className="w-5 h-5" />
              </span>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mt-4">Classes Active Enrolled</p>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-1">{ordersCount} orders</h3>
              <p className="text-[10px] text-gray-400 mt-1">Total premium paid and pending cycles</p>
            </div>

            <div className="bg-white border border-gray-100 p-5 rounded-2xl dark:bg-slate-900 dark:border-gray-800">
              <span className="p-2.5 rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400 inline-block">
                <Users className="w-5 h-5" />
              </span>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mt-4">Registered Students</p>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-1">{usersList.length} alumni</h3>
              <p className="text-[10px] text-gray-400 mt-1">Unified verified directories total</p>
            </div>
          </div>

          {/* Graphical Analytics visualizers (recursively build stylized inline blocks) */}
          <div className="bg-white border border-gray-100 p-5 rounded-2xl dark:bg-slate-900 dark:border-gray-800">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Subject Area Enrollment Share</h4>
            <div className="space-y-4">
              {[
                { branch: 'Full Stack & Web Dev', share: 45, color: 'bg-blue-600' },
                { branch: 'AI & Generative LLMs', share: 30, color: 'bg-violet-600' },
                { branch: 'Cyber Pen-testing', share: 15, color: 'bg-amber-500' },
                { branch: 'UI UX Figma systems', share: 10, color: 'bg-emerald-500' }
              ].map((item, idx) => (
                <div key={idx} className="text-xs">
                  <div className="flex justify-between font-bold mb-1.5">
                    <span className="text-gray-700 dark:text-gray-300">{item.branch}</span>
                    <span className="text-blue-600 dark:text-blue-400">{item.share}% share</span>
                  </div>
                  <div className="w-full bg-gray-50 h-3 rounded-full dark:bg-slate-999 overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${item.share}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Courses control listing screen */}
      {activeSubTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl dark:bg-slate-900/60">
            <span className="text-xs text-gray-500 dark:text-gray-300">Currently active modules: <span className="font-extrabold">{courses.length}</span></span>
            <button
              id="add-course-trigger"
              onClick={openCourseAdd}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 text-xs font-bold rounded-lg transition"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Academy Course
            </button>
          </div>

          {/* Simple tabular courses list */}
          <div className="border border-gray-100 rounded-xl overflow-hidden bg-white dark:border-gray-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-500 border-collapse dark:text-gray-300">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 dark:bg-slate-800 dark:border-gray-700 font-bold uppercase text-[10px] text-gray-400">
                    <th className="p-3.5">Course Info</th>
                    <th className="p-3.5">Instructor</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Pricing</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {courses.map((c) => (
                    <tr key={c.id}>
                      <td className="p-3.5 flex items-center space-x-3.5">
                        <img src={c.thumbnail} alt="" className="w-10 h-10 rounded-md object-cover" />
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white leading-tight">{c.title}</p>
                          <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-sm lowercase font-semibold dark:bg-slate-800 mt-1 inline-block">{c.level}</span>
                        </div>
                      </td>
                      <td className="p-3.5 font-semibold text-gray-800 dark:text-gray-200">{c.instructorName}</td>
                      <td className="p-3.5">{c.category}</td>
                      <td className="p-3.5 font-bold text-gray-905 dark:text-gray-100">${c.discountPrice} <span className="line-through font-normal text-gray-400 text-[10px]">${c.price}</span></td>
                      <td className="p-3.5 space-x-2">
                        <button
                          onClick={() => openCourseEdit(c)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded-sm dark:hover:bg-blue-950/20"
                          title="Edit course definitions"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleCourseDelete(c.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded-sm dark:hover:bg-red-950/20"
                          title="Delete course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Users control lists */}
      {activeSubTab === 'users' && (
        <div className="border border-gray-100 rounded-xl overflow-hidden bg-white dark:border-gray-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse text-gray-500 dark:text-gray-300">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 dark:bg-slate-800 dark:border-gray-700 font-bold uppercase text-[10px] text-gray-400">
                  <th className="p-3.5">Learner Profile</th>
                  <th className="p-3.5">Contact details</th>
                  <th className="p-3.5">Account Role</th>
                  <th className="p-3.5">Status Check</th>
                  <th className="p-3.5">Modulate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {usersList.map((usr) => (
                  <tr key={usr.id}>
                    <td className="p-3.5 flex items-center space-x-3">
                      <img src={usr.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} alt="" className="w-8 h-8 rounded-full" />
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white leading-tight">{usr.fullname}</p>
                        <span className="text-[10px] font-semibold text-gray-400">@{usr.username}</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <p className="font-bold text-gray-700 dark:text-gray-300 leading-none">{usr.email}</p>
                      <span className="text-[10px] text-gray-450 mt-1 inline-block">{usr.phone || 'Phone unset'}</span>
                    </td>
                    <td className="p-3.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        usr.role === 'admin' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/20' : 'bg-blue-100 text-blue-850 dark:bg-blue-950/20'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {usr.banned ? (
                        <span className="text-[10px] font-bold text-red-600 bg-red-50 dark:bg-red-950/20 px-2 py-0.5 rounded-md">Banned</span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md">Active</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={() => handleToggleBan(usr.id)}
                        className={`text-xs px-2.5 py-1 rounded-md font-bold transition duration-150 cursor-pointer ${
                          usr.banned
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                            : 'bg-red-50 hover:bg-red-100 text-red-800'
                        }`}
                      >
                        {usr.banned ? 'Unban User' : 'Ban User'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Coupons Promo module */}
      {activeSubTab === 'coupons' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Coupon Add form */}
          <div className="md:col-span-1 bg-white border border-gray-100 rounded-2xl p-5 dark:bg-slate-900 dark:border-gray-800">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Create Promo Code</h4>
            
            <form onSubmit={handleAddCoupon} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Coupon Code</label>
                <input
                  type="text"
                  value={cpCode}
                  onChange={(e) => setCpCode(e.target.value)}
                  placeholder="ACADEMY50"
                  required
                  className="w-full text-xs border border-gray-200 rounded-lg p-2 dark:bg-slate-950 dark:border-gray-850 text-gray-900 dark:text-white uppercase focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Discount Percent (%)</label>
                <input
                  type="number"
                  min="5"
                  max="100"
                  value={cpPercent}
                  onChange={(e) => setCpPercent(parseInt(e.target.value))}
                  required
                  className="w-full text-xs border border-gray-200 rounded-lg p-2 dark:bg-slate-950 dark:border-gray-850 text-gray-905 dark:text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Description / Campaign</label>
                <textarea
                  rows={2}
                  value={cpDesc}
                  onChange={(e) => setCpDesc(e.target.value)}
                  placeholder="Grand summer discount package"
                  className="w-full text-xs border border-gray-200 rounded-lg p-2.5 dark:bg-slate-950 dark:border-gray-850 text-gray-905 dark:text-white focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-black transition cursor-pointer"
              >
                Deploy Code
              </button>
            </form>
          </div>

          {/* Installed Coupon list items */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1 mb-1">Active Coupon Inventory</h4>
            {coupons.map((cp, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 border border-gray-100 bg-white rounded-xl dark:border-gray-800 dark:bg-slate-900"
              >
                <div className="flex items-start space-x-3.5">
                  <Tag className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-mono bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 px-2 py-0.5 rounded-xs text-xs font-extrabold">{cp.code}</span>
                    <p className="text-xs font-extrabold text-blue-600 dark:text-blue-400 mt-1.5">{cp.discountPercent}% Discount</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{cp.description || 'Global Campaign discount'}</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-sm">Active Inventory</span>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Add / Edit Course Modal overlay */}
      {showCourseModal && (
        <>
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50" onClick={() => setShowCourseModal(false)}></div>
          <div className="fixed inset-y-0 right-0 max-w-xl w-full z-50 bg-white p-6 overflow-y-auto shadow-2xl border-l border-gray-250 dark:border-gray-800 dark:bg-slate-950 animate-in slide-in-from-right duration-250">
            <h4 className="text-base font-extrabold text-gray-900 dark:text-white uppercase tracking-wider mb-6">
              {editingCourse ? 'Edit Course metadata' : 'Configure New Academy Course'}
            </h4>

            <form onSubmit={handleCourseSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Course Title</label>
                <input
                  type="text"
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  placeholder="Advanced Node.js System Architecture"
                  required
                  className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  rows={3}
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  required
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 bg-white text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Syllabus Branch</label>
                  <select
                    value={cCategory}
                    onChange={(e) => setCCategory(e.target.value as any)}
                    className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-805 dark:bg-slate-900 dark:border-gray-805 dark:text-white focus:outline-hidden"
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="AI & Machine Learning">AI & Machine Learning</option>
                    <option value="Ethical Hacking">Ethical Hacking</option>
                    <option value="Flutter Development">Flutter Development</option>
                    <option value="Cloud Computing">Cloud Computing</option>
                    <option value="UI UX Design">UI UX Design</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Difficulty level</label>
                  <select
                    value={cLevel}
                    onChange={(e) => setCLevel(e.target.value as any)}
                    className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-805 dark:bg-slate-900 dark:border-gray-805 dark:text-white focus:outline-hidden"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Original Price ($)</label>
                  <input
                    type="number"
                    value={cPrice}
                    onChange={(e) => setCPrice(parseInt(e.target.value))}
                    required
                    className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Discount price ($)</label>
                  <input
                    type="number"
                    value={cDiscountPrice}
                    onChange={(e) => setCDiscountPrice(parseInt(e.target.value))}
                    required
                    className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Duration Tally</label>
                  <input
                    type="text"
                    value={cDuration}
                    onChange={(e) => setCDuration(e.target.value)}
                    placeholder="30 Hours"
                    className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Lead Instructor Name</label>
                  <input
                    type="text"
                    value={cInstructor}
                    onChange={(e) => setCInstructor(e.target.value)}
                    required
                    className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Thumbnail URL</label>
                <input
                  type="text"
                  value={cThumbnail}
                  onChange={(e) => setCThumbnail(e.target.value)}
                  required
                  className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-white text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white focus:outline-hidden"
                />
              </div>

              <label className="flex items-center space-x-2.5 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cBestseller}
                  onChange={(e) => setCBestseller(e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="font-bold text-gray-700 dark:text-gray-200 text-xs uppercase">Tag as Bestseller Module</span>
              </label>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold"
                >
                  Confirm Database Sync
                </button>
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-5 py-2.5 border border-gray-200 text-gray-700 bg-white rounded-lg font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </>
      )}

    </div>
  );
}
