import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Home, Search, ShieldCheck } from 'lucide-react';

const TutorSubmitted = () => {
  const location = useLocation();
  const displayMessage = (location.state && location.state.message) || 'Your profile has been submitted and is awaiting admin verification. Once approved, it will appear in tutor search results.';

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center bg-white text-slate-900 transition-colors">
      <div className="max-w-md p-8 border border-slate-200 rounded-2xl bg-white shadow-xl space-y-6 animate-float">
        <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10 animate-pulse" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-teal-600">Profile Submitted Successfully</h1>
          <p className="text-sm font-semibold text-slate-500 flex items-center justify-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Verification Queue Pending
          </p>
        </div>

        <p className="text-sm text-slate-500 leading-relaxed border-t border-b border-slate-100 py-4">
          {displayMessage}
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link
            to="/search"
            className="flex items-center justify-center gap-1.5 px-5 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition shadow-sm"
          >
            <Search className="w-4 h-4" />
            Find Tutors
          </Link>
          <Link 
            to="/" 
            className="flex items-center justify-center gap-1.5 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs shadow transition"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TutorSubmitted;
