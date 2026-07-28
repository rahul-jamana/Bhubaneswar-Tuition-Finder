import React, { useState, useEffect, useContext } from 'react';
import { api } from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { 
  BarChart3, Calendar, MessageSquare, Settings, Upload, Save, 
  MapPin, Star, User, BookOpen, Clock, Check, X, ShieldCheck 
} from 'lucide-react';

const TutorDashboard = () => {
  const { profile, updateProfile, showToast } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('bookings');
  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  // Profile Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    qualification: '',
    experience: '',
    subjects: '',
    classes: '',
    fees: '',
    area: '',
    latitude: '',
    longitude: '',
    bio: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  // Fetch Dashboard Stats & Bookings
  const loadDashboardData = async () => {
    setLoadingStats(true);
    const res = await api.get('/tutors/dashboard/analytics');
    if (res.success) {
      setAnalytics(res.analytics);
      setBookings(res.recentBookings || []);
    }
    setLoadingStats(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Pre-fill profile form fields
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        qualification: profile.qualification || '',
        experience: profile.experience || '',
        subjects: Array.isArray(profile.subjects) ? profile.subjects.join(', ') : '',
        classes: Array.isArray(profile.classes) ? profile.classes.join(', ') : '',
        fees: profile.fees || '',
        area: profile.area || '',
        latitude: profile.latitude || '',
        longitude: profile.longitude || '',
        bio: profile.bio || ''
      });
      setPhotoPreview(profile.photo || '');
    }
  }, [profile]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSaving(true);

    const formattedSubjects = formData.subjects.split(',').map(s => s.trim()).filter(Boolean);
    const formattedClasses = formData.classes.split(',').map(c => c.trim()).filter(Boolean);

    const data = new FormData();
    data.append('name', formData.name);
    data.append('phone', formData.phone);
    data.append('qualification', formData.qualification);
    data.append('experience', formData.experience);
    data.append('subjects', JSON.stringify(formattedSubjects));
    data.append('classes', JSON.stringify(formattedClasses));
    data.append('fees', formData.fees);
    data.append('area', formData.area);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);
    data.append('bio', formData.bio);
    
    if (photoFile) {
      data.append('photo', photoFile);
    }

    const res = await updateProfile(data, 'tutor');
    setProfileSaving(false);

    if (res.success) {
      showToast('Profile updated successfully!', 'success');
      loadDashboardData();
    } else {
      showToast(res.message || 'Profile update failed', 'error');
    }
  };

  // Manage Booking Statuses
  const handleBookingAction = async (bookingId, status) => {
    const note = prompt(`Enter optional reply notes for the student (status: ${status}):`);
    if (note === null) return; // cancel prompt

    const res = await api.put(`/bookings/${bookingId}`, {
      status,
      tutorNotes: note
    });

    if (res.success) {
      showToast(`Inquiry status updated to ${status}!`, 'success');
      loadDashboardData();
    } else {
      showToast(res.message || 'Failed to update status', 'error');
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/30',
      approved: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900/30',
      rejected: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-900/30',
      completed: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-900/30'
    };
    return styles[status] || '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors">
      
      {/* Verification Warning banner */}
      {profile && !profile.isVerified && (
        <div className="p-4 border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900/35 text-amber-800 dark:text-amber-300 rounded-2xl flex items-start gap-3 mb-8 shadow-sm">
          <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">Account Verification Pending</h4>
            <p className="text-xs text-slate-550 dark:text-slate-400 mt-0.5">
              Administrators are currently reviewing your qualifications. Once approved, your profile will become visible in the public Bhubaneswar directory search.
            </p>
          </div>
        </div>
      )}

      {/* Analytics Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Requests</span>
          <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{analytics?.totalBookings || 0}</p>
        </div>
        <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-slate-400">Pending Demos</span>
          <p className="text-3xl font-extrabold text-amber-500">{analytics?.pendingBookings || 0}</p>
        </div>
        <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-slate-400">Estimated Revenue</span>
          <p className="text-3xl font-extrabold text-emerald-500">INR {analytics?.estimatedEarnings || 0}</p>
        </div>
        <div className="p-5 border rounded-2xl glass-card text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-slate-400">Profile Rating</span>
          <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 flex items-center justify-center gap-1">
            <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
            {analytics?.rating || '0.0'}
          </p>
        </div>
      </section>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Side: Tabs */}
        <aside className="w-full lg:w-[250px] shrink-0 space-y-2">
          {/* Summary */}
          <div className="p-5 border rounded-2xl glass-card flex items-center gap-3 mb-4">
            <img
              src={photoPreview || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
              alt="Avatar"
              className="w-12 h-12 rounded-full object-cover border"
            />
            <div className="min-w-0">
              <h2 className="font-bold text-sm truncate">{profile?.name}</h2>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Tutor Profile</p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('bookings')}
            className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition ${activeTab === 'bookings' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
          >
            <Calendar className="w-4.5 h-4.5" />
            Demo Bookings
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition ${activeTab === 'settings' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
          >
            <Settings className="w-4.5 h-4.5" />
            Profile Settings
          </button>
        </aside>

        {/* Right Side: Tab Contents */}
        <main className="flex-1">
          {/* Tab 1: Bookings management */}
          {activeTab === 'bookings' && (
            <div className="p-6 border rounded-2xl glass-card space-y-6 shadow">
              <h1 className="text-xl font-bold border-b pb-3">Demo Class Requests</h1>
              
              {loadingStats ? (
                <div className="space-y-3">
                  {[1, 2].map(i => <div key={i} className="h-28 skeleton rounded-xl"></div>)}
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Calendar className="w-12 h-12 text-slate-350 mx-auto animate-float" />
                  <h3 className="font-bold">No Inquiries Found</h3>
                  <p className="text-xs text-slate-550">New student booking requests will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div key={booking._id} className="p-5 border border-slate-200 dark:border-slate-850 rounded-xl bg-white/30 dark:bg-slate-900/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm">Student: {booking.student?.name}</h4>
                          <span className={`px-2 py-0.5 text-[10px] font-bold border rounded-full uppercase tracking-wider ${getStatusStyle(booking.status)}`}>
                            {booking.status}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{booking.subject} &bull; Class: {booking.class}</p>
                        <p className="text-xs text-slate-500">
                          Date: {new Date(booking.preferredDate).toLocaleDateString()} &bull; Time: {booking.preferredTime}
                        </p>
                        {booking.studentNotes && (
                          <p className="text-xs text-slate-500 italic bg-white/40 dark:bg-slate-950/20 p-2 rounded-lg mt-1 border">Notes: "{booking.studentNotes}"</p>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 self-end sm:self-center">
                        {booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleBookingAction(booking._id, 'rejected')}
                              className="flex items-center justify-center p-2 border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-lg transition"
                              aria-label="Reject Demo"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleBookingAction(booking._id, 'approved')}
                              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition shadow"
                            >
                              <Check className="w-4 h-4" />
                              Accept Demo
                            </button>
                          </>
                        )}
                        {booking.status === 'approved' && (
                          <button
                            onClick={() => handleBookingAction(booking._id, 'completed')}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition shadow"
                          >
                            Mark Completed
                          </button>
                        )}
                        {booking.status === 'approved' && (
                          <a 
                            href={`tel:${booking.student?.phone}`}
                            className="px-3 py-2 border hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold rounded-lg transition"
                          >
                            Call Student
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Profile Settings */}
          {activeTab === 'settings' && (
            <div className="p-6 border rounded-2xl glass-card space-y-6 shadow">
              <h1 className="text-xl font-bold border-b pb-3">Tutor Configurations</h1>
              <form onSubmit={handleProfileSubmit} className="space-y-5">
                
                {/* Photo Upload */}
                <div className="flex items-center gap-4 border-b pb-4">
                  <img
                    src={photoPreview || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                    alt="Preview"
                    className="w-20 h-20 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <label className="flex items-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <Upload className="w-4 h-4 text-indigo-600" />
                      Upload Profile Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoChange}
                      />
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1">PNG, JPG or WEBP. Max 5MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Full Name *</label>
                    <input
                      name="name"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.name}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Phone Number *</label>
                    <input
                      name="phone"
                      type="tel"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Qualification */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Qualification *</label>
                    <input
                      name="qualification"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.qualification}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Experience */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Experience (Years) *</label>
                    <input
                      name="experience"
                      type="number"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.experience}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Subjects */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Subjects * (comma separated)</label>
                    <input
                      name="subjects"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.subjects}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Classes */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Classes * (comma separated)</label>
                    <input
                      name="classes"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.classes}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Fees */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Monthly Tuition Fees (INR) *</label>
                    <input
                      name="fees"
                      type="number"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.fees}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Area */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Bhubaneswar Area *</label>
                    <input
                      name="area"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.area}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Latitude */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Location Latitude Coordinates</label>
                    <input
                      name="latitude"
                      type="number"
                      step="any"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.latitude}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Longitude */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Location Longitude Coordinates</label>
                    <input
                      name="longitude"
                      type="number"
                      step="any"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.longitude}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Detailed Bio</label>
                  <textarea
                    name="bio"
                    rows="3"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm"
                    value={formData.bio}
                    onChange={handleInputChange}
                  />
                </div>

                <button
                  type="submit"
                  disabled={profileSaving}
                  className="flex items-center justify-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs shadow transition ml-auto"
                >
                  <Save className="w-4 h-4" />
                  {profileSaving ? 'Saving Updates...' : 'Save Configuration'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default TutorDashboard;
