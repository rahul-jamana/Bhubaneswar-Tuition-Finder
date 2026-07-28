import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { Sun, Moon, Menu, X, BookOpen, User, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(AppContext);
  const [isOpen, setIsOpen] = useState(false);
  const [showAuthDropdown, setShowAuthDropdown] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    return `/dashboard/${user.role}`;
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-navbar">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg sm:text-xl tracking-tight text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-6 h-6 text-indigo-600 animate-float" />
              <span>Bhubaneswar <span className="text-slate-800 dark:text-white">Tuitions</span></span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/search" className="text-sm font-medium hover:text-indigo-600 transition-colors">Find Tutors</Link>
            <Link to="/post-tutor-profile" className="text-sm font-medium hover:text-blue-650 transition-colors text-blue-600 font-semibold dark:text-blue-400">Post Tutor Profile</Link>
            <Link to="/about" className="text-sm font-medium hover:text-indigo-600 transition-colors">About Us</Link>
            <Link to="/contact" className="text-sm font-medium hover:text-indigo-600 transition-colors">Contact</Link>

            {/* Light/Dark Toggle */}
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-slate-800" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {user ? (
              <div className="flex items-center gap-4">
                <Link 
                  to={getDashboardLink()} 
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wide text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition shadow-sm"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="relative">
                <button 
                  onClick={() => setShowAuthDropdown(!showAuthDropdown)}
                  className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 rounded-lg transition shadow-md"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </button>
                
                {showAuthDropdown && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl shadow-xl glass-card py-2 border border-slate-100 dark:border-slate-800 z-50">
                    <div className="px-4 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Students & Parents</div>
                    <Link 
                      to="/login/student" 
                      onClick={() => setShowAuthDropdown(false)} 
                      className="block px-4 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                    >
                      Student Login
                    </Link>
                    <Link 
                      to="/register/student" 
                      onClick={() => setShowAuthDropdown(false)} 
                      className="block px-4 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors border-b border-slate-100 dark:border-slate-800/50"
                    >
                      Student Register
                    </Link>
                    
                    <div className="px-4 py-1 mt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Tutors</div>
                    <Link 
                      to="/login/tutor" 
                      onClick={() => setShowAuthDropdown(false)} 
                      className="block px-4 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                    >
                      Tutor Login
                    </Link>
                    <Link 
                      to="/register/tutor" 
                      onClick={() => setShowAuthDropdown(false)} 
                      className="block px-4 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                    >
                      Tutor Register
                    </Link>
                    
                    <div className="border-t border-slate-100 dark:border-slate-800/50 mt-2 pt-1">
                      <Link 
                        to="/login/admin" 
                        onClick={() => setShowAuthDropdown(false)} 
                        className="block px-4 py-2 text-xs text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                      >
                        Admin Portal
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-3">
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-slate-800" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass-navbar border-t border-slate-100 dark:border-slate-800/50 px-4 pt-2 pb-4 space-y-2">
          <Link to="/search" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium hover:bg-slate-100 dark:hover:bg-slate-800">Find Tutors</Link>
          <Link to="/post-tutor-profile" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800">Post Tutor Profile</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium hover:bg-slate-100 dark:hover:bg-slate-800">About Us</Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium hover:bg-slate-100 dark:hover:bg-slate-800">Contact</Link>
          
          <div className="border-t border-slate-100 dark:border-slate-800/50 pt-2">
            {user ? (
              <div className="space-y-2">
                <Link 
                  to={getDashboardLink()} 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link 
                  to="/login/student" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center py-2 text-xs font-semibold border border-indigo-600 text-indigo-600 rounded-lg"
                >
                  Student Portal
                </Link>
                <Link 
                  to="/login/tutor" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg"
                >
                  Tutor Portal
                </Link>
                <Link 
                  to="/login/admin" 
                  onClick={() => setIsOpen(false)}
                  className="col-span-2 text-center py-1.5 text-xs text-slate-500 hover:underline"
                >
                  Admin Secure Login
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
