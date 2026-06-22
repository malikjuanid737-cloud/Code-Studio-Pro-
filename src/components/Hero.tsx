import React from 'react';
import { Sparkles, ArrowRight, Code, Cpu, Database, Brain, Lock, Cloud } from 'lucide-react';

interface HeroProps {
  onExplore: () => void;
  onStartLearning: () => void;
}

export default function Hero({ onExplore, onStartLearning }: HeroProps) {
  // Stat tags
  const stats = [
    { number: '15,000+', label: 'Global Students' },
    { number: '4.9/5★', label: 'Top-Rated Courses' },
    { number: '95%', label: 'Career Transition Success' },
    { number: '500+', label: 'Elite Projects Completed' }
  ];

  const floatingBadges = [
    { icon: <Code className="w-4 h-4 text-emerald-400" />, label: 'React 19', position: 'top-12 left-10 lg:left-24 animate-bounce duration-[4s]' },
    { icon: <Cpu className="w-4 h-4 text-blue-400" />, label: 'Next.js AppRouter', position: 'bottom-20 left-6 lg:left-16 animate-pulse' },
    { icon: <Brain className="w-4 h-4 text-purple-400" />, label: 'Gemini LLMs', position: 'top-20 right-8 lg:right-32 animate-bounce duration-[5s]' },
    { icon: <Database className="w-4 h-4 text-amber-400" />, label: 'Supabase Sync', position: 'bottom-12 right-12 lg:right-24 animate-pulse' }
  ];

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white min-h-[500px] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 border border-white/5 rounded-3xl mx-4 my-6 shadow-2xl shadow-blue-900/20">
      {/* Decorative dark grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20"></div>
      
      {/* Radiant glow bubbles */}
      <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-blue-400/10 blur-[120px] pointer-events-none"></div>

      {/* Floating Interactive badges */}
      {floatingBadges.map((badge, idx) => (
        <div
          key={idx}
          className={`absolute hidden sm:flex items-center space-x-2 px-3 py-1 text-slate-300 rounded-full border border-slate-700/60 bg-slate-900/80 backdrop-blur-md shadow-2xl transition-all hover:scale-105 pointer-events-none ${badge.position}`}
        >
          {badge.icon}
          <span className="text-[10px] uppercase font-black tracking-wider">{badge.label}</span>
        </div>
      ))}

      <div className="relative max-w-4xl mx-auto text-center z-10 flex flex-col items-center">
        {/* Glow pill */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-blue-500/30 bg-blue-500/15 mb-6 animate-pulse text-blue-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="text-[10px] font-black uppercase tracking-widest">Sale is Live - 80% OFF</span>
        </div>

        {/* Primary Headline */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent max-w-3xl">
          Learn Programming From <span className="text-blue-500 bg-gradient-to-r from-blue-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">Industry Experts</span>
        </h1>

        {/* Sub-Headline */}
        <p className="mt-4 text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
          Master Web Development, Mobile Apps, AI, Machine Learning, Cyber Security, Cloud Computing and More. Build production portfolios with real-world tooling.
        </p>

        {/* CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          <button
            id="explore-hero-btn"
            onClick={onExplore}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-full text-xs font-bold shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center group"
          >
            Explore Courses
            <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            id="start-hero-btn"
            onClick={onStartLearning}
            className="w-full sm:w-auto bg-white/10 text-white px-8 py-3.5 rounded-full font-bold text-xs backdrop-blur-md border border-white/10 hover:bg-white/20 transition-all cursor-pointer"
          >
            View Pricing
          </button>
        </div>

        {/* Glassmorphic Stats Bar */}
        <div className="mt-12 w-full max-w-3xl border border-slate-800 bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center divide-y md:divide-y-0 md:divide-x divide-slate-800">
            {stats.map((stat, idx) => (
              <div key={idx} className={`${idx >= 2 ? 'pt-4 md:pt-0' : ''} ${idx === 1 ? 'pt-4 sm:pt-0 md:pt-0' : ''} flex flex-col justify-center`}>
                <span className="text-xl sm:text-2xl font-extrabold text-white bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
                  {stat.number}
                </span>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-1 sm:mt-1.5">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
