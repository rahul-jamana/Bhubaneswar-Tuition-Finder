import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../utils/api';
import { AuthContext } from './AuthContext';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { user, setProfile } = useContext(AuthContext);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [areas, setAreas] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Sync Dark/Light theme class
  useEffect(() => {
    const root = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Fetch filter dropdown lists
  const fetchFilters = async () => {
    const res = await api.get('/search/filters');
    if (res.success) {
      setAreas(res.areas || []);
      setSubjects(res.subjects || []);
      setClasses(res.classes || []);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  // Theme Toggler
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Search Tutors
  const searchTutors = async (filters) => {
    setSearchLoading(true);
    
    // Build query string
    const queryParams = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        queryParams.append(key, filters[key]);
      }
    });

    const res = await api.get(`/search?${queryParams.toString()}`);
    if (res.success) {
      setTutors(res.tutors);
    } else {
      showToast(res.message, 'error');
    }
    setSearchLoading(false);
    return res;
  };

  // Add/Remove Tutor from Favorites
  const toggleFavorite = async (tutorId) => {
    if (!user || user.role !== 'student') {
      showToast('Please log in as a student to add favorites', 'warning');
      return false;
    }

    const res = await api.post(`/students/favourites/${tutorId}`);
    if (res.success) {
      setProfile(res.profile); // Update the user profile structure containing favorites
      showToast(
        res.isFavourite ? 'Added to favorites' : 'Removed from favorites',
        'success'
      );
      return true;
    } else {
      showToast(res.message, 'error');
      return false;
    }
  };

  // Utility toast notification
  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        areas,
        subjects,
        classes,
        tutors,
        setTutors,
        searchLoading,
        searchTutors,
        toggleFavorite,
        notification,
        showToast,
        refreshFilters: fetchFilters
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
