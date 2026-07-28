import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { api } from '../utils/api';
import { 
  Star, MapPin, Award, BookOpen, GraduationCap, Calendar, Clock, 
  Phone, MessageCircle, Heart, Check, Sparkles, Send, X 
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const customIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -34]
});

const TutorDetails = () => {
  const { id } = useParams();
  const { user, profile } = useContext(AuthContext);
  const { toggleFavorite, showToast } = useContext(AppContext);

  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Demo Booking Modal state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingSubject, setBookingSubject] = useState('');
  const [bookingClass, setBookingClass] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('04:00 PM');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Fetch tutor profile and reviews
  const loadTutorDetails = async () => {
    setLoading(true);
    const res = await api.get(`/tutors/${id}`);
    if (res.success) {
      setTutor(res.tutor);
      setReviews(res.reviews || []);
    } else {
      showToast(res.message || 'Error loading tutor details', 'error');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTutorDetails();
  }, [id]);

  // Handle Favorite Toggle
  const handleToggleFavorite = async () => {
    const success = await toggleFavorite(tutor._id);
  };

  const isFavorited = () => {
    if (!profile || !profile.favourites) return false;
    return profile.favourites.some(fav => fav === tutor._id || fav._id === tutor._id);
  };

  // Submit Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) {
      showToast('Please enter review text', 'warning');
      return;
    }

    setReviewSubmitting(true);
    const res = await api.post('/reviews', {
      tutorId: tutor._id,
      rating: reviewRating,
      reviewText
    });
    setReviewSubmitting(false);

    if (res.success) {
      showToast('Review submitted successfully!', 'success');
      setReviewText('');
      setReviewRating(5);
      // Reload tutor details to reflect updated rating and reviews
      loadTutorDetails();
    } else {
      showToast(res.message || 'Failed to submit review', 'error');
    }
  };

  // Submit Booking Demo Request
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingSubject || !bookingClass || !bookingDate || !bookingTime) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    setBookingSubmitting(true);
    const res = await api.post('/bookings', {
      tutorId: tutor._id,
      subject: bookingSubject,
      class: bookingClass,
      preferredDate: bookingDate,
      preferredTime: bookingTime,
      studentNotes: bookingNotes
    });
    setBookingSubmitting(false);

    if (res.success) {
      showToast('Demo booking request submitted successfully!', 'success');
      setShowBookingModal(false);
      // Reset fields
      setBookingSubject('');
      setBookingClass('');
      setBookingDate('');
      setBookingNotes('');
    } else {
      showToast(res.message || 'Failed to request demo class', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="text-center py-16 max-w-md mx-auto space-y-4">
        <h2 className="text-2xl font-bold">Tutor Profile Not Found</h2>
        <p className="text-slate-500">The profile you are looking for may have been removed or does not exist.</p>
        <Link to="/search" className="inline-block px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg">Back to Search</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8 bg-slate-50 dark:bg-slate-950 transition-colors">
      
      {/* 1. Profile Header Card */}
      <div className="p-6 border rounded-2xl glass-card flex flex-col md:flex-row gap-6 relative shadow-lg">
        {/* Profile Image */}
        <div className="relative self-center md:self-start">
          <img
            src={tutor.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
            alt={tutor.name}
            className="w-28 h-28 md:w-36 md:h-36 rounded-2xl object-cover border border-slate-100 dark:border-slate-800"
          />
        </div>

        {/* Overview details */}
        <div className="flex-1 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{tutor.name}</h1>
                {tutor.isVerified && (
                  <span className="px-2 py-0.5 text-xs font-bold text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30 rounded border border-emerald-200/50">Verified Partner</span>
                )}
              </div>
              <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1 text-sm"><GraduationCap className="w-4.5 h-4.5" /> {tutor.qualification}</p>
            </div>

            {/* Favorite / Action buttons */}
            <div className="flex items-center gap-2">
              {user?.role === 'student' && (
                <button
                  onClick={handleToggleFavorite}
                  className={`p-2.5 border rounded-xl transition ${isFavorited() ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-950 dark:border-indigo-850' : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800'}`}
                  aria-label="Add to favorites"
                >
                  <Heart className={`w-5 h-5 ${isFavorited() ? 'fill-indigo-600 text-indigo-600' : 'text-slate-500'}`} />
                </button>
              )}
              
              <button
                onClick={() => {
                  if (!user) {
                    showToast('Please log in as a student to book a demo', 'warning');
                    return;
                  }
                  if (user.role !== 'student') {
                    showToast('Only students can book demo classes', 'warning');
                    return;
                  }
                  setShowBookingModal(true);
                }}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4" />
                Book Free Demo
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-slate-600 dark:text-slate-400 border-t border-b border-slate-100 dark:border-slate-800 py-3">
            <span className="flex items-center gap-0.5 text-amber-500"><Star className="w-4 h-4 fill-amber-500 text-amber-500" /> {tutor.rating || 'New'} ({tutor.reviewsCount} reviews)</span>
            <span>&bull;</span>
            <span>Fees: <span className="text-indigo-600 dark:text-indigo-400">INR {tutor.fees}/month</span></span>
            <span>&bull;</span>
            <span className="flex items-center gap-0.5"><MapPin className="w-4 h-4 text-slate-400" /> {tutor.area}</span>
            <span>&bull;</span>
            <span>Exp: {tutor.experience} Years</span>
          </div>

          {/* Social connection quick panel */}
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={`tel:${tutor.phone}`}
              className="flex items-center gap-1.5 px-4 py-2 border rounded-lg text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 transition"
            >
              <Phone className="w-4.5 h-4.5 text-indigo-600" />
              Call Tutor
            </a>
            
            <a
              href={`https://wa.me/91${tutor.phone}?text=Hello%20${tutor.name},%20I%20found%20your%20profile%20on%20Bhubaneswar%20Tuition%20Finder%20and%20am%20interested%20in%20a%20tuition%20inquiry.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 border border-emerald-200/50 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold transition"
            >
              <MessageCircle className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
              WhatsApp Message
            </a>
          </div>
        </div>
      </div>

      {/* 2. Deep Dive Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Bio, Qualifications, Map */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bio / Bio details */}
          <div className="p-6 border rounded-2xl glass-card space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Award className="w-5 h-5 text-indigo-600" /> About Tutor & Bio</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
              {tutor.bio || 'This tutor has not updated their detailed bio description yet.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">Subjects Taught</span>
                <div className="flex flex-wrap gap-1.5">
                  {tutor.subjects.map(s => <span key={s} className="px-2 py-0.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded">{s}</span>)}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">Classes Covered</span>
                <div className="flex flex-wrap gap-1.5">
                  {tutor.classes.map(c => <span key={c} className="px-2 py-0.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded">{c}</span>)}
                </div>
              </div>
            </div>
          </div>

          {/* Location Map */}
          <div className="p-6 border rounded-2xl glass-card space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><MapPin className="w-5 h-5 text-indigo-600" /> Map Location</h2>
            <p className="text-xs text-slate-500">Centered in {tutor.area}, Bhubaneswar. Exact address provided upon booking approval.</p>
            <div className="h-[250px] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow">
              <MapContainer center={[tutor.latitude || 20.2961, tutor.longitude || 85.8245]} zoom={14} scrollWheelZoom={false}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[tutor.latitude || 20.2961, tutor.longitude || 85.8245]} icon={customIcon}>
                  <Popup>
                    <div className="text-xs font-semibold">
                      <p className="font-bold text-indigo-600">{tutor.name}</p>
                      <p className="text-slate-500">{tutor.area}</p>
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Preferences details & Review Submission */}
        <div className="space-y-6">
          {/* Preferences */}
          <div className="p-6 border rounded-2xl glass-card space-y-4 text-sm">
            <h2 className="text-lg font-bold">Preferences</h2>
            <ul className="space-y-3">
              <li className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-slate-500 font-semibold">Teaching Modes</span>
                <div className="flex gap-1.5 font-bold uppercase text-[10px]">
                  {tutor.teachingMode.map(m => (
                    <span key={m} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 rounded border border-indigo-200/20">{m}</span>
                  ))}
                </div>
              </li>
              <li className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-slate-500 font-semibold">Boards Covered</span>
                <div className="flex gap-1.5 font-bold text-[10px]">
                  {tutor.boards.map(b => (
                    <span key={b} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">{b}</span>
                  ))}
                </div>
              </li>
              <li className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-semibold">Available Hours</span>
                <div className="flex flex-col items-end gap-0.5 text-xs text-slate-600 dark:text-slate-400 font-bold">
                  {tutor.availability.map(a => <span key={a}>{a}</span>)}
                </div>
              </li>
            </ul>
          </div>

          {/* Add Review Panel */}
          {user?.role === 'student' && (
            <div className="p-6 border rounded-2xl glass-card space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-1.5"><Sparkles className="w-5 h-5 text-indigo-600 animate-float" /> Leave a Review</h2>
              <form onSubmit={handleReviewSubmit} className="space-y-3 text-sm">
                <div className="space-y-1">
                  <label className="text-xs font-semibold block">Select Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 hover:scale-110 transition"
                      >
                        <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-amber-400 text-amber-400 font-bold' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold block">Review Details</label>
                  <textarea
                    rows="3"
                    required
                    className="w-full px-3 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    placeholder="Describe your classroom learning experience with this tutor..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="flex items-center justify-center gap-1.5 w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs transition shadow"
                >
                  <Send className="w-3.5 h-3.5" />
                  {reviewSubmitting ? 'Posting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* 3. Reviews list */}
      <div className="p-6 border rounded-2xl glass-card space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2"><Star className="w-5 h-5 text-amber-500 fill-amber-500" /> Student Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No reviews yet for this tutor profile. Be the first to leave one!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((rev) => (
              <div key={rev._id} className="p-5 border border-slate-200 dark:border-slate-850 rounded-xl bg-white/30 dark:bg-slate-900/30 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={rev.student?.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
                    alt="Student"
                    className="w-10 h-10 rounded-full border"
                  />
                  <div>
                    <h4 className="font-bold text-sm">{rev.student?.name || 'Student Account'}</h4>
                    <p className="text-[10px] text-slate-400">{rev.student?.class} &bull; {new Date(rev.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-800'}`} />
                  ))}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{rev.reviewText}"</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Book Demo Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 border rounded-2xl glass-card shadow-2xl relative animate-float">
            <button 
              onClick={() => setShowBookingModal(false)}
              className="absolute right-4 top-4 p-1 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>

            <div className="space-y-1 mb-5">
              <h3 className="text-lg font-bold">Request Demo Class</h3>
              <p className="text-xs text-slate-500">Submit class & subject timings. The tutor will review and schedule.</p>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4 text-sm">
              {/* Select Subject */}
              <div className="space-y-1">
                <label className="text-xs font-semibold block">Subject *</label>
                <select
                  required
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                  value={bookingSubject}
                  onChange={(e) => setBookingSubject(e.target.value)}
                >
                  <option value="">Choose Subject</option>
                  {tutor.subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Select Class */}
              <div className="space-y-1">
                <label className="text-xs font-semibold block">Class *</label>
                <select
                  required
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                  value={bookingClass}
                  onChange={(e) => setBookingClass(e.target.value)}
                >
                  <option value="">Choose Class</option>
                  {tutor.classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Booking date */}
              <div className="space-y-1">
                <label className="text-xs font-semibold block">Preferred Date *</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]} // restrict past dates
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Booking Time slot */}
              <div className="space-y-1">
                <label className="text-xs font-semibold block">Preferred Timing *</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. 05:00 PM"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                  />
                </div>
              </div>

              {/* Student notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold block">Inquiry Notes</label>
                <textarea
                  rows="2"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl"
                  placeholder="Share details of exam boards, specific chapters, home tutoring directions..."
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={bookingSubmitting}
                className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl transition shadow"
              >
                {bookingSubmitting ? 'Submitting request...' : 'Confirm Demo Booking'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default TutorDetails;
