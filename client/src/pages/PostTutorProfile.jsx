import React, { useState, useRef, useMemo, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { api } from '../utils/api';
import { 
  User, Mail, Phone, GraduationCap, Award, MapPin, 
  DollarSign, FileText, CheckCircle2, AlertCircle, 
  Map, Eye, Save, Send, Sparkles, X, ChevronRight, Upload, Calendar, BookOpen, Star
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const bluePinIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png', // Indigo blue location pin
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -34]
});

const DEFAULT_COORDS = { lat: 20.3086, lng: 85.8242 }; // Jayadev Vihar, Bhubaneswar

const PostTutorProfile = () => {
  const { showToast } = useContext(AppContext);
  const navigate = useNavigate();

  // Wizard active section state
  const [section, setSection] = useState('personal');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'Male',
    dob: '', // Date of Birth
    qualification: '',
    college: '',
    specialization: '', // Specialization
    experience: '',
    bio: '', // Maximum 500 characters
    subjects: [], // array
    classes: [], // array (1-12, JEE, NEET, College)
    boards: [], // array
    teachingMode: [], // array
    languages: '', // comma-separated
    area: 'Jayadev Vihar',
    address: '',
    pincode: '',
    latitude: DEFAULT_COORDS.lat,
    longitude: DEFAULT_COORDS.lng,
    fees: '',
    demoAvailable: 'false',
    availabilityDays: [], // array
    availabilityTimeSlots: '', // comma-separated
  });

  // Files & Previews
  const [files, setFiles] = useState({
    photo: null,
    certificate: null,
    idProof: null
  });
  const [previews, setPreviews] = useState({
    photo: '',
    certificate: '',
    idProof: ''
  });

  // UI state variables
  const [loading, setLoading] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Draggable Marker references
  const markerRef = useRef(null);
  const mapEventHandlers = useMemo(() => ({
    dragend() {
      const marker = markerRef.current;
      if (marker != null) {
        const newLatLng = marker.getLatLng();
        setFormData(prev => ({
          ...prev,
          latitude: parseFloat(newLatLng.lat.toFixed(6)),
          longitude: parseFloat(newLatLng.lng.toFixed(6))
        }));
      }
    },
  }), []);

  // Multi-select arrays
  const handleToggleArray = (value, field) => {
    setFormData(prev => {
      const list = [...prev[field]];
      if (list.includes(value)) {
        return { ...prev, [field]: list.filter(item => item !== value) };
      } else {
        return { ...prev, [field]: [...list, value] };
      }
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Bio character count check (Max 500)
    if (name === 'bio' && value.length > 500) {
      return;
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('File size must be under 5MB', 'error');
        return;
      }
      setFiles(prev => ({ ...prev, [field]: file }));
      setPreviews(prev => ({ ...prev, [field]: URL.createObjectURL(file) }));
    }
  };

  // Real-time Form Validation
  const validateForm = () => {
    const errors = {};
    if (!formData.name) errors.name = 'Full name is required';
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Valid email is required';
    if (!formData.phone || formData.phone.length < 10) errors.phone = 'Mobile number must be at least 10 digits';
    if (!formData.dob) errors.dob = 'Date of birth is required';
    if (!formData.qualification) errors.qualification = 'Highest qualification is required';
    if (!formData.subjects.length) errors.subjects = 'Select at least one subject';
    if (!formData.classes.length) errors.classes = 'Select at least one class option';
    if (!formData.boards.length) errors.boards = 'Select at least one board option';
    if (!formData.fees || Number(formData.fees) <= 0) errors.fees = 'Please enter valid monthly fees';
    if (!formData.address) errors.address = 'Full address is required';
    if (!formData.pincode || formData.pincode.length !== 6) errors.pincode = 'Pincode must be exactly 6 digits';
    if (!formData.bio) errors.bio = 'Short bio is required';
    if (!files.photo && !previews.photo) errors.photo = 'Profile photo is required';
    if (!files.certificate) errors.certificate = 'Qualification certificate is required';
    if (!files.idProof) errors.idProof = 'ID Proof document is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Onboarding submit controller handler
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) {
      showToast('Please resolve validation errors before posting', 'warning');
      return;
    }

    setLoading(true);
    
    // Construct FormData for multipart upload
    const data = new FormData();
    data.append('name', formData.name);
    data.append('email', formData.email);
    data.append('phone', formData.phone);
    data.append('gender', formData.gender);
    data.append('dob', formData.dob);
    data.append('qualification', formData.qualification);
    data.append('college', formData.college);
    data.append('specialization', formData.specialization);
    data.append('experience', formData.experience || 0);
    data.append('bio', formData.bio);
    data.append('subjects', JSON.stringify(formData.subjects));
    data.append('classes', JSON.stringify(formData.classes));
    data.append('boards', JSON.stringify(formData.boards));
    
    // Normalize modes
    const normalizedModes = formData.teachingMode.map(m => m.toLowerCase());
    data.append('teachingMode', JSON.stringify(normalizedModes));
    
    const parsedLangs = formData.languages.split(',').map(l => l.trim()).filter(Boolean);
    const parsedSlots = formData.availabilityTimeSlots.split(',').map(s => s.trim()).filter(Boolean);
    
    data.append('languages', JSON.stringify(parsedLangs));
    data.append('area', formData.area);
    data.append('address', formData.address);
    data.append('pincode', formData.pincode);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);
    data.append('fees', formData.fees);
    data.append('demoAvailable', formData.demoAvailable === 'true');
    
    const availabilityData = [
      ...formData.availabilityDays,
      ...parsedSlots
    ];
    data.append('availability', JSON.stringify(availabilityData));

    // Append file objects
    if (files.photo) data.append('photo', files.photo);
    if (files.certificate) data.append('certificate', files.certificate);
    if (files.idProof) data.append('idProof', files.idProof);

    const res = await api.post('/tutors', data, true);
    setLoading(false);

    if (res.success) {
      showToast('Profile posted successfully!', 'success');
      
      // Redirect to Success landing with custom message
      navigate('/tutor-submitted', {
        state: { 
          message: 'Your tutor profile has been submitted successfully. It will be visible to students after admin approval.' 
        }
      });
    } else {
      showToast(res.message || 'Submission failed. Please check details.', 'error');
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem('tutor_profile_draft', JSON.stringify(formData));
    showToast('Tutor profile draft saved successfully!', 'success');
  };

  // Load draft if exists
  useEffect(() => {
    const draft = localStorage.getItem('tutor_profile_draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        setFormData(prev => ({ ...prev, ...parsed }));
        showToast('Restored draft content', 'info');
      } catch (err) {}
    }
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 transition-colors py-12 px-4 sm:px-6 lg:px-8">
      {/* 1. Header */}
      <div className="max-w-4xl mx-auto text-center space-y-4 mb-12">
        <h1 className="text-4xl font-extrabold text-teal-600 tracking-tight">Post Tutor Profile</h1>
        <p className="max-w-xl mx-auto text-slate-500 text-sm sm:text-base">
          Fill out the onboarding application forms below, verify your location, and post your profile.
        </p>
      </div>

      {/* 2. Step Navigator */}
      <div className="max-w-4xl mx-auto flex border-b border-slate-200 gap-2 mb-8 text-sm font-semibold select-none overflow-x-auto whitespace-nowrap">
        {[
          { id: 'personal', label: '👤 Personal Details' },
          { id: 'professional', label: '🎓 Education & Qualification' },
          { id: 'teaching', label: '📚 Teaching Details' },
          { id: 'location', label: '📍 Bhubaneswar Location' },
          { id: 'pricing', label: '💰 Fees & Documents' }
        ].map(step => (
          <button
            key={step.id}
            onClick={() => setSection(step.id)}
            className={`pb-3 px-4 border-b-2 transition ${section === step.id ? 'border-teal-600 text-teal-600 font-bold' : 'border-transparent text-slate-400'}`}
          >
            {step.label}
          </button>
        ))}
      </div>

      {/* 3. Main Form Card */}
      <div className="max-w-4xl mx-auto p-8 border border-slate-150 rounded-2xl bg-white shadow-md relative">
        {loading && (
          <div className="absolute inset-0 bg-white/70 z-50 flex items-center justify-center rounded-2xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-bold text-teal-600">Submitting Profile details...</p>
            </div>
          </div>
        )}

        {/* Section 1: Personal Details */}
        {section === 'personal' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-teal-600 border-b pb-2 flex items-center gap-1.5"><User className="w-5 h-5" /> Personal Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <label className="font-semibold block">Full Name *</label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Prof. Sonali Pradhan"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.name ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-teal-500'}`}
                  value={formData.name}
                  onChange={handleInputChange}
                />
                {formErrors.name && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.name}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Email Address *</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="sonali@example.com"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.email ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.email}
                  onChange={handleInputChange}
                />
                {formErrors.email && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Mobile Number *</label>
                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="9876543210"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.phone ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                {formErrors.phone && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.phone}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block flex items-center gap-1"><Calendar className="w-4 h-4 text-teal-600" /> Date of Birth *</label>
                <input
                  name="dob"
                  type="date"
                  required
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.dob ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.dob}
                  onChange={handleInputChange}
                />
                {formErrors.dob && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.dob}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Gender *</label>
                <select
                  name="gender"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.gender}
                  onChange={handleInputChange}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Profile Avatar Upload */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-sm font-semibold block">Profile Photo Upload *</label>
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                  {previews.photo ? (
                    <img src={previews.photo} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                
                <div>
                  <label className="flex items-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-50 transition border-teal-200 text-teal-600 bg-white">
                    <Upload className="w-4 h-4" />
                    Select Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, 'photo')}
                    />
                  </label>
                  <p className="text-[10px] text-slate-400 mt-1">Accept JPG, PNG, WEBP. Max size 5MB.</p>
                  {formErrors.photo && <p className="text-xs text-red-500 flex items-center gap-0.5 mt-1"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.photo}</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => setSection('professional')}
                className="flex items-center gap-1 px-5 py-2.5 bg-teal-600 text-white font-bold rounded-xl text-xs hover:bg-teal-700 shadow"
              >
                Next Section
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section 2: Education & Bio */}
        {section === 'professional' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-teal-600 border-b pb-2 flex items-center gap-1.5"><GraduationCap className="w-5 h-5" /> Education & Experience</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <label className="font-semibold block">Highest Qualification *</label>
                <input
                  name="qualification"
                  type="text"
                  required
                  placeholder="M.Tech in CS / M.Sc in Mathematics"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.qualification ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.qualification}
                  onChange={handleInputChange}
                />
                {formErrors.qualification && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.qualification}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">College / University</label>
                <input
                  name="college"
                  type="text"
                  placeholder="IIT Bhubaneswar / Ravenshaw University"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.college}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Specialization / Department</label>
                <input
                  name="specialization"
                  type="text"
                  placeholder="e.g. Applied Mathematics, Organic Chemistry"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.specialization}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Years of Teaching Experience *</label>
                <input
                  name="experience"
                  type="number"
                  placeholder="e.g. 6"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.experience}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Bio with 500 Limit Counter */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between items-center">
                <label className="font-semibold block">Short Bio * (Max 500 characters)</label>
                <span className={`text-xs ${formData.bio.length >= 450 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                  {formData.bio.length} / 500
                </span>
              </div>
              <textarea
                name="bio"
                rows="4"
                required
                placeholder="Give students a brief summary of your tutoring style, standard notes, and target score approach..."
                className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.bio ? 'border-red-500' : 'border-slate-200'}`}
                value={formData.bio}
                onChange={handleInputChange}
              />
              {formErrors.bio && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.bio}</p>}
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setSection('personal')}
                className="px-5 py-2 border border-slate-200 font-bold rounded-xl text-xs hover:bg-slate-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setSection('teaching')}
                className="flex items-center gap-1 px-5 py-2.5 bg-teal-600 text-white font-bold rounded-xl text-xs hover:bg-teal-700 shadow"
              >
                Next Section
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section 3: Teaching Details */}
        {section === 'teaching' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-teal-600 border-b pb-2 flex items-center gap-1.5"><BookOpen className="w-5 h-5" /> Teaching Details</h2>
            
            <div className="space-y-4 text-sm">
              {/* Subjects Multi Select */}
              <div className="space-y-2">
                <label className="font-semibold block">Subjects taught * (Select all that apply)</label>
                <div className="flex flex-wrap gap-2">
                  {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Science', 'Computer Science', 'English', 'Odia', 'Sanskrit', 'History', 'Geography', 'Economics'].map(sub => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => handleToggleArray(sub, 'subjects')}
                      className={`px-3 py-1.5 border rounded-lg text-xs font-semibold transition ${formData.subjects.includes(sub) ? 'bg-teal-50 border-teal-500 text-teal-600 font-bold' : 'bg-white hover:bg-slate-50 text-slate-500'}`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
                {formErrors.subjects && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.subjects}</p>}
              </div>

              {/* Classes Checkboxes (1–12, JEE, NEET, College) */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-semibold block">Classes Covered *</label>
                <div className="flex flex-wrap gap-2">
                  {['Class 1-5', 'Class 6-8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'JEE Coaching', 'NEET Coaching', 'College'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleToggleArray(c, 'classes')}
                      className={`px-3 py-1.5 border rounded-lg text-xs font-semibold transition ${formData.classes.includes(c) ? 'bg-teal-50 border-teal-500 text-teal-600 font-bold' : 'bg-white hover:bg-slate-50 text-slate-500'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                {formErrors.classes && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.classes}</p>}
              </div>

              {/* Board Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-semibold block">School Board *</label>
                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  {['CBSE', 'ICSE', 'CHSE Odisha', 'State Board'].map(board => (
                    <label key={board} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        value={board}
                        checked={formData.boards.includes(board)}
                        onChange={(e) => handleToggleArray(board, 'boards')}
                        className="rounded text-teal-600 border-slate-350 focus:ring-teal-500"
                      />
                      <span>{board}</span>
                    </label>
                  ))}
                </div>
                {formErrors.boards && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.boards}</p>}
              </div>

              {/* Modes Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-semibold block">Teaching Mode *</label>
                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  {['Online', 'Offline', 'Home Tuition'].map(mode => (
                    <label key={mode} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        value={mode.toLowerCase()}
                        checked={formData.teachingMode.includes(mode.toLowerCase())}
                        onChange={(e) => handleToggleArray(mode.toLowerCase(), 'teachingMode')}
                        className="rounded text-teal-600 border-slate-350 focus:ring-teal-500"
                      />
                      <span>{mode}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="font-semibold block">Languages Known * (comma separated)</label>
                <input
                  name="languages"
                  type="text"
                  placeholder="English, Odia, Hindi"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.languages}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setSection('professional')}
                className="px-5 py-2 border border-slate-200 font-bold rounded-xl text-xs hover:bg-slate-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setSection('location')}
                className="flex items-center gap-1 px-5 py-2.5 bg-teal-600 text-white font-bold rounded-xl text-xs hover:bg-teal-700 shadow"
              >
                Next Section
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section 4: Bhubaneswar Location & Map */}
        {section === 'location' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-teal-600 border-b pb-2 flex items-center gap-1.5"><MapPin className="w-5 h-5" /> Bhubaneswar Location</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="space-y-1.5">
                <label className="font-semibold block">Area in Bhubaneswar *</label>
                <select
                  name="area"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  value={formData.area}
                  onChange={handleInputChange}
                >
                  {['Jayadev Vihar', 'Patia', 'Nayapalli', 'Saheed Nagar', 'Khandagiri', 'Acharya Vihar', 'Unit IX'].map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="font-semibold block">Full Address *</label>
                <input
                  name="address"
                  type="text"
                  required
                  placeholder="Plot 105, Nayapalli Nuasahi, Bhubaneswar"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.address ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.address}
                  onChange={handleInputChange}
                />
                {formErrors.address && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.address}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Pincode *</label>
                <input
                  name="pincode"
                  type="text"
                  required
                  maxLength="6"
                  placeholder="751015"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.pincode ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.pincode}
                  onChange={handleInputChange}
                />
                {formErrors.pincode && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.pincode}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block text-slate-400">Latitude</label>
                <input
                  name="latitude"
                  type="number"
                  readOnly
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-100 text-slate-500 outline-none"
                  value={formData.latitude}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block text-slate-400">Longitude</label>
                <input
                  name="longitude"
                  type="number"
                  readOnly
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-100 text-slate-500 outline-none"
                  value={formData.longitude}
                />
              </div>
            </div>

            {/* Interactive Draggable Leaflet Map */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-sm font-semibold block flex items-center gap-1.5"><Map className="w-4 h-4 text-teal-600" /> Draggable Marker: Drag Pin to Set Address Location *</label>
              <div className="h-[280px] border rounded-2xl overflow-hidden shadow">
                <MapContainer center={[formData.latitude, formData.longitude]} zoom={13} scrollWheelZoom={false}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker 
                    position={[formData.latitude, formData.longitude]} 
                    draggable={true} 
                    eventHandlers={mapEventHandlers}
                    ref={markerRef}
                    icon={bluePinIcon}
                  >
                    <Popup>
                      <div className="text-xs font-semibold text-teal-600">
                        Draggable Marker<br/>Drag to set coordinates.
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setSection('teaching')}
                className="px-5 py-2 border border-slate-200 font-bold rounded-xl text-xs hover:bg-slate-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setSection('pricing')}
                className="flex items-center gap-1 px-5 py-2.5 bg-teal-600 text-white font-bold rounded-xl text-xs hover:bg-teal-700 shadow"
              >
                Next Section
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section 5: Fees, Availability, Documents & Verification */}
        {section === 'pricing' && (
          <div className="space-y-6 text-sm">
            <h2 className="text-xl font-bold text-teal-600 border-b pb-2 flex items-center gap-1.5"><DollarSign className="w-5 h-5" /> Fees, Availability & Documents</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="font-semibold block">Monthly Fees (INR) *</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="fees"
                    type="number"
                    required
                    placeholder="2500"
                    className={`w-full pl-9 pr-4 py-2 border rounded-xl bg-slate-50/50 ${formErrors.fees ? 'border-red-500' : 'border-slate-200'}`}
                    value={formData.fees}
                    onChange={handleInputChange}
                  />
                </div>
                {formErrors.fees && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.fees}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Free Demo Class Available? *</label>
                <select
                  name="demoAvailable"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.demoAvailable}
                  onChange={handleInputChange}
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            </div>

            {/* Availability */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-slate-100">
              <div className="space-y-2">
                <label className="font-semibold block">Available Days</label>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {['Weekdays Evening', 'Weekends Morning', 'Weekends Evening', 'Full Week'].map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleToggleArray(day, 'availabilityDays')}
                      className={`px-2.5 py-1.5 border rounded-lg transition ${formData.availabilityDays.includes(day) ? 'bg-teal-50 border-teal-500 text-teal-600 font-bold' : 'bg-white hover:bg-slate-50 text-slate-550'}`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Preferred Time Slots (comma separated)</label>
                <input
                  name="availabilityTimeSlots"
                  type="text"
                  placeholder="e.g. 05:00 PM - 07:00 PM"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.availabilityTimeSlots}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Documents */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              {/* Certificate */}
              <div className="space-y-2">
                <label className="font-semibold block flex items-center gap-1"><FileText className="w-4 h-4 text-teal-600" /> Qualification Certificate *</label>
                <div className="border border-dashed border-slate-200 p-4 rounded-xl text-center space-y-3 bg-slate-50/30">
                  {previews.certificate ? (
                    <div className="relative inline-block w-28 h-20 border rounded overflow-hidden">
                      <img src={previews.certificate} alt="Certificate preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <FileText className="w-8 h-8 text-slate-350 mx-auto" />
                  )}
                  <label className="block w-fit mx-auto px-4 py-1.5 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-50 cursor-pointer bg-white">
                    Select File
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, 'certificate')}
                    />
                  </label>
                  {formErrors.certificate && <p className="text-xs text-red-500 flex items-center justify-center gap-0.5"><AlertCircle className="w-3 h-3" /> {formErrors.certificate}</p>}
                </div>
              </div>

              {/* ID Proof */}
              <div className="space-y-2">
                <label className="font-semibold block flex items-center gap-1"><FileText className="w-4 h-4 text-teal-600" /> Aadhaar / ID Proof Document *</label>
                <div className="border border-dashed border-slate-200 p-4 rounded-xl text-center space-y-3 bg-slate-50/30">
                  {previews.idProof ? (
                    <div className="relative inline-block w-28 h-20 border rounded overflow-hidden">
                      <img src={previews.idProof} alt="ID Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <FileText className="w-8 h-8 text-slate-350 mx-auto" />
                  )}
                  <label className="block w-fit mx-auto px-4 py-1.5 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-50 cursor-pointer bg-white">
                    Select File
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, 'idProof')}
                    />
                  </label>
                  {formErrors.idProof && <p className="text-xs text-red-500 flex items-center justify-center gap-0.5"><AlertCircle className="w-3 h-3" /> {formErrors.idProof}</p>}
                </div>
              </div>
            </div>

            {/* Bottom Actions Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSection('location')}
                className="px-5 py-2.5 border border-slate-200 font-bold rounded-xl text-xs hover:bg-slate-50"
              >
                Previous
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="flex items-center gap-1 px-4 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(true)}
                  className="flex items-center gap-1 px-4 py-2.5 border border-slate-200 text-teal-600 font-bold rounded-xl text-xs hover:bg-teal-50 transition shadow-sm"
                >
                  <Eye className="w-4 h-4" />
                  Preview Profile
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="flex items-center gap-1 px-6 py-2.5 bg-teal-600 text-white font-bold rounded-xl text-xs hover:bg-teal-700 disabled:bg-teal-400 shadow-md transition duration-150"
                >
                  Post Tutor Profile
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 border rounded-2xl bg-white shadow-2xl relative animate-float">
            <button 
              onClick={() => setShowPreviewModal(false)}
              className="absolute right-4 top-4 p-1 hover:bg-slate-150 rounded-lg text-slate-400 hover:text-slate-650"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold border-b pb-2 mb-4 text-teal-600 flex items-center gap-1.5"><Sparkles className="w-5 h-5 animate-float" /> Tutor Card Preview</h3>
            
            {/* Tutor card mockup */}
            <div className="p-5 border rounded-xl bg-slate-50 flex gap-4">
              <div className="shrink-0">
                <img
                  src={previews.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                  alt="Avatar"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-100"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5 text-xs text-slate-500">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-extrabold text-sm text-slate-900 truncate">{formData.name || 'Your Full Name'}</h4>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 rounded border border-amber-200">Pending Verification</span>
                </div>
                <p className="font-semibold text-slate-700">{formData.qualification || 'Degree'} {formData.specialization ? `(${formData.specialization})` : ''}</p>
                
                {formData.subjects.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {formData.subjects.map(s => <span key={s} className="px-1.5 py-0.5 bg-teal-50 text-teal-600 rounded text-[9px] font-bold">{s}</span>)}
                  </div>
                ) : (
                  <p className="italic text-slate-400">No subjects chosen yet</p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 mt-2 font-bold text-[10px]">
                  <span className="text-amber-500 flex items-center gap-0.5"><Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> New</span>
                  <span className="text-indigo-600">INR {formData.fees || '0'}/mo</span>
                  <span className="text-slate-500 flex items-center gap-0.5"><MapPin className="w-3 h-3" /> {formData.area}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-5 py-2 bg-teal-600 text-white font-bold rounded-xl text-xs shadow hover:bg-teal-700"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PostTutorProfile;
