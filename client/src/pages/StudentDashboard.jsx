import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { api } from '../utils/api';
import { 
  Calendar, Heart, History, User, Settings, Phone, 
  MapPin, Star, AlertCircle, Save, Upload, Sparkles 
} from 'lucide-react';

const StudentDashboard = () => {
  const { profile, updateProfile, showToast } = useContext(AuthContext);
  const { toggleFavorite } = useContext(AppContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Profile Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    parentName: '',
    class: 'Class X',
    board: 'CBSE',
    area: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  // Load bookings
  const loadBookings = async () => {
    setLoadingBookings(true);
    const res = await api.get('/bookings/student');
    if (res.success) {
      setBookings(res.bookings || []);
    }
    setLoadingBookings(false);
  };

  useEffect(() => {
    loadBookings();
  }, []);

  // Pre-fill profile data
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        parentName: profile.parentName || '',
        class: profile.class || 'Class X',
        board: profile.board || 'CBSE',
        area: profile.area || ''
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

    const data = new FormData();
    data.append('name', formData.name);
    data.append('phone', formData.phone);
    data.append('parentName', formData.parentName);
    data.append('class', formData.class);
    data.append('board', formData.board);
    data.append('area', formData.area);
    if (photoFile) {
      data.append('photo', photoFile);
    }

    const res = await updateProfile(data, 'student');
    setProfileSaving(false);

    if (res.success) {
      showToast('Profile updated successfully!', 'success');
    } else {
      showToast(res.message || 'Profile update failed', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/30',
      approved: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900/30',
      rejected: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-900/30',
      completed: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-900/30'
    };

    return (
      <span className={`px-2 py-0.5 text-xs font-bold border rounded-full uppercase tracking-wider ${styles[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Side: Navigation Tabs */}
        <aside className="w-full lg:w-[250px] shrink-0 space-y-2">
          {/* User Quick summary */}
          <div className="p-5 border rounded-2xl glass-card flex items-center gap-3 mb-4">
            <img
              src={photoPreview || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
              alt="Avatar"
              className="w-12 h-12 rounded-full object-cover border"
            />
            <div className="min-w-0">
              <h2 className="font-bold text-sm truncate">{profile?.name}</h2>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Student Profile</p>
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
            onClick={() => setActiveTab('favorites')}
            className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition ${activeTab === 'favorites' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
          >
            <Heart className="w-4.5 h-4.5" />
            Favorite Tutors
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
          
          {/* Tab 1: Bookings list */}
          {activeTab === 'bookings' && (
            <div className="p-6 border rounded-2xl glass-card space-y-6 shadow">
              <div className="border-b pb-3 flex justify-between items-center">
                <h1 className="text-xl font-bold">Requested Demo Classes</h1>
                <Link to="/search" className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm">Find More Tutors</Link>
              </div>

              {loadingBookings ? (
                <div className="space-y-3">
                  {[1, 2].map(i => <div key={i} className="h-28 skeleton rounded-xl"></div>)}
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Calendar className="w-12 h-12 text-slate-300 mx-auto animate-float" />
                  <h3 className="font-bold text-slate-700 dark:text-slate-350">No Demo Bookings Yet</h3>
                  <p className="text-xs text-slate-500">Go to the tutors catalog page to book a session.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div key={booking._id} className="p-5 border border-slate-200 dark:border-slate-850 rounded-xl bg-white/30 dark:bg-slate-900/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex gap-4 items-center">
                        <img
                          src={booking.tutor?.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                          alt={booking.tutor?.name}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-sm">{booking.tutor?.name}</h3>
                            {getStatusBadge(booking.status)}
                          </div>
                          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            {booking.subject} &bull; {booking.class}
                          </p>
                          <p className="text-xs text-slate-500">
                            Date: {new Date(booking.preferredDate).toLocaleDateString()} &bull; Time: {booking.preferredTime}
                          </p>
                          {booking.tutorNotes && (
                            <p className="text-[11px] text-indigo-500 font-medium">Tutor reply: "{booking.tutorNotes}"</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 self-end sm:self-center">
                        <Link 
                          to={`/tutor/${booking.tutor?._id}`} 
                          className="px-3 py-1.5 border hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold rounded-lg transition"
                        >
                          View Tutor
                        </Link>
                        {booking.status === 'approved' && (
                          <a 
                            href={`tel:${booking.tutor?.phone}`}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                          >
                            Call Tutor
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Favorites list */}
          {activeTab === 'favorites' && (
            <div className="p-6 border rounded-2xl glass-card space-y-6 shadow">
              <h1 className="text-xl font-bold border-b pb-3">Favorite Tutors</h1>
              {!profile?.favourites || profile.favourites.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Heart className="w-12 h-12 text-rose-300 mx-auto animate-float" />
                  <h3 className="font-bold text-slate-700 dark:text-slate-350">No Saved Tutors</h3>
                  <p className="text-xs text-slate-500">Add tutors to your favorites from their details profiles.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile.favourites.map((tutor) => (
                    <div key={tutor._id} className="p-4 border rounded-xl bg-white/30 dark:bg-slate-900/30 flex gap-3 hover:shadow-sm transition">
                      <img
                        src={tutor.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                        alt={tutor.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <h4 className="font-bold text-sm truncate">{tutor.name}</h4>
                        <p className="text-[10px] text-slate-500 truncate">{tutor.qualification}</p>
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                          <span className="text-indigo-600 dark:text-indigo-400">INR {tutor.fees}/mo</span>
                          <span>&bull;</span>
                          <span className="text-slate-400">{tutor.area}</span>
                        </div>
                        <div className="flex gap-2 pt-2 justify-end">
                          <button
                            onClick={() => toggleFavorite(tutor._id)}
                            className="px-2 py-1 text-[10px] border border-rose-200 text-rose-600 dark:border-rose-900/30 rounded"
                          >
                            Remove
                          </button>
                          <Link
                            to={`/tutor/${tutor._id}`}
                            className="px-2.5 py-1 text-[10px] bg-indigo-600 text-white rounded font-bold"
                          >
                            Profile
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Settings profile updates */}
          {activeTab === 'settings' && (
            <div className="p-6 border rounded-2xl glass-card space-y-6 shadow">
              <h1 className="text-xl font-bold border-b pb-3">Student Settings</h1>
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                {/* Photo upload */}
                <div className="flex items-center gap-4">
                  <img
                    src={photoPreview || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                    alt="Preview"
                    className="w-20 h-20 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <label className="flex items-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <Upload className="w-4 h-4 text-indigo-600" />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoChange}
                      />
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1">PNG, JPG, or WEBP. Max 5MB.</p>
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

                  {/* Parent Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Parent / Guardian Name</label>
                    <input
                      name="parentName"
                      type="text"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.parentName}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Area */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Area in Bhubaneswar *</label>
                    <input
                      name="area"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                      value={formData.area}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Class */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Class / Grade *</label>
                    <select
                      name="class"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                      value={formData.class}
                      onChange={handleInputChange}
                    >
                      {['Class I - V', 'Class VI', 'Class VII', 'Class VIII', 'Class IX', 'Class X', 'Class XI', 'Class XII', 'JEE/NEET Coaching'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Board */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">School Board *</label>
                    <select
                      name="board"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                      value={formData.board}
                      onChange={handleInputChange}
                    >
                      {['CBSE', 'ICSE', 'State Board', 'Other'].map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={profileSaving}
                  className="flex items-center justify-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs shadow transition ml-auto"
                >
                  <Save className="w-4 h-4" />
                  {profileSaving ? 'Saving Changes...' : 'Save Profile'}
                </button>
              </form>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
