import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';

// Layout components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

// Page components
import Home from './pages/Home';
import StudentLogin from './pages/StudentLogin';
import StudentRegister from './pages/StudentRegister';
import TutorLogin from './pages/TutorLogin';
import TutorRegister from './pages/TutorRegister';
import AdminLogin from './pages/AdminLogin';
import SearchTutors from './pages/SearchTutors';
import TutorDetails from './pages/TutorDetails';
import StudentDashboard from './pages/StudentDashboard';
import TutorDashboard from './pages/TutorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Contact from './pages/Contact';
import About from './pages/About';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import NotFound from './pages/NotFound';
import BecomeTutor from './pages/BecomeTutor';
import PostTutorProfile from './pages/PostTutorProfile';
import TutorSubmitted from './pages/TutorSubmitted';

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppProvider>
          <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
            {/* Header Navigation */}
            <Navbar />

            {/* Viewport Content */}
            <main className="flex-grow">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login/student" element={<StudentLogin />} />
                <Route path="/register/student" element={<StudentRegister />} />
                <Route path="/login/tutor" element={<TutorLogin />} />
                <Route path="/register/tutor" element={<TutorRegister />} />
                <Route path="/login/admin" element={<AdminLogin />} />
                <Route path="/search" element={<SearchTutors />} />
                <Route path="/tutor/:id" element={<TutorDetails />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsConditions />} />
                <Route path="/become-tutor" element={<BecomeTutor />} />
                <Route path="/post-tutor-profile" element={<PostTutorProfile />} />
                <Route path="/tutor-submitted" element={<TutorSubmitted />} />

                {/* Role Protected Dashboards */}
                <Route 
                  path="/dashboard/student" 
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/dashboard/tutor" 
                  element={
                    <ProtectedRoute allowedRoles={['tutor']}>
                      <TutorDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/dashboard/admin" 
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } 
                />

                {/* 404 Fallback */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            {/* Footer */}
            <Footer />

            {/* Global Toast Alert */}
            <Toast />
          </div>
        </AppProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
