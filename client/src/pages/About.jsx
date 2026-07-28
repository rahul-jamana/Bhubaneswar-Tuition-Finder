import React from 'react';
import { BookOpen, Users, Compass, ShieldCheck } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-12 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="text-center space-y-3">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-indigo-600 dark:text-indigo-400">Our Story & Mission</h1>
        <p className="max-w-lg mx-auto text-sm sm:text-base text-slate-500">Empowering student success across Bhubaneswar since 2026</p>
      </div>

      {/* Grid segments */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center border-b pb-12">
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Connecting Mind to Mind</h2>
          <p>
            Bhubaneswar Tuition Finder was built out of a simple need: parents were finding it hard to verify home tutors, while qualified educators had no centralized tool to discover student requirements nearby.
          </p>
          <p>
            Our platform provides a secure, fully mapped, and review-backed directory connecting students directly with verified instructors. By removing middlemen agencies and introducing interactive map searches, we save time and money for families.
          </p>
        </div>
        <div className="h-[250px] border rounded-2xl glass-card flex items-center justify-center p-8 text-center bg-indigo-500/5 select-none animate-float">
          <BookOpen className="w-24 h-24 text-indigo-600/30" />
        </div>
      </section>

      {/* Value props */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
        <div className="space-y-3 p-5 border rounded-xl glass-card">
          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center mx-auto">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base">Local Focus</h3>
          <p className="text-xs text-slate-500">Specially optimized for Bhubaneswar coordinates and neighborhoods like Patia, Nayapalli, and Saheed Nagar.</p>
        </div>

        <div className="space-y-3 p-5 border rounded-xl glass-card">
          <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base">Verified Credentials</h3>
          <p className="text-xs text-slate-500">Every listing goes through admin vetting of degrees, photo IDs, and contact points.</p>
        </div>

        <div className="space-y-3 p-5 border rounded-xl glass-card">
          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-lg flex items-center justify-center mx-auto">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base">Direct Tutors Contact</h3>
          <p className="text-xs text-slate-500">Get call numbers, direct WhatsApp buttons, and request demo timings immediately.</p>
        </div>
      </section>
    </div>
  );
};

export default About;
