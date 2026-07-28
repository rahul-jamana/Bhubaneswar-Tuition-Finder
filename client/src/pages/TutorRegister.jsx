import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { User, Mail, Lock, Phone, BookOpen, GraduationCap, MapPin, DollarSign, Award, Sparkles } from 'lucide-react';

const areaCoordinates = {
  'Patia': { lat: 20.3533, lng: 85.8189 },
  'Nayapalli': { lat: 20.3004, lng: 85.8080 },
  'Jayadev Vihar': { lat: 20.3086, lng: 85.8242 },
  'Saheed Nagar': { lat: 20.2892, lng: 85.8441 },
  'Khandagiri': { lat: 20.2642, lng: 85.7876 },
  'Acharya Vihar': { lat: 20.2928, lng: 85.8290 },
  'Vani Vihar': { lat: 20.2910, lng: 85.8436 },
  'Chandrasekharpur': { lat: 20.3244, lng: 85.8180 },
  'Cuttack Road': { lat: 20.2635, lng: 85.8465 }
};

const TutorRegister = () => {
  const { registerTutor } = useContext(AuthContext);
  const { showToast } = useContext(AppContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    qualification: '',
    experience: '',
    subjects: '', // comma separated input
    classes: '', // comma separated input
    boards: ['CBSE'], // array
    fees: '',
    availability: ['Weekdays Evening'], // array
    teachingMode: ['offline'], // array
    area: 'Patia',
    latitude: 20.3533,
    longitude: 85.8189,
    bio: ''
  });
  
  const [loading, setLoading] = useState(false);

  // Sync coords when area changes
  useEffect(() => {
    const coords = areaCoordinates[formData.area];
    if (coords) {
      setFormData(prev => ({
        ...prev,
        latitude: coords.lat,
        longitude: coords.lng
      }));
    }
  }, [formData.area]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayChange = (e, field) => {
    const value = e.target.value;
    const isChecked = e.target.checked;
    
    setFormData(prev => {
      const currentList = [...prev[field]];
      if (isChecked) {
        return { ...prev, [field]: [...currentList, value] };
      } else {
        return { ...prev, [field]: currentList.filter(item => item !== value) };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, phone, qualification, fees, area, subjects, classes } = formData;

    if (!name || !email || !password || !phone || !qualification || !fees || !subjects || !classes) {
      showToast('Please fill in all required fields', 'warning');
      return;
    }

    // Split comma separated inputs to arrays
    const formattedSubjects = subjects.split(',').map(s => s.trim()).filter(Boolean);
    const formattedClasses = classes.split(',').map(c => c.trim()).filter(Boolean);

    const dataToSubmit = {
      ...formData,
      subjects: formattedSubjects,
      classes: formattedClasses,
      experience: Number(formData.experience) || 0,
      fees: Number(fees),
      latitude: Number(formData.latitude),
      longitude: Number(formData.longitude)
    };

    setLoading(true);
    const res = await registerTutor(dataToSubmit);
    setLoading(false);

    if (res.success) {
      showToast('Registration successful! Waiting for Admin verification.', 'success');
      navigate('/dashboard/tutor');
    } else {
      showToast(res.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4 py-12 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="w-full max-w-2xl p-8 border rounded-2xl shadow-lg glass-card">
        <div className="text-center space-y-2 mb-8">
          <h1 className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">Tutor Registration</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Register your profile to reach thousands of parents in Bhubaneswar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Credentials */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-3">1. Login Credentials & Basics</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="name"
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="Dr. Smruti Ranjan"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="smruti@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="password"
                    type="password"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="phone"
                    type="tel"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="9439123456"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Tutoring Details */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-3">2. Tutoring Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Highest Qualification *</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="qualification"
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="M.Sc. in Mathematics, B.Ed"
                    value={formData.qualification}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Years of Experience *</label>
                <div className="relative">
                  <Award className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="experience"
                    type="number"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="5"
                    value={formData.experience}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Subjects * (comma separated)</label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="subjects"
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="Mathematics, Physics, Chemistry"
                    value={formData.subjects}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Classes * (comma separated)</label>
                <div className="relative">
                  <Award className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="classes"
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="Class IX, Class X, Class XI"
                    value={formData.classes}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Monthly Tuition Fees (in INR) *</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="fees"
                    type="number"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="2000"
                    value={formData.fees}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Bhubaneswar Area Location *</label>
                <select
                  name="area"
                  className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData.area}
                  onChange={handleChange}
                >
                  {Object.keys(areaCoordinates).map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Preference Toggles */}
          <div>
            <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-3">3. Teaching Modes & Boards</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold block">Boards</label>
                <div className="flex flex-wrap gap-4 text-sm">
                  {['CBSE', 'ICSE', 'State Board', 'Other'].map(board => (
                    <label key={board} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        value={board}
                        checked={formData.boards.includes(board)}
                        onChange={(e) => handleArrayChange(e, 'boards')}
                        className="rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                      />
                      <span>{board}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold block">Teaching Mode</label>
                <div className="flex flex-wrap gap-4 text-sm">
                  {['online', 'offline', 'home'].map(mode => (
                    <label key={mode} className="flex items-center gap-1.5 cursor-pointer capitalize">
                      <input
                        type="checkbox"
                        value={mode}
                        checked={formData.teachingMode.includes(mode)}
                        onChange={(e) => handleArrayChange(e, 'teachingMode')}
                        className="rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                      />
                      <span>{mode}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 mt-4">
              <label className="text-xs font-semibold">Tutor Bio / Description</label>
              <textarea
                name="bio"
                rows="3"
                className="w-full px-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                placeholder="Share your teaching style, philosophy, and background..."
                value={formData.bio}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full py-3 mt-4 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-xl shadow-md transition duration-200"
          >
            {loading ? 'Submitting Application...' : 'Register as Tutor'}
            <Sparkles className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-850 text-center text-sm text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login/tutor" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TutorRegister;
