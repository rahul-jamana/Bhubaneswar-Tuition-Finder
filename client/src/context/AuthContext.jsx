import React, { createContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load user session on boot
  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      
      const res = await api.get('/auth/me');
      if (res.success) {
        setUser(res.user);
        setProfile(res.profile);
      } else {
        // Token has expired or is invalid
        logout();
      }
      setLoading(false);
    };

    fetchCurrentUser();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    const res = await api.post('/auth/login', { email, password });
    
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      setProfile(res.profile);
      setLoading(false);
      return { success: true, role: res.user.role };
    } else {
      setError(res.message);
      setLoading(false);
      return { success: false, message: res.message };
    }
  };

  // Register Student
  const registerStudent = async (studentData) => {
    setLoading(true);
    setError(null);
    const res = await api.post('/auth/register/student', studentData);
    
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      setProfile(res.profile);
      setLoading(false);
      return { success: true };
    } else {
      setError(res.message);
      setLoading(false);
      return { success: false, message: res.message };
    }
  };

  // Register Tutor
  const registerTutor = async (tutorData) => {
    setLoading(true);
    setError(null);
    const res = await api.post('/auth/register/tutor', tutorData);
    
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      setProfile(res.profile);
      setLoading(false);
      return { success: true };
    } else {
      setError(res.message);
      setLoading(false);
      return { success: false, message: res.message };
    }
  };

  // Update Profile
  const updateProfile = async (formData, role) => {
    setError(null);
    const endpoint = role === 'student' ? '/students/profile' : '/tutors/profile';
    const res = await api.put(endpoint, formData, true); // true indicates multipart file upload
    
    if (res.success) {
      setProfile(res.profile);
      return { success: true };
    } else {
      setError(res.message);
      return { success: false, message: res.message };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setProfile(null);
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        error,
        login,
        registerStudent,
        registerTutor,
        updateProfile,
        logout,
        setProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
