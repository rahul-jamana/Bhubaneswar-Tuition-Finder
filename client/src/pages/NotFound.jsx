import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="space-y-6 max-w-md p-8 border rounded-2xl glass-card shadow-lg">
        <BookOpen className="w-16 h-16 text-indigo-600 dark:text-indigo-400 mx-auto animate-float" />
        <h1 className="text-6xl font-extrabold text-indigo-600 dark:text-indigo-400">404</h1>
        <h2 className="text-2xl font-bold">Page Not Found</h2>
        <p className="text-sm text-slate-500">The link you followed may be broken or the page has been moved.</p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow transition"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
