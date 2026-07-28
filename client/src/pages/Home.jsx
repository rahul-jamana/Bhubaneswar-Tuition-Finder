import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { AuthContext } from '../context/AuthContext';
import { Search, Award, MapPin, Users, CheckCircle2, ArrowRight, ShieldCheck, Star, Sparkles } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Resolve Leaflet default icon issues by using a styled custom icon URL
const customIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png', // Premium dark indigo pin
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -34]
});

// Center coordinates for Bhubaneswar
const BHUBANESWAR_CENTER = [20.2961, 85.8245];

const Home = () => {
  const { areas, subjects, classes, searchTutors } = useContext(AppContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [searchArea, setSearchArea] = useState('');
  const [searchSubject, setSearchSubject] = useState('');
  const [searchClass, setSearchClass] = useState('');
  const [featuredTutors, setFeaturedTutors] = useState([]);

  // Fetch top 3 verified tutors on page load
  useEffect(() => {
    const loadFeatured = async () => {
      const res = await searchTutors({});
      if (res.success) {
        setFeaturedTutors(res.tutors.slice(0, 3));
      }
    };
    loadFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/search?area=${searchArea}&subject=${searchSubject}&class=${searchClass}`);
  };

  // Mock list of areas for leaflet display if no tutors loaded
  const mapTutors = featuredTutors.length > 0 ? featuredTutors : [
    { name: 'Dr. Smruti Ranjan', area: 'Patia', latitude: 20.3533, longitude: 85.8189, subjects: ['Mathematics'], fees: 2500 },
    { name: 'Soumya Ranjan Nayak', area: 'Jayadev Vihar', latitude: 20.3086, longitude: 85.8242, subjects: ['Computer Science'], fees: 1800 },
    { name: 'Priyanka Das', area: 'Nayapalli', latitude: 20.3004, longitude: 85.8080, subjects: ['Biology'], fees: 1500 }
  ];

  return (
    <div className="space-y-16 pb-16 transition-colors duration-300">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-20 px-4 text-center bg-gradient-to-br from-teal-50/50 via-white to-slate-100/50 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950/20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
        
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-teal-600 bg-teal-50 dark:text-teal-400 dark:bg-teal-900/30 rounded-full border border-teal-200/50 dark:border-teal-800/30">
            <Sparkles className="w-3.5 h-3.5" />
            Bhubaneswar's #1 Tuition Network
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            Find the Perfect Tutor in{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-600 via-emerald-500 to-cyan-500 dark:from-teal-400 dark:via-emerald-400 dark:to-cyan-400 animate-pulse-soft">
              Bhubaneswar
            </span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-500 dark:text-slate-400">
            Easily connect with top-rated, background-verified home & online tutors across Patia, Nayapalli, Jayadev Vihar, Saheed Nagar, and more.
          </p>

          {/* Glassmorphic Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto p-4 border rounded-2xl shadow-xl glass-card flex flex-col md:flex-row gap-4 items-center">
            {/* Area filter */}
            <div className="w-full text-left space-y-1">
              <label className="text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Area
              </label>
              <select
                value={searchArea}
                onChange={(e) => setSearchArea(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none border-b border-slate-200 dark:border-slate-800 pb-1"
              >
                <option value="">Any Area</option>
                {areas.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            {/* Subject filter */}
            <div className="w-full text-left space-y-1">
              <label className="text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                <Award className="w-3 h-3" /> Subject
              </label>
              <select
                value={searchSubject}
                onChange={(e) => setSearchSubject(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none border-b border-slate-200 dark:border-slate-800 pb-1"
              >
                <option value="">Any Subject</option>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Class filter */}
            <div className="w-full text-left space-y-1">
              <label className="text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                <Users className="w-3 h-3" /> Class
              </label>
              <select
                value={searchClass}
                onChange={(e) => setSearchClass(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none border-b border-slate-200 dark:border-slate-800 pb-1"
              >
                <option value="">Any Class</option>
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Search Submit */}
            <button
              type="submit"
              className="w-full md:w-auto px-8 py-3 bg-teal-600 hover:bg-teal-700 hover:scale-105 active:scale-95 text-white font-bold rounded-xl flex items-center justify-center gap-2 btn-glow-teal transition duration-200 shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </form>
        </div>
      </section>

      {/* 2. Platform Features */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center space-y-2 mb-12">
          <h2 className="text-3xl font-bold">Why Bhubaneswar Tuitions?</h2>
          <p className="text-slate-500 dark:text-slate-400">Discover premium tutoring benefits designed for visual clarity & assurance</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 border rounded-2xl glass-card space-y-4 hover:shadow-lg transition">
            <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold">Verified Profiles</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Admin verifies credentials, identities, and certifications of every tutor before listings show up in searches.
            </p>
          </div>

          <div className="p-6 border rounded-2xl glass-card space-y-4 hover:shadow-lg transition">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold">Interactive Nearby Search</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Find tutors closest to your home location in Bhubaneswar using interactive leaf-map grids with pins.
            </p>
          </div>

          <div className="p-6 border rounded-2xl glass-card space-y-4 hover:shadow-lg transition">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold">Free Demo Class Bookings</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select available timings, book a free demo session online or offline, and evaluate matching compatibility.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Featured Tutors & Bhubaneswar Local Map Map Preview */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Side: Top Rated Profiles */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">Top Tutors Near You</h2>
            <p className="text-slate-500 dark:text-slate-400">Book our highest scoring and verified home teachers</p>
          </div>

          <div className="space-y-4">
            {featuredTutors.slice(0, 3).map((tutor) => (
              <div key={tutor._id} className="p-5 border rounded-xl glass-card flex items-center gap-4 hover:shadow-md transition">
                <img
                  src={tutor.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                  alt={tutor.name}
                  className="w-16 h-16 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white">{tutor.name}</h3>
                    {tutor.isVerified && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30 rounded border border-emerald-200/50">Verified</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tutor.qualification}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold">
                    <span className="flex items-center gap-0.5 text-amber-500"><Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {tutor.rating || 'New'}</span>
                    <span>&bull;</span>
                    <span className="text-teal-600 dark:text-teal-400">INR {tutor.fees}/mo</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-0.5 text-slate-500"><MapPin className="w-3 h-3" /> {tutor.area}</span>
                  </div>
                </div>
                <Link to={`/tutor/${tutor._id}`} className="p-2 bg-teal-50 hover:bg-teal-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-teal-600 dark:text-teal-400">
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            ))}
          </div>

          <Link to="/search" className="inline-flex items-center gap-1 text-sm font-bold text-teal-600 dark:text-teal-400 hover:underline">
            Explore all {mapTutors.length + 3} tutors in Bhubaneswar
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Right Side: Leaflet Interactive Map */}
        <div className="h-[400px] border border-slate-200 dark:border-slate-850 rounded-2xl overflow-hidden shadow-xl glass-card relative">
          <MapContainer center={BHUBANESWAR_CENTER} zoom={11} scrollWheelZoom={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {mapTutors.map((t, idx) => (
              <Marker key={idx} position={[t.latitude || BHUBANESWAR_CENTER[0], t.longitude || BHUBANESWAR_CENTER[1]]} icon={customIcon}>
                <Popup>
                  <div className="text-xs font-semibold space-y-1">
                    <p className="font-bold text-teal-600">{t.name}</p>
                    <p className="text-slate-500">Area: {t.area}</p>
                    <p className="text-slate-500">Fees: INR {t.fees}/month</p>
                    <p className="text-[10px] text-slate-400">Subjects: {Array.isArray(t.subjects) ? t.subjects.join(', ') : t.subjects}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </section>

      {/* 4. Action CTA Segment */}
      <section className="max-w-5xl mx-auto px-4 text-center py-12 border rounded-2xl glass-card bg-gradient-to-r from-teal-600 to-teal-800 text-white space-y-6 shadow-xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Elevate Your Educational Journey?</h2>
        <p className="max-w-lg mx-auto text-sm text-teal-100">
          Whether you are a parent searching for home tutors or a professional tutor looking for clients in Bhubaneswar, we have the tools to connect you.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/register/student" className="px-6 py-3 bg-white hover:bg-slate-100 text-teal-700 font-bold rounded-xl text-sm transition">
            Book a Demo Class
          </Link>
          <Link to="/register/tutor" className="px-6 py-3 border border-teal-300 hover:bg-teal-700 text-white font-bold rounded-xl text-sm transition">
            Register as a Tutor
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
