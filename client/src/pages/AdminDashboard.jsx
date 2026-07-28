import React, { useState, useEffect, useContext } from 'react';
import { api } from '../utils/api';
import { AppContext } from '../context/AppContext';
import { 
  ShieldCheck, Users, Calendar, Star, Check, X, 
  Trash2, Mail, MapPin, Search, AlertCircle 
} from 'lucide-react';

const AdminDashboard = () => {
  const { showToast } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('pending');
  const [stats, setStats] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [students, setStudents] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load Dashboard Analytics Stats
  const loadStats = async () => {
    const res = await api.get('/admin/dashboard/stats');
    if (res.success) {
      setStats(res.stats);
    }
  };

  // Load Tutors list based on verification status
  const loadTutors = async (status = '') => {
    const res = await api.get(`/admin/tutors?status=${status}`);
    if (res.success) {
      setTutors(res.tutors || []);
    }
  };

  // Load Students list
  const loadStudents = async () => {
    const res = await api.get('/admin/students');
    if (res.success) {
      setStudents(res.students || []);
    }
  };

  // Load Reviews list
  const loadReviews = async () => {
    const res = await api.get('/admin/reviews');
    if (res.success) {
      setReviews(res.reviews || []);
    }
  };

  // Initial load
  useEffect(() => {
    const initializeAdminData = async () => {
      setLoading(true);
      await loadStats();
      if (activeTab === 'pending') {
        await loadTutors('pending');
      } else if (activeTab === 'tutors') {
        await loadTutors();
      } else if (activeTab === 'students') {
        await loadStudents();
      } else if (activeTab === 'reviews') {
        await loadReviews();
      }
      setLoading(false);
    };

    initializeAdminData();
  }, [activeTab]);

  // Approve Tutor
  const handleVerifyTutor = async (tutorId, state) => {
    const res = await api.put(`/admin/tutors/${tutorId}/verify`, { isVerified: state });
    if (res.success) {
      showToast(`Tutor status set successfully!`, 'success');
      loadStats();
      // Reload current tab tutors list
      loadTutors(activeTab === 'pending' ? 'pending' : '');
    } else {
      showToast(res.message || 'Failed to update tutor status', 'error');
    }
  };

  // Delete Review
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    
    const res = await api.delete(`/admin/reviews/${reviewId}`);
    if (res.success) {
      showToast('Review deleted successfully!', 'success');
      loadStats();
      loadReviews();
    } else {
      showToast(res.message || 'Failed to delete review', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="flex items-center gap-3 border-b pb-4 mb-8">
        <div className="p-2.5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Platform Operations Console</h1>
          <p className="text-xs text-slate-500">Manage verified listings, student review streams, and dashboard analytics</p>
        </div>
      </div>

      {/* Analytics widgets */}
      {stats && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400">Pending Approvals</span>
            <p className="text-3xl font-extrabold text-amber-500">{stats.tutors?.pending || 0}</p>
          </div>
          <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400">Verified Tutors</span>
            <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{stats.tutors?.verified || 0}</p>
          </div>
          <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400">Registered Students</span>
            <p className="text-3xl font-extrabold text-emerald-500">{stats.students || 0}</p>
          </div>
          <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Bookings</span>
            <p className="text-3xl font-extrabold text-slate-800 dark:text-slate-200">{stats.bookings?.total || 0}</p>
          </div>
        </section>
      )}

      {/* Navigation tabs */}
      <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 gap-2 mb-6">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition ${activeTab === 'pending' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500'}`}
        >
          Verification Queue ({stats?.tutors?.pending || 0})
        </button>
        <button
          onClick={() => setActiveTab('tutors')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition ${activeTab === 'tutors' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500'}`}
        >
          All Tutors ({stats?.tutors?.total || 0})
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition ${activeTab === 'students' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500'}`}
        >
          All Students ({stats?.students || 0})
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition ${activeTab === 'reviews' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500'}`}
        >
          Review Moderation ({stats?.reviews || 0})
        </button>
      </div>

      {/* Tab Panels */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => <div key={i} className="h-28 skeleton rounded-xl"></div>)}
        </div>
      ) : (
        <div className="p-6 border rounded-2xl glass-card shadow-lg bg-white/40 dark:bg-slate-900/40">
          
          {/* Queue Tab */}
          {activeTab === 'pending' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold border-b pb-2">Pending Tutor Profile Reviews</h2>
              {tutors.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm">
                  <Check className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                  Verification queue is empty. Excellent work!
                </div>
              ) : (
                <div className="space-y-4">
                  {tutors.map(t => (
                    <div key={t._id} className="p-5 border rounded-xl bg-white dark:bg-slate-900 flex flex-col md:flex-row justify-between gap-4">
                      <div className="space-y-1.5 text-sm">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-base">{t.name}</h3>
                          <span className="px-2 py-0.5 text-[9px] font-bold text-amber-800 bg-amber-50 rounded">Pending Approval</span>
                        </div>
                        <p className="text-xs text-slate-500">Email: {t.user?.email} &bull; Phone: {t.phone}</p>
                        <p className="text-xs text-slate-650 font-semibold"><span className="text-slate-400">Quals:</span> {t.qualification} &bull; <span className="text-slate-400">Exp:</span> {t.experience} Years</p>
                        <p className="text-xs text-slate-650"><span className="text-slate-400">Subjects:</span> {t.subjects.join(', ')}</p>
                        <p className="text-xs text-slate-650"><span className="text-slate-400">Area:</span> {t.area} (fees: INR {t.fees}/mo)</p>
                      </div>
                      
                      <div className="flex gap-2 self-end md:self-center">
                        <button
                          onClick={() => handleVerifyTutor(t._id, true)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                        >
                          Approve Profile
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All Tutors Tab */}
          {activeTab === 'tutors' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold border-b pb-2">Full Tutors Index</h2>
              <div className="space-y-4">
                {tutors.map(t => (
                  <div key={t._id} className="p-4 border rounded-xl bg-white dark:bg-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold">{t.name}</h4>
                        {t.isVerified ? (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 rounded border">Verified</span>
                        ) : (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 rounded border">Pending</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">Email: {t.user?.email} &bull; Location: {t.area}</p>
                    </div>

                    <div className="flex gap-2">
                      {t.isVerified ? (
                        <button
                          onClick={() => handleVerifyTutor(t._id, false)}
                          className="px-3 py-1.5 border border-red-200 text-red-600 text-xs font-bold rounded-lg"
                        >
                          Revoke Verification
                        </button>
                      ) : (
                        <button
                          onClick={() => handleVerifyTutor(t._id, true)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg"
                        >
                          Approve Profile
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Students Tab */}
          {activeTab === 'students' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold border-b pb-2">Registered Students Index</h2>
              <div className="space-y-4">
                {students.map(s => (
                  <div key={s._id} className="p-4 border rounded-xl bg-white dark:bg-slate-900 text-sm">
                    <h4 className="font-bold">{s.name}</h4>
                    <p className="text-xs text-slate-500">Email: {s.user?.email} &bull; Phone: {s.phone}</p>
                    <p className="text-xs text-slate-650 font-semibold mt-1">Class: {s.class} &bull; Board: {s.board} &bull; Location: {s.area}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews tab */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold border-b pb-2">Moderate Ratings & Reviews</h2>
              {reviews.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm">No reviews left on the platform yet.</div>
              ) : (
                <div className="space-y-4">
                  {reviews.map(rev => (
                    <div key={rev._id} className="p-4 border rounded-xl bg-white dark:bg-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 dark:text-slate-200">From: {rev.student?.name}</span>
                          <span className="text-slate-400">&bull;</span>
                          <span className="font-bold text-indigo-600">To: {rev.tutor?.name}</span>
                        </div>
                        <div className="flex gap-0.5 text-amber-500">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200 dark:text-slate-800'}`} />
                          ))}
                        </div>
                        <p className="italic text-slate-600 dark:text-slate-450 mt-1">"{rev.reviewText}"</p>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteReview(rev._id)}
                        className="p-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition"
                        aria-label="Delete Review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
