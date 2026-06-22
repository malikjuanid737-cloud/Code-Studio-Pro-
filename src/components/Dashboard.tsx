import React, { useState, useEffect } from 'react';
import { BookOpen, Award, CheckCircle, Video, Key, Calendar, MapPin, Sparkles, Smile, Play, ClipboardList, Check, UserCheck, RefreshCw, LogIn } from 'lucide-react';
import { UserProfile, Course, Order, Progress, Certificate } from '../types';
import { db } from '../lib/supabase';

interface DashboardProps {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  onNavigate: (view: 'home' | 'courses') => void;
}

export default function Dashboard({ user, onUpdateUser, onNavigate }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'courses' | 'certs' | 'settings'>('courses');
  const [purchasedCourses, setPurchasedCourses] = useState<Course[]>([]);
  const [certs, setCerts] = useState<Certificate[]>([]);

  // Selected course for learning
  const [selectedLearnCourse, setSelectedLearnCourse] = useState<Course | null>(null);
  const [currentLessonIdx, setCurrentLessonIdx] = useState<number>(0);
  const [lessonProgress, setLessonProgress] = useState<Progress | null>(null);

  // Settings forms
  const [fullname, setFullname] = useState(user.fullname);
  const [phone, setPhone] = useState(user.phone || '');
  const [savingSettings, setSavingSettings] = useState(false);

  // Assessment Quiz
  const [quizActive, setQuizActive] = useState(false);
  const [quizSelectedAnswers, setQuizSelectedAnswers] = useState<Record<number, number>>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [quizError, setQuizError] = useState('');

  // Sample Quiz Question pool
  const QUIZ_QUESTIONS = [
    {
      q: 'Which React hook handles standard execution dependencies safely, excluding stale items?',
      opts: ['useDependency', 'useEffect', 'useMemo', 'useState'],
      correct: 1
    },
    {
      q: 'What command compiles the backend express server into a single cjs file using esbuild?',
      opts: ['npm run lint', 'node server.js', 'npm run build', 'npx lint'],
      correct: 2
    },
    {
      q: 'Which database framework acts as the default persistence for our Code Studio Pro Platform?',
      opts: ['Supabase / Firestore DB', 'MySQL Core', 'SQLite Flatfile', 'InfluxTS'],
      correct: 0
    }
  ];

  useEffect(() => {
    async function loadDashboardData() {
      // Load orders
      const ords = await db.getOrders(user.id);
      const paidCourseIds = ords
        .filter(o => o.paymentStatus === 'paid')
        .map(o => o.courseId);

      // Load matching courses
      const allCourses = await db.getCourses();
      const owned = allCourses.filter(c => paidCourseIds.includes(c.id));
      setPurchasedCourses(owned);

      // Load Certificates
      const certificates = await db.getCertificates(user.id);
      setCerts(certificates);

      if (owned.length > 0 && !selectedLearnCourse) {
        setSelectedLearnCourse(owned[0]);
        const prog = await db.getProgress(user.id, owned[0].id);
        setLessonProgress(prog);
      }
    }
    loadDashboardData();
  }, [user.id, selectedLearnCourse]);

  // Load progress for changed learn course
  const handleSelectLearnCourse = async (course: Course) => {
    setSelectedLearnCourse(course);
    setCurrentLessonIdx(0);
    setQuizActive(false);
    setQuizScore(null);
    setQuizSelectedAnswers({});
    const prog = await db.getProgress(user.id, course.id);
    setLessonProgress(prog);
  };

  // Toggle Lesson Complete Status
  const handleToggleLessonComplete = async (lessonId: string) => {
    if (!selectedLearnCourse) return;

    const previousCheck = lessonProgress?.completedLessons || [];
    let updatedLessons: string[] = [];

    if (previousCheck.includes(lessonId)) {
      updatedLessons = previousCheck.filter(id => id !== lessonId);
    } else {
      updatedLessons = [...previousCheck, lessonId];
    }

    const updatedProg: Progress = {
      id: lessonProgress?.id || `prog-${Date.now()}`,
      userId: user.id,
      courseId: selectedLearnCourse.id,
      completedLessons: updatedLessons,
      quizScore: lessonProgress?.quizScore,
      completedAt: lessonProgress?.completedAt
    };

    const saved = await db.updateProgress(updatedProg);
    setLessonProgress(saved);
  };

  // Quiz evaluation
  const handleQuizSubmit = async () => {
    if (!selectedLearnCourse) return;

    if (Object.keys(quizSelectedAnswers).length < QUIZ_QUESTIONS.length) {
      setQuizError('Please select answers for all questions before submitting assessment!');
      return;
    }

    setQuizError('');
    let correctCount = 0;
    QUIZ_QUESTIONS.forEach((q, idx) => {
      if (quizSelectedAnswers[idx] === q.correct) {
        correctCount += 1;
      }
    });

    const finalPercent = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
    setQuizScore(finalPercent);

    // Save with Progress
    const updatedProg: Progress = {
      id: lessonProgress?.id || `prog-${Date.now()}`,
      userId: user.id,
      courseId: selectedLearnCourse.id,
      completedLessons: lessonProgress?.completedLessons || [],
      quizScore: finalPercent,
      completedAt: finalPercent >= 80 ? new Date().toISOString() : undefined
    };

    const saved = await db.updateProgress(updatedProg);
    setLessonProgress(saved);

    // Generate Certificate on passing score (> 80%)
    if (finalPercent >= 80) {
      // Check if certificate already exists
      const hasCert = certs.some(c => c.courseId === selectedLearnCourse.id);
      if (!hasCert) {
        const newCert: Certificate = {
          id: `cert-${Date.now()}`,
          userId: user.id,
          userName: user.fullname,
          courseId: selectedLearnCourse.id,
          courseTitle: selectedLearnCourse.title,
          certificateId: `CSP-CERT-${Math.floor(100000 + Math.random() * 900000)}`,
          completionDate: new Date().toLocaleDateString(),
          qrCodeValue: `VERIFIED;CSP;${user.id};${selectedLearnCourse.id}`
        };
        const savedCert = await db.createCertificate(newCert);
        setCerts(prev => [savedCert, ...prev]);
      }
    }
  };

  // Profile update settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    const updatedProfile: UserProfile = {
      ...user,
      fullname,
      phone
    };
    const saved = await db.saveProfile(updatedProfile);
    onUpdateUser(saved);
    setSavingSettings(false);
    alert('User Settings saved successfully! Sync updated remote endpoints.');
  };

  // Safe variables for Curriculum items
  const allLessons = selectedLearnCourse
    ? selectedLearnCourse.curriculum.flatMap(mod => mod.lessons)
    : [];

  const currentLesson = allLessons[currentLessonIdx];

  const totalLessonsCount = allLessons.length;
  const completedLessonsCount = lessonProgress?.completedLessons?.length || 0;
  const overallPercentage = totalLessonsCount > 0 
    ? Math.round((completedLessonsCount / totalLessonsCount) * 100) 
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Profile Overview Header Card */}
      <div className="relative overflow-hidden border border-gray-150 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 p-6 sm:p-8 text-white shadow-xl mb-10">
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-blue-500/10 blur-[80px]"></div>

        <div className="relative flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 z-10 text-center sm:text-left">
          <img
            src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
            alt={user.fullname}
            className="w-20 h-20 rounded-2xl object-cover ring-2 ring-white/20 shadow-md"
          />

          <div className="flex-1">
            <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
              Verified Student Account
            </span>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight mt-1">{user.fullname}</h3>
            <p className="text-xs text-slate-300 mt-1 flex items-center justify-center sm:justify-start">
              <span className="font-semibold text-blue-300">@{user.username}</span>
              <span className="mx-2">•</span>
              {user.email}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="text-center bg-white/5 border border-white/10 p-3 rounded-xl min-w-[100px]">
              <p className="text-xs text-slate-400 font-bold uppercase">Owned</p>
              <span className="text-lg font-black text-blue-300">{purchasedCourses.length} Modules</span>
            </div>
            <div className="text-center bg-white/5 border border-white/10 p-3 rounded-xl min-w-[100px]">
              <p className="text-xs text-slate-400 font-bold uppercase">Finished</p>
              <span className="text-lg font-black text-emerald-400">{certs.length} Certs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 mb-8 space-x-6">
        {[
          { key: 'courses' as const, label: 'My Courses & Syllabus Player', count: purchasedCourses.length },
          { key: 'certs' as const, label: 'Completion Certificates', count: certs.length },
          { key: 'settings' as const, label: 'Profile Settings', count: null }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`pb-4 px-1 text-sm font-bold transition-all duration-150 border-b-2 cursor-pointer ${
              activeTab === tab.key
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 font-black'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
            {tab.count !== null && (
              <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content tabs */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          {purchasedCourses.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/20 dark:border-gray-800">
              <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-gray-800 dark:text-gray-200">You haven't enrolled in any courses yet</h4>
              <p className="text-xs text-gray-400 mt-1.5 max-w-sm mx-auto">
                Explore our fully certified blueprints on the course marketplace to configure your future path!
              </p>
              <button
                onClick={() => onNavigate('courses')}
                className="mt-5 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition"
              >
                Go to Courses Marketplace
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Left selector sidebar column */}
              <div className="lg:col-span-1 space-y-3.5">
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1 mb-2">My Enrolled Playrooms</h4>
                {purchasedCourses.map((c) => {
                  const isSelected = selectedLearnCourse?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleSelectLearnCourse(c)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-center space-x-3 cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 shadow-md ring-1 ring-blue-500'
                          : 'border-gray-100 bg-white hover:bg-gray-50 dark:border-gray-800 dark:bg-slate-900 dark:hover:bg-slate-850'
                      }`}
                    >
                      <img
                        src={c.thumbnail}
                        alt={c.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 truncate">
                        <p className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider">{c.category}</p>
                        <p className="text-xs font-bold text-gray-900 dark:text-white mt-0.5 truncate leading-none">{c.title}</p>
                        <span className="text-[10px] text-gray-400 font-semibold">Click to resume study</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Media Curriculum Player column */}
              {selectedLearnCourse && (
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Active Course Banner with stats */}
                  <div className="p-5 border border-gray-100 bg-white dark:border-gray-800 dark:bg-slate-900 rounded-2xl">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 dark:border-gray-800 pb-3 mb-4 gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 rounded-full px-2 py-0.5">
                          {selectedLearnCourse.category}
                        </span>
                        <h3 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white mt-1.5 leading-tight">
                          {selectedLearnCourse.title}
                        </h3>
                      </div>

                      {/* Course progress block percent */}
                      <div className="text-right flex items-center space-x-3">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 text-left sm:text-right uppercase tracking-wider">My Progress</p>
                          <span className="text-sm font-black text-blue-600 dark:text-blue-400">{completedLessonsCount}/{totalLessonsCount} Completed ({overallPercentage}%)</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress tracking bar */}
                    <div className="w-full bg-gray-100 h-2.5 rounded-full dark:bg-slate-800 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${overallPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* HTML5 video player and lesson controls */}
                  {currentLesson ? (
                    <div className="border border-gray-150 rounded-2xl bg-white overflow-hidden shadow-md dark:border-slate-800 dark:bg-slate-950">
                      
                      {/* Live Video controller box */}
                      <div className="relative h-64 sm:h-96 bg-black flex items-center justify-center">
                        <video
                          key={currentLesson.id}
                          className="w-full h-full object-contain"
                          src={currentLesson.videoUrl} 
                          controls
                        />
                        <div className="absolute top-3 left-3 bg-black/60 text-white rounded-md px-3 py-1 text-[10px] font-black uppercase z-10">
                          Playing: {currentLesson.title}
                        </div>
                      </div>

                      {/* Playback info and Complete toggle button */}
                      <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 dark:border-gray-800 gap-3">
                        <div>
                          <p className="text-xs uppercase font-extrabold text-gray-400 tracking-wider">Active Lecture {currentLessonIdx + 1} of {allLessons.length}</p>
                          <h4 className="text-sm font-bold text-gray-800 dark:text-white mt-0.5">{currentLesson.title}</h4>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleToggleLessonComplete(currentLesson.id)}
                            className={`inline-flex items-center px-4 py-2 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                              lessonProgress?.completedLessons?.includes(currentLesson.id)
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-300'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 mr-1.5" />
                            {lessonProgress?.completedLessons?.includes(currentLesson.id) ? 'Completed!' : 'Mark as Complete'}
                          </button>

                          <button
                            id="download-resource"
                            onClick={() => alert(`Starting download of high-quality sample resources (.ZIP) for the lesson "${currentLesson.title}"!`)}
                            className="inline-flex items-center px-3.5 py-2 border border-gray-200 text-xs font-bold text-gray-700 bg-white rounded-lg hover:bg-gray-50 dark:border-gray-800 dark:bg-slate-900 dark:text-gray-200"
                          >
                            Get Code Assets
                          </button>
                        </div>
                      </div>

                      {/* Previous / Next buttons */}
                      <div className="p-3 bg-gray-50/50 dark:bg-slate-900/40 flex justify-between">
                        <button
                          disabled={currentLessonIdx === 0}
                          onClick={() => setCurrentLessonIdx(idx => idx - 1)}
                          className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-700 dark:bg-slate-800 dark:border-gray-700 dark:text-gray-200 disabled:opacity-40"
                        >
                          Previous Lesson
                        </button>

                        <button
                          disabled={currentLessonIdx === allLessons.length - 1}
                          onClick={() => setCurrentLessonIdx(idx => idx + 1)}
                          className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-700 dark:bg-slate-800 dark:border-gray-700 dark:text-gray-200 disabled:opacity-40"
                        >
                          Next Lesson
                        </button>
                      </div>

                    </div>
                  ) : (
                    <p className="text-xs text-gray-400">Curriculum contains no validated video files.</p>
                  )}

                  {/* Certification Assessment Quiz Widget */}
                  <div className="border border-gray-100 bg-white p-5 rounded-2xl dark:border-gray-800 dark:bg-slate-900">
                    <h4 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider flex items-center">
                      <ClipboardList className="w-4.5 h-4.5 mr-2 text-indigo-500" />
                      Module Final Assessment Quiz
                    </h4>
                    <p className="text-xs text-gray-400 mt-1 mb-4">
                      Test your expertise over concepts learned. Score **80% or greater** to generate your block completion certificate.
                    </p>

                    {quizActive ? (
                      <div className="space-y-5 border-t border-gray-100 dark:border-gray-800 pt-4">
                        {QUIZ_QUESTIONS.map((item, qIdx) => (
                          <div key={qIdx} className="text-xs">
                            <p className="font-bold text-gray-800 dark:text-gray-200 mb-2">{qIdx + 1}. {item.q}</p>
                            <div className="space-y-1.5 pl-3">
                              {item.opts.map((opt, oIdx) => (
                                <label key={oIdx} className="flex items-center space-x-2.5 cursor-pointer">
                                  <input
                                    type="radio"
                                    name={`quiz-q-${qIdx}`}
                                    checked={quizSelectedAnswers[qIdx] === oIdx}
                                    onChange={() => setQuizSelectedAnswers({ ...quizSelectedAnswers, [qIdx]: oIdx })}
                                    className="h-3.5 w-3.5"
                                  />
                                  <span className="text-gray-600 dark:text-gray-300">{opt}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}

                        {quizError && (
                          <p className="text-xs text-red-500 font-bold">{quizError}</p>
                        )}

                        {quizScore !== null && (
                          <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20 text-center">
                            <p className="text-xs text-gray-600 dark:text-gray-350">Assessment Submitting Score:</p>
                            <span className="text-2xl font-black text-blue-600 dark:text-blue-400">{quizScore}%</span>
                            {quizScore >= 80 ? (
                              <p className="text-xs text-emerald-600 font-extrabold mt-1">
                                ✓ Passing grade scored! View your fully customizable graduation plaque in the Certificates tab!
                              </p>
                            ) : (
                              <p className="text-xs text-red-500 font-semibold mt-1">
                                Grade below 80%. Rewatch the video curriculum modules and retry. You can do it!
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            onClick={handleQuizSubmit}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 cursor-pointer"
                          >
                            Submit Answers
                          </button>
                          <button
                            onClick={() => {
                              setQuizActive(false);
                              setQuizScore(null);
                              setQuizSelectedAnswers({});
                            }}
                            className="px-4 py-2 border border-gray-200 text-xs font-bold text-gray-700 bg-white rounded-lg hover:bg-gray-50 dark:bg-slate-800 dark:border-gray-700 dark:text-gray-200"
                          >
                            Cancel Quiz
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center p-4 border border-dashed border-gray-150 rounded-xl bg-gray-50/40 dark:border-slate-800">
                        {lessonProgress?.quizScore !== undefined ? (
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2.5">
                            Previous score registered: <span className="font-extrabold text-blue-600 dark:text-blue-400">{lessonProgress.quizScore}%</span>
                            {lessonProgress.quizScore >= 80 ? ' (Passed ✓)' : ' (Failed)'}
                          </p>
                        ) : (
                          <p className="text-xs text-gray-500 mb-2.5">No previous assessment score compiled for this course.</p>
                        )}
                        <button
                          onClick={() => setQuizActive(true)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-extrabold transition"
                        >
                          Start Certification Quiz
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Certificates showcase tab */}
      {activeTab === 'certs' && (
        <div className="space-y-8">
          {certs.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gray-100 rounded-2xl dark:border-gray-800 dark:bg-slate-900">
              <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-gray-800 dark:text-gray-200">No verified certificates earned yet</h4>
              <p className="text-xs text-gray-450 mt-1 max-w-sm mx-auto">
                Finish watching and complete the quiz assessment for any purchased course module with an 80% passing grade to unlock your printable credentials!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {certs.map((cert) => (
                <div
                  key={cert.id}
                  className="p-1 rounded-2xl bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 shadow-2xl relative"
                >
                  {/* Outer plaque container */}
                  <div className="bg-slate-950 text-white p-6 rounded-[14px]">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <span className="text-[10px] uppercase font-black tracking-widest text-amber-400">Official Graduation Plaque</span>
                        <h4 className="text-base font-extrabold text-white mt-1">Code Studio Pro Academy</h4>
                      </div>
                      <Award className="w-8 h-8 text-amber-400" />
                    </div>

                    <div className="text-center my-8 space-y-1.5">
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">This is to verify that has graduated from</p>
                      <h3 className="text-xl font-black bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
                        {cert.userName}
                      </h3>
                      <p className="text-[10px] text-gray-400 pt-2">in the comprehensive academic module of</p>
                      <h4 className="text-sm font-bold text-white">{cert.courseTitle}</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-900 pt-5 mt-6 text-[10px] text-gray-400 leading-none">
                      <div>
                        <p className="font-bold text-gray-500 uppercase tracking-wider">Date Granted</p>
                        <p className="text-white font-bold mt-1.5">{cert.completionDate}</p>
                      </div>
                      <div>
                        <p className="font-bold text-gray-500 uppercase tracking-wider">Certificate ID</p>
                        <p className="text-white font-mono font-bold mt-1.5">{cert.certificateId}</p>
                      </div>
                    </div>

                    {/* QR code block & download button */}
                    <div className="flex items-center justify-between border-t border-slate-900 pt-4 mt-4">
                      {/* Visual QR simulation */}
                      <div className="flex items-center space-x-2.5">
                        <div className="bg-white p-1 rounded-sm w-10 h-10 flex items-center justify-center">
                          <svg className="w-8 h-8 text-black" viewBox="0 0 100 100">
                            <rect x="10" y="10" width="30" height="30" fill="currentColor" />
                            <rect x="60" y="10" width="30" height="30" fill="currentColor" />
                            <rect x="10" y="60" width="30" height="30" fill="currentColor" />
                            <rect x="20" y="20" width="10" height="10" fill="white" />
                            <rect x="70" y="20" width="10" height="10" fill="white" />
                            <rect x="20" y="70" width="10" height="10" fill="white" />
                            <rect x="50" y="50" width="20" height="20" fill="currentColor" />
                            <rect x="80" y="80" width="10" height="10" fill="currentColor" />
                          </svg>
                        </div>
                        <span className="text-[9px] text-gray-500 max-w-[120px] leading-tight">
                          Scan to verify credentials directly on the public directory
                        </span>
                      </div>

                      {/* Print button */}
                      <button
                        onClick={() => window.print()}
                        className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md text-[10px] font-black uppercase tracking-wider cursor-pointer"
                      >
                        Print Plaque
                      </button>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Settings Form tab */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs dark:bg-slate-900 dark:border-gray-800 max-w-xl">
          <h4 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider mb-5">Configure Student Profile</h4>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest mb-1.5">Full Name</label>
              <input
                type="text"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                required
                className="w-full text-xs border border-gray-200 rounded-lg p-2.5 text-gray-850 dark:bg-slate-950 dark:border-gray-800 dark:text-white focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest mb-1.5">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+923001234567"
                className="w-full text-xs border border-gray-200 rounded-lg p-2.5 text-gray-850 dark:bg-slate-950 dark:border-gray-800 dark:text-white focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest mb-1.5">Active Role</label>
              <span className="block p-2.5 bg-gray-50 border border-gray-100 dark:bg-slate-950 dark:border-gray-850 text-gray-500 rounded-lg text-xs font-semibold capitalize">
                {user.role} profile
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="mt-6 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition"
          >
            {savingSettings ? 'Syncing...' : 'Save Settings'}
          </button>
        </form>
      )}

    </div>
  );
}
