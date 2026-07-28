import React, { useState, useRef, useMemo, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { api } from '../utils/api';
import { 
  User, Mail, Phone, GraduationCap, Award, MapPin, 
  DollarSign, FileText, CheckCircle2, AlertCircle, 
  Map, Eye, Save, Send, Sparkles, X, ChevronRight, Upload
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const bluePinIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png', // Indigo blue pin
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -34]
});

const DEFAULT_COORDS = { lat: 20.3086, lng: 85.8242 }; // Jayadev Vihar, Bhubaneswar

const BecomeTutor = () => {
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
    qualification: '',
    college: '',
    experience: '',
    bio: '',
    subjects: [], // array
    classes: [], // array
    boards: [], // array
    teachingMode: [], // array
    languages: '', // comma-separated in UI
    area: 'Jayadev Vihar',
    address: '',
    pincode: '',
    latitude: DEFAULT_COORDS.lat,
    longitude: DEFAULT_COORDS.lng,
    fees: '',
    demoAvailable: 'false',
    availabilityDays: [], // array
    availabilityTimeSlots: '', // comma-separated in UI
  });

  // Files state & Previews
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

  // UI status states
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

  // Multi-select handler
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

  // On-demand Validation
  const validateForm = () => {
    const errors = {};
    if (!formData.name) errors.name = 'Full name is required';
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Valid email is required';
    if (!formData.phone || formData.phone.length < 10) errors.phone = 'Mobile number must be at least 10 digits';
    if (!formData.qualification) errors.qualification = 'Highest qualification is required';
    if (!formData.subjects.length) errors.subjects = 'Select at least one subject';
    if (!formData.classes.length) errors.classes = 'Select at least one class';
    if (!formData.boards.length) errors.boards = 'Select at least one board';
    if (!formData.fees || Number(formData.fees) <= 0) errors.fees = 'Please enter valid monthly fees';
    if (!formData.address) errors.address = 'Full address is required';
    if (!formData.pincode || formData.pincode.length !== 6) errors.pincode = 'Pincode must be exactly 6 digits';
    if (!files.photo && !previews.photo) errors.photo = 'Profile photo is required';
    if (!files.certificate) errors.certificate = 'Certificate upload is required';
    if (!files.idProof) errors.idProof = 'ID Proof upload is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) {
      showToast('Please fix validation errors before submitting', 'warning');
      // Scroll to error or switch to settings
      return;
    }

    setLoading(true);
    
    // Construct FormData for multipart upload
    const data = new FormData();
    data.append('name', formData.name);
    data.append('email', formData.email);
    data.append('phone', formData.phone);
    data.append('gender', formData.gender);
    data.append('qualification', formData.qualification);
    data.append('college', formData.college);
    data.append('experience', formData.experience || 0);
    data.append('bio', formData.bio);
    data.append('subjects', JSON.stringify(formData.subjects));
    data.append('classes', JSON.stringify(formData.classes));
    data.append('boards', JSON.stringify(formData.boards));
    data.append('teachingMode', JSON.stringify(formData.teachingMode));
    
    // Split languages and timeslots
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

    // Files
    if (files.photo) data.append('photo', files.photo);
    if (files.certificate) data.append('certificate', files.certificate);
    if (files.idProof) data.append('idProof', files.idProof);

    const res = await api.post('/tutors', data, true); // true indicates multipart/form-data
    setLoading(false);

    if (res.success) {
      showToast('Application submitted successfully!', 'success');
      navigate('/tutor-submitted');
    } else {
      showToast(res.message || 'Submission failed. Please check details.', 'error');
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem('tutor_draft', JSON.stringify(formData));
    showToast('Profile draft saved successfully!', 'success');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 transition-colors py-12 px-4 sm:px-6 lg:px-8">
      {/* 1. Header Banner */}
      <div className="max-w-4xl mx-auto text-center space-y-4 mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-blue-600 tracking-tight">Become a Tutor in Bhubaneswar</h1>
        <p className="max-w-xl mx-auto text-slate-500 text-sm sm:text-base">
          Create your tutor profile, submit qualifications, verify location on our map, and start receiving direct student enquiries.
        </p>
      </div>

      {/* 2. Onboarding wizard steps bar */}
      <div className="max-w-4xl mx-auto flex border-b border-slate-200 gap-2 mb-8 text-sm font-semibold select-none overflow-x-auto whitespace-nowrap">
        {[
          { id: 'personal', label: '1. Personal Info' },
          { id: 'professional', label: '2. Qualifications' },
          { id: 'teaching', label: '3. Teaching Details' },
          { id: 'location', label: '4. Location & Draggable Map' },
          { id: 'pricing', label: '5. Pricing & Docs' }
        ].map(step => (
          <button
            key={step.id}
            onClick={() => setSection(step.id)}
            className={`pb-3 px-4 border-b-2 transition ${section === step.id ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-400'}`}
          >
            {step.label}
          </button>
        ))}
      </div>

      {/* 3. Main Wizard form container */}
      <div className="max-w-4xl mx-auto p-8 border border-slate-150 rounded-2xl bg-white shadow-md">
        
        {/* Section 1: Personal Info */}
        {section === 'personal' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-blue-600 border-b pb-2 flex items-center gap-1.5"><User className="w-5 h-5" /> 1. Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <label className="font-semibold block">Full Name *</label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Prof. Ashutosh Dash"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.name ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200 focus:ring-blue-500'}`}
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
                  placeholder="ashutosh@example.com"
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
                  placeholder="9439123456"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.phone ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                {formErrors.phone && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.phone}</p>}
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
                  <label className="flex items-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-50 transition border-blue-200 text-blue-600">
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
                className="flex items-center gap-1 px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 shadow-sm"
              >
                Next Section
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section 2: Professional Details */}
        {section === 'professional' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-blue-600 border-b pb-2 flex items-center gap-1.5"><GraduationCap className="w-5 h-5" /> 2. Professional Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <label className="font-semibold block">Highest Qualification *</label>
                <input
                  name="qualification"
                  type="text"
                  required
                  placeholder="M.Sc. in Physics, B.Ed"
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
                  placeholder="Utkal University, Bhubaneswar"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.college}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Years of Teaching Experience *</label>
                <input
                  name="experience"
                  type="number"
                  placeholder="e.g. 5"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.experience}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="space-y-1.5 text-sm">
              <label className="font-semibold block">Short Bio (Introduction for profiles)</label>
              <textarea
                name="bio"
                rows="4"
                placeholder="Briefly share details of your teaching methodology, conceptual lectures approach, notes delivery, and past success track records..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                value={formData.bio}
                onChange={handleInputChange}
              />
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
                className="flex items-center gap-1 px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 shadow-sm"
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
            <h2 className="text-xl font-bold text-blue-600 border-b pb-2 flex items-center gap-1.5"><BookOpen className="w-5 h-5" /> 3. Teaching Details</h2>
            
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
                      className={`px-3 py-1.5 border rounded-lg text-xs font-semibold transition ${formData.subjects.includes(sub) ? 'bg-blue-50 border-blue-500 text-blue-600 font-bold' : 'bg-white hover:bg-slate-50 text-slate-500'}`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
                {formErrors.subjects && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.subjects}</p>}
              </div>

              {/* Classes Multi Select */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-semibold block">Classes Covered *</label>
                <div className="flex flex-wrap gap-2">
                  {['Class I - V', 'Class VI', 'Class VII', 'Class VIII', 'Class IX', 'Class X', 'Class XI', 'Class XII', 'JEE/NEET Coaching'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleToggleArray(c, 'classes')}
                      className={`px-3 py-1.5 border rounded-lg text-xs font-semibold transition ${formData.classes.includes(c) ? 'bg-blue-50 border-blue-500 text-blue-600 font-bold' : 'bg-white hover:bg-slate-50 text-slate-500'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                {formErrors.classes && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.classes}</p>}
              </div>

              {/* Boards Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="font-semibold block">School Boards *</label>
                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  {['CBSE', 'ICSE', 'CHSE Odisha', 'State Board', 'ISC', 'IB'].map(board => (
                    <label key={board} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        value={board}
                        checked={formData.boards.includes(board)}
                        onChange={(e) => handleToggleArray(board, 'boards')}
                        className="rounded text-blue-600 border-slate-350 focus:ring-blue-500"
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
                        className="rounded text-blue-600 border-slate-350 focus:ring-blue-500"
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
                className="flex items-center gap-1 px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 shadow-sm"
              >
                Next Section
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section 4: Location & dragger Map */}
        {section === 'location' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-blue-600 border-b pb-2 flex items-center gap-1.5"><MapPin className="w-5 h-5" /> 4. Location Details</h2>
            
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
                  placeholder="Plot 450, Phase II, Jayadev Vihar"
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
                  placeholder="751013"
                  className={`w-full px-3 py-2 border rounded-xl bg-slate-50/50 ${formErrors.pincode ? 'border-red-500' : 'border-slate-200'}`}
                  value={formData.pincode}
                  onChange={handleInputChange}
                />
                {formErrors.pincode && <p className="text-xs text-red-500 flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> {formErrors.pincode}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block text-slate-400">Map Latitude</label>
                <input
                  name="latitude"
                  type="number"
                  readOnly
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-100 text-slate-500 outline-none"
                  value={formData.latitude}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block text-slate-400">Map Longitude</label>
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
              <label className="text-sm font-semibold block flex items-center gap-1.5"><Map className="w-4 h-4 text-blue-600" /> Draggable Marker: Drag Pin to Set Address Location *</label>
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
                      <div className="text-xs font-semibold text-blue-600">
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
                className="flex items-center gap-1 px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 shadow-sm"
              >
                Next Section
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Section 5: Pricing, Availability, Docs & Verification */}
        {section === 'pricing' && (
          <div className="space-y-6 text-sm">
            <h2 className="text-xl font-bold text-blue-600 border-b pb-2 flex items-center gap-1.5"><DollarSign className="w-5 h-5" /> 5. Pricing, Availability & Documents</h2>
            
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

            {/* Availability Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-slate-100">
              <div className="space-y-2">
                <label className="font-semibold block">Available Days</label>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {['Weekdays Evening', 'Weekends Morning', 'Weekends Evening', 'Full Week'].map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleToggleArray(day, 'availabilityDays')}
                      className={`px-2.5 py-1.5 border rounded-lg transition ${formData.availabilityDays.includes(day) ? 'bg-blue-50 border-blue-500 text-blue-600 font-bold' : 'bg-white hover:bg-slate-50 text-slate-550'}`}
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
                  placeholder="04:00 PM - 06:00 PM, 08:00 AM - 10:00 AM"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50"
                  value={formData.availabilityTimeSlots}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Document Upload section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              {/* Certificate */}
              <div className="space-y-2">
                <label className="font-semibold block flex items-center gap-1"><FileText className="w-4 h-4 text-blue-600" /> Qualification Certificate *</label>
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
                <label className="font-semibold block flex items-center gap-1"><FileText className="w-4 h-4 text-blue-600" /> Aadhaar / ID Proof Document *</label>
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
                  className="flex items-center gap-1 px-4 py-2.5 border border-slate-200 text-blue-600 font-bold rounded-xl text-xs hover:bg-blue-50 transition shadow-sm"
                >
                  <Eye className="w-4 h-4" />
                  Preview Profile
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="flex items-center gap-1 px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 disabled:bg-blue-400 shadow-md transition duration-150"
                >
                  {loading ? 'Submitting Application...' : 'Submit for Verification'}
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

            <h3 className="text-lg font-bold border-b pb-2 mb-4 text-blue-600 flex items-center gap-1.5"><Sparkles className="w-5 h-5 animate-float" /> Tutor Card Preview</h3>
            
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
                <p className="font-semibold text-slate-700">{formData.qualification || 'Degree, Specialization'}</p>
                
                {formData.subjects.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {formData.subjects.map(s => <span key={s} className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[9px] font-bold">{s}</span>)}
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
                className="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs shadow hover:bg-blue-700"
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

export default BecomeTutor;
