import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { Search, MapPin, Star, Award, DollarSign, BookOpen, GraduationCap, Grid, SlidersHorizontal } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Custom Pin icon
const customIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -34]
});

// Center coords of Bhubaneswar
const BHUBANESWAR_CENTER = [20.2961, 85.8245];

// Map panning helper component
const ChangeMapView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 13, { animate: true });
    }
  }, [center]);
  return null;
};

const SearchTutors = () => {
  const { areas, subjects, classes, tutors, searchTutors, searchLoading } = useContext(AppContext);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter States
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [subject, setSubject] = useState(searchParams.get('subject') || '');
  const [studentClass, setStudentClass] = useState(searchParams.get('class') || '');
  const [board, setBoard] = useState(searchParams.get('board') || '');
  const [feesMax, setFeesMax] = useState(searchParams.get('feesMax') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');
  const [teachingMode, setTeachingMode] = useState(searchParams.get('teachingMode') || '');
  const [rating, setRating] = useState(searchParams.get('rating') || '');

  // Map focal center
  const [mapCenter, setMapCenter] = useState(BHUBANESWAR_CENTER);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Trigger search on mount and whenever search params change
  useEffect(() => {
    const filters = {
      query: searchParams.get('query'),
      area: searchParams.get('area'),
      subject: searchParams.get('subject'),
      class: searchParams.get('class'),
      board: searchParams.get('board'),
      feesMax: searchParams.get('feesMax'),
      experience: searchParams.get('experience'),
      teachingMode: searchParams.get('teachingMode'),
      rating: searchParams.get('rating')
    };
    searchTutors(filters);
  }, [searchParams]);

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    
    const params = {};
    if (query) params.query = query;
    if (area) params.area = area;
    if (subject) params.subject = subject;
    if (studentClass) params.class = studentClass;
    if (board) params.board = board;
    if (feesMax) params.feesMax = feesMax;
    if (experience) params.experience = experience;
    if (teachingMode) params.teachingMode = teachingMode;
    if (rating) params.rating = rating;

    setSearchParams(params);
    setShowFiltersMobile(false);
  };

  const handleClearFilters = () => {
    setQuery('');
    setArea('');
    setSubject('');
    setStudentClass('');
    setBoard('');
    setFeesMax('');
    setExperience('');
    setTeachingMode('');
    setRating('');
    setSearchParams({});
    setShowFiltersMobile(false);
  };

  const handleCardClick = (tutor) => {
    if (tutor.latitude && tutor.longitude) {
      setMapCenter([tutor.latitude, tutor.longitude]);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)] relative bg-slate-50 dark:bg-slate-950 transition-colors">
      
      {/* 1. Filter Panel (Left) */}
      <aside className={`w-full lg:w-[350px] lg:border-r border-slate-200 dark:border-slate-800 p-6 space-y-6 shrink-0 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md z-20 ${showFiltersMobile ? 'block' : 'hidden lg:block'}`}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-1.5"><SlidersHorizontal className="w-5 h-5 text-indigo-600" /> Filters</h2>
          <button onClick={handleClearFilters} className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Reset All</button>
        </div>

        <form onSubmit={handleApplyFilters} className="space-y-4 text-sm">
          {/* Keyword Search */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Keywords</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Name, bio, degree..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
              />
            </div>
          </div>

          {/* Area filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Bhubaneswar Area</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
            >
              <option value="">Any Location</option>
              {areas.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          {/* Subject filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
            >
              <option value="">Any Subject</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Class filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Class / Grade</label>
            <select
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
            >
              <option value="">Any Class</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Board filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">School Board</label>
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
            >
              <option value="">Any Board</option>
              {['CBSE', 'ICSE', 'State Board', 'Other'].map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {/* Fees range */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Max Fees (INR / month)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="number"
                placeholder="e.g. 3000"
                value={feesMax}
                onChange={(e) => setFeesMax(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
              />
            </div>
          </div>

          {/* Experience */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Min Experience (Years)</label>
            <input
              type="number"
              placeholder="e.g. 5"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
            />
          </div>

          {/* Mode */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Teaching Mode</label>
            <select
              value={teachingMode}
              onChange={(e) => setTeachingMode(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
            >
              <option value="">Any Mode</option>
              <option value="online">Online Only</option>
              <option value="offline">Offline Tuition Center</option>
              <option value="home">Home Tuition</option>
            </select>
          </div>

          {/* Rating */}
          <div className="space-y-1">
            <label className="text-xs font-bold block">Min Rating</label>
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
            >
              <option value="">Any Rating</option>
              <option value="5">5.0 Star Only</option>
              <option value="4">4.0 Stars & Above</option>
              <option value="3">3.0 Stars & Above</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition"
          >
            Apply Filters
          </button>
        </form>
      </aside>

      {/* Mobile Toggle Bar */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-slate-250 dark:border-slate-850 bg-white dark:bg-slate-900 w-full z-20">
        <button 
          onClick={() => setShowFiltersMobile(!showFiltersMobile)}
          className="flex items-center gap-1.5 text-xs font-bold text-indigo-600"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {showFiltersMobile ? 'Hide Filters' : 'Show Filters'}
        </button>
        <span className="text-xs text-slate-500">{tutors.length} tutors found</span>
      </div>

      {/* 2. Results List (Middle-Left) */}
      <main className="flex-1 p-6 overflow-y-auto space-y-6 max-h-[calc(100vh-8rem)] lg:max-h-[calc(100vh-4rem)]">
        <div className="hidden lg:flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h1 className="text-2xl font-extrabold tracking-tight">Available Tutors</h1>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{tutors.length} verified listings in Bhubaneswar</span>
        </div>

        {searchLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 skeleton rounded-xl p-5"></div>
            ))}
          </div>
        ) : tutors.length === 0 ? (
          <div className="text-center py-12 space-y-3 glass-card border rounded-2xl p-8 max-w-md mx-auto">
            <BookOpen className="w-12 h-12 text-slate-400 mx-auto animate-float" />
            <h3 className="text-lg font-bold">No Tutors Match Filters</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Try relaxing your subjects, boards, or location constraints to view more results.</p>
            <button onClick={handleClearFilters} className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Clear All Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
            {tutors.map((tutor) => (
              <div 
                key={tutor._id} 
                onClick={() => handleCardClick(tutor)}
                className="p-5 border border-slate-200 dark:border-slate-800 rounded-xl glass-card hover:border-indigo-500/50 hover:shadow-md cursor-pointer transition flex gap-4"
              >
                <img
                  src={tutor.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                  alt={tutor.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-100 dark:border-slate-850"
                />
                
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{tutor.name}</h3>
                        {tutor.recommendationScore && tutor.recommendationScore > 50 && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/50 dark:text-indigo-300 dark:bg-indigo-950/30 dark:border-indigo-900/30 rounded-full">Top Match</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-0.5 mt-0.5"><GraduationCap className="w-3.5 h-3.5" /> {tutor.qualification}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {tutor.subjects.slice(0, 3).map((sub) => (
                      <span key={sub} className="px-1.5 py-0.5 text-[10px] bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300 font-semibold">{sub}</span>
                    ))}
                    {tutor.subjects.length > 3 && <span className="px-1.5 py-0.5 text-[10px] bg-slate-100 dark:bg-slate-800 rounded text-slate-500 font-bold">+{tutor.subjects.length - 3}</span>}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold pt-1 border-t border-slate-100 dark:border-slate-800/50">
                    <span className="flex items-center gap-0.5 text-amber-500"><Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 font-bold" /> {tutor.rating || 'New'}</span>
                    <span>&bull;</span>
                    <span className="text-indigo-600 dark:text-indigo-400">INR {tutor.fees}/mo</span>
                    <span>&bull;</span>
                    <span className="text-slate-500 flex items-center gap-0.5"><MapPin className="w-3 h-3 text-slate-400" /> {tutor.area}</span>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Link 
                      to={`/tutor/${tutor._id}`} 
                      className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg transition"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 3. Map View Panel (Right) */}
      <section className="hidden lg:block lg:w-[45%] xl:w-[50%] h-[calc(100vh-4rem)] sticky top-16 right-0 border-l border-slate-200 dark:border-slate-800 shadow-inner z-10">
        <MapContainer center={BHUBANESWAR_CENTER} zoom={12} scrollWheelZoom={true}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ChangeMapView center={mapCenter} />
          {tutors.map((t, index) => (
            <Marker 
              key={index} 
              position={[t.latitude || BHUBANESWAR_CENTER[0], t.longitude || BHUBANESWAR_CENTER[1]]} 
              icon={customIcon}
            >
              <Popup>
                <div className="text-xs font-semibold space-y-1.5 p-1">
                  <p className="font-bold text-indigo-600 text-sm">{t.name}</p>
                  <p className="text-slate-500 flex items-center gap-0.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {t.area}</p>
                  <p className="text-slate-500">Fees: INR {t.fees}/month</p>
                  <div className="flex gap-1 flex-wrap mt-1">
                    {t.subjects.slice(0, 2).map(s => <span key={s} className="px-1 text-[9px] bg-slate-100 text-slate-600 rounded">{s}</span>)}
                  </div>
                  <Link to={`/tutor/${t._id}`} className="block text-center mt-2 px-2 py-1 bg-indigo-600 text-white font-bold rounded text-[10px] hover:bg-indigo-700">View Full Profile</Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </section>

    </div>
  );
};

export default SearchTutors;
