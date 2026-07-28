const express = require('express');
const router = express.Router();
let store = require('../config/mockStore');

// Dynamic helper to identify logged-in user from headers
// We simulate different users depending on what roles are logged in
// For testing convenience, we read a simulated Authorization header or fall back based on role email
const getSimulatedUser = (req) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.split(' ')[1];
    // Simple custom token mapping for testing
    if (token === 'student-token') {
      const u = store.users.find(u => u.role === 'student');
      const p = store.students.find(s => s.user === u._id);
      return { user: u, profile: p };
    }
    if (token === 'tutor-token') {
      const u = store.users.find(u => u.role === 'tutor' && u.email === 'tutor@tuitionfinder.com');
      const p = store.tutors.find(t => t.user === u._id);
      return { user: u, profile: p };
    }
    if (token === 'admin-token') {
      const u = store.users.find(u => u.role === 'admin');
      return { user: u, profile: null };
    }
    
    // Fallback parsing token as email directly for custom registers!
    const matchedUser = store.users.find(u => u.email === token);
    if (matchedUser) {
      let p = null;
      if (matchedUser.role === 'student') p = store.students.find(s => s.user === matchedUser._id);
      if (matchedUser.role === 'tutor') p = store.tutors.find(t => t.user === matchedUser._id);
      return { user: matchedUser, profile: p };
    }
  }
  // Ultimate default for public/guest
  return { user: null, profile: null };
};

// 1. AUTH PATHS
router.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = store.users.find(u => u.email === email);
  
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // Simulate passwords matching (e.g. if email exists, allow login for ease)
  let profile = null;
  let token = 'student-token';
  
  if (user.role === 'student') {
    profile = store.students.find(s => s.user === user._id);
    token = user.email; // use email as token for dynamic user tracking
  } else if (user.role === 'tutor') {
    profile = store.tutors.find(t => t.user === user._id);
    token = user.email;
  } else {
    token = 'admin-token';
  }

  res.json({
    success: true,
    token,
    user: { _id: user._id, email: user.email, role: user.role },
    profile
  });
});

router.get('/auth/me', (req, res) => {
  const { user, profile } = getSimulatedUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Unauthorized session' });
  }
  
  // Populate student favorites with actual tutor details for context list render
  let populatedProfile = profile;
  if (user.role === 'student' && profile) {
    populatedProfile = {
      ...profile,
      favourites: profile.favourites.map(id => store.tutors.find(t => t._id === id || t.user === id)).filter(Boolean)
    };
  }

  res.json({ success: true, user, profile: populatedProfile });
});

router.post('/auth/register/student', (req, res) => {
  const { email, name, phone, parentName, class: studentClass, board, area } = req.body;
  
  if (store.users.some(u => u.email === email)) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  }

  const userId = `u-student-${Date.now()}`;
  const newUser = { _id: userId, email, role: 'student', isActive: true };
  store.users.push(newUser);

  const studentId = `s-student-${Date.now()}`;
  const newStudent = {
    _id: studentId,
    user: userId,
    name,
    phone,
    parentName,
    class: studentClass,
    board,
    area,
    favourites: [],
    searchHistory: []
  };
  store.students.push(newStudent);

  res.status(201).json({
    success: true,
    token: email,
    user: { _id: userId, email, role: 'student' },
    profile: newStudent
  });
});

router.post('/auth/register/tutor', (req, res) => {
  const { email, name, phone, qualification, experience, subjects, classes, boards, fees, area, bio } = req.body;

  if (store.users.some(u => u.email === email)) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  }

  const userId = `u-tutor-${Date.now()}`;
  const newUser = { _id: userId, email, role: 'tutor', isActive: true };
  store.users.push(newUser);

  const tutorId = `t-tutor-${Date.now()}`;
  const newTutor = {
    _id: tutorId,
    user: userId,
    name,
    phone,
    qualification,
    experience: Number(experience) || 0,
    subjects: Array.isArray(subjects) ? subjects : [subjects],
    classes: Array.isArray(classes) ? classes : [classes],
    boards: Array.isArray(boards) ? boards : [boards],
    fees: Number(fees) || 0,
    availability: ['Weekdays Evening', 'Weekends Morning'],
    teachingMode: ['offline'],
    area,
    latitude: 20.2961 + (Math.random() - 0.5) * 0.05,
    longitude: 85.8245 + (Math.random() - 0.5) * 0.05,
    bio: bio || '',
    rating: 0,
    reviewsCount: 0,
    isVerified: false // Unverified on sign up
  };
  store.tutors.push(newTutor);

  res.status(201).json({
    success: true,
    token: email,
    user: { _id: userId, email, role: 'tutor' },
    profile: newTutor
  });
});

// 2. SEARCH PATHS
router.get('/search', (req, res) => {
  const { query, area, subject, class: studentClass, board, feesMax, experience, teachingMode, rating } = req.query;
  
  let list = store.tutors;

  // Simulate verification requirement except for administrators looking up data
  list = list.filter(t => t.isVerified);

  if (area) list = list.filter(t => t.area.toLowerCase().includes(area.toLowerCase()));
  if (subject) list = list.filter(t => t.subjects.some(s => s.toLowerCase().includes(subject.toLowerCase())));
  if (studentClass) list = list.filter(t => t.classes.some(c => c.toLowerCase().includes(studentClass.toLowerCase())));
  if (board) list = list.filter(t => t.boards.some(b => b.toLowerCase().includes(board.toLowerCase())));
  if (feesMax) list = list.filter(t => t.fees <= Number(feesMax));
  if (experience) list = list.filter(t => t.experience >= Number(experience));
  if (rating) list = list.filter(t => t.rating >= Number(rating));
  if (teachingMode) list = list.filter(t => t.teachingMode.includes(teachingMode));

  if (query) {
    const q = query.toLowerCase();
    list = list.filter(t => 
      t.name.toLowerCase().includes(q) || 
      t.qualification.toLowerCase().includes(q) ||
      t.bio.toLowerCase().includes(q)
    );
  }

  // Scoring
  list = list.map(t => {
    let score = (t.rating || 0) * 15 + Math.min((t.experience || 0) * 3, 25);
    return { ...t, recommendationScore: Math.round(score) };
  });

  list.sort((a, b) => b.recommendationScore - a.recommendationScore);

  res.json({ success: true, count: list.length, tutors: list });
});

router.get('/search/filters', (req, res) => {
  const subjectsList = store.subjects.map(s => s.name);
  const areasList = [...new Set(store.tutors.map(t => t.area))];
  const classesList = ['Class VI', 'Class VII', 'Class VIII', 'Class IX', 'Class X', 'Class XI', 'Class XII'];

  res.json({
    success: true,
    areas: areasList,
    subjects: subjectsList,
    classes: classesList
  });
});

// 3. TUTOR DETAILS & DASHBOARD
router.get('/tutors/dashboard/analytics', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Tutor profile missing' });

  const tutorBookings = store.bookings.filter(b => b.tutor === profile._id || b.tutor._id === profile._id);
  const pending = tutorBookings.filter(b => b.status === 'pending').length;
  const approved = tutorBookings.filter(b => b.status === 'approved').length;
  const completed = tutorBookings.filter(b => b.status === 'completed').length;
  
  res.json({
    success: true,
    analytics: {
      totalBookings: tutorBookings.length,
      pendingBookings: pending,
      approvedBookings: approved,
      completedBookings: completed,
      estimatedEarnings: (approved + completed) * (profile.fees || 0),
      rating: profile.rating || 0,
      reviewsCount: profile.reviewsCount || 0
    },
    recentBookings: tutorBookings
  });
});

router.get('/tutors/:id', (req, res) => {
  const tutor = store.tutors.find(t => t._id === req.params.id);
  if (!tutor) return res.status(404).json({ success: false, message: 'Tutor not found' });
  
  const tutorReviews = store.reviews.filter(r => r.tutor === tutor._id || r.tutor._id === tutor._id);
  res.json({ success: true, tutor, reviews: tutorReviews });
});

// Mock CRUD for /api/tutors
router.get('/tutors', (req, res) => {
  res.json({ success: true, count: store.tutors.length, tutors: store.tutors });
});

router.post('/tutors', (req, res) => {
  const { name, email, phone, gender, dob, qualification, college, specialization, experience, subjects, classes, boards, teachingMode, languages, area, address, pincode, fees, demoAvailable, availability } = req.body;
  
  if (store.users.some(u => u.email === email)) {
    return res.status(400).json({ success: false, message: 'Tutor profile already exists with this email address' });
  }

  const userId = `u-tutor-${Date.now()}`;
  const newUser = { _id: userId, email, role: 'tutor', isActive: true };
  store.users.push(newUser);

  const tutorId = `t-tutor-${Date.now()}`;
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const newTutor = {
    _id: tutorId,
    user: userId,
    name,
    phone,
    photo: '',
    gender: gender || 'Male',
    dob: dob || '',
    qualification,
    college: college || '',
    specialization: specialization || '',
    experience: Number(experience) || 0,
    subjects: Array.isArray(subjects) ? subjects : JSON.parse(subjects || '[]'),
    classes: Array.isArray(classes) ? classes : JSON.parse(classes || '[]'),
    boards: Array.isArray(boards) ? boards : JSON.parse(boards || '["CBSE"]'),
    teachingMode: Array.isArray(teachingMode) ? teachingMode : JSON.parse(teachingMode || '["online"]'),
    languages: Array.isArray(languages) ? languages : JSON.parse(languages || '[]'),
    area,
    address: address || '',
    pincode: pincode || '',
    latitude: 20.3086,
    longitude: 85.8242,
    fees: Number(fees) || 0,
    demoAvailable: demoAvailable === 'true' || demoAvailable === true,
    availability: Array.isArray(availability) ? availability : JSON.parse(availability || '[]'),
    tutorId: `BBSR-TUT-${randomNum}`,
    certificatePhoto: '',
    idProofPhoto: '',
    rating: 0,
    reviewsCount: 0,
    isVerified: false,
    status: 'pending'
  };
  
  store.tutors.push(newTutor);

  res.status(201).json({
    success: true,
    message: 'Onboarding application submitted successfully!',
    tutor: newTutor
  });
});

router.put('/tutors/:id', (req, res) => {
  const tutor = store.tutors.find(t => t._id === req.params.id);
  if (!tutor) return res.status(404).json({ success: false, message: 'Tutor not found' });
  
  const updateData = { ...req.body };
  ['subjects', 'classes', 'boards', 'teachingMode', 'languages', 'availability'].forEach(field => {
    if (req.body[field] && typeof req.body[field] === 'string') {
      updateData[field] = JSON.parse(req.body[field]);
    }
  });

  Object.assign(tutor, updateData);
  res.json({ success: true, tutor });
});

router.delete('/tutors/:id', (req, res) => {
  const tutor = store.tutors.find(t => t._id === req.params.id);
  if (!tutor) return res.status(404).json({ success: false, message: 'Tutor not found' });
  
  store.users = store.users.filter(u => u._id !== tutor.user);
  store.tutors = store.tutors.filter(t => t._id !== req.params.id);
  
  res.json({ success: true, message: 'Tutor deleted successfully' });
});

router.put('/tutors/profile', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Tutor profile missing' });

  Object.assign(profile, req.body);
  
  // Parse arrays if JSON strings passed via multipart form
  if (req.body.subjects && typeof req.body.subjects === 'string') profile.subjects = JSON.parse(req.body.subjects);
  if (req.body.classes && typeof req.body.classes === 'string') profile.classes = JSON.parse(req.body.classes);
  
  res.json({ success: true, profile });
});

// 4. STUDENT CONTROLS
router.put('/students/profile', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Student profile missing' });

  Object.assign(profile, req.body);
  res.json({ success: true, profile });
});

router.post('/students/favourites/:tutorId', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Student profile missing' });

  const tId = req.params.tutorId;
  const idx = profile.favourites.indexOf(tId);
  let isFavourite = false;

  if (idx >= 0) {
    profile.favourites.splice(idx, 1);
  } else {
    profile.favourites.push(tId);
    isFavourite = true;
  }

  const populatedProfile = {
    ...profile,
    favourites: profile.favourites.map(id => store.tutors.find(t => t._id === id)).filter(Boolean)
  };

  res.json({ success: true, isFavourite, profile: populatedProfile });
});

router.get('/students/favourites', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Student profile missing' });

  const list = profile.favourites.map(id => store.tutors.find(t => t._id === id)).filter(Boolean);
  res.json({ success: true, favourites: list });
});

// 5. BOOKINGS APIs
router.post('/bookings', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Student profile missing' });

  const { tutorId, subject, class: studentClass, preferredDate, preferredTime, studentNotes } = req.body;
  const newBooking = {
    _id: `b-${Date.now()}`,
    student: { _id: profile._id, name: profile.name, phone: profile.phone, class: profile.class, area: profile.area },
    tutor: tutorId,
    subject,
    class: studentClass,
    preferredDate,
    preferredTime,
    status: 'pending',
    studentNotes,
    tutorNotes: '',
    createdAt: new Date().toISOString()
  };

  store.bookings.push(newBooking);
  res.status(201).json({ success: true, booking: newBooking });
});

router.get('/bookings/student', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Student profile missing' });

  // Filter bookings and populate tutor details
  const list = store.bookings
    .filter(b => b.student._id === profile._id)
    .map(b => ({
      ...b,
      tutor: store.tutors.find(t => t._id === b.tutor) || b.tutor
    }));

  res.json({ success: true, bookings: list });
});

router.get('/bookings/tutor', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Tutor profile missing' });

  const list = store.bookings.filter(b => b.tutor === profile._id || b.tutor._id === profile._id);
  res.json({ success: true, bookings: list });
});

router.put('/bookings/:id', (req, res) => {
  const { status, tutorNotes } = req.body;
  const booking = store.bookings.find(b => b._id === req.params.id);
  
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  
  booking.status = status;
  if (tutorNotes !== undefined) booking.tutorNotes = tutorNotes;

  res.json({ success: true, booking });
});

// 6. REVIEWS APIs
router.post('/reviews', (req, res) => {
  const { profile } = getSimulatedUser(req);
  if (!profile) return res.status(401).json({ success: false, message: 'Student profile missing' });

  const { tutorId, rating, reviewText } = req.body;

  const newReview = {
    _id: `r-${Date.now()}`,
    student: { _id: profile._id, name: profile.name, class: profile.class },
    tutor: tutorId,
    rating: Number(rating),
    reviewText,
    createdAt: new Date().toISOString()
  };

  store.reviews.push(newReview);
  
  // Recompute aggregate tutor average rating
  const tutor = store.tutors.find(t => t._id === tutorId);
  if (tutor) {
    const tutorReviews = store.reviews.filter(r => r.tutor === tutorId);
    const avg = tutorReviews.reduce((sum, r) => sum + r.rating, 0) / tutorReviews.length;
    tutor.rating = parseFloat(avg.toFixed(1));
    tutor.reviewsCount = tutorReviews.length;
  }

  res.status(201).json({ success: true, review: newReview });
});

// 7. ADMIN PATHS
router.get('/admin/dashboard/stats', (req, res) => {
  const tutors = store.tutors;
  const pending = tutors.filter(t => !t.isVerified).length;
  const verified = tutors.filter(t => t.isVerified).length;

  res.json({
    success: true,
    stats: {
      tutors: { total: tutors.length, verified, pending },
      students: store.students.length,
      bookings: { total: store.bookings.length, pending: store.bookings.filter(b => b.status === 'pending').length },
      reviews: store.reviews.length
    }
  });
});

router.get('/admin/tutors', (req, res) => {
  const { status } = req.query;
  let list = store.tutors;
  
  if (status === 'pending') list = list.filter(t => !t.isVerified);
  if (status === 'verified') list = list.filter(t => t.isVerified);

  // Map simulated email credentials
  list = list.map(t => {
    const u = store.users.find(user => user._id === t.user);
    return { ...t, user: { email: u ? u.email : 'unknown@mail.com', isActive: true } };
  });

  res.json({ success: true, count: list.length, tutors: list });
});

router.get('/admin/students', (req, res) => {
  const list = store.students.map(s => {
    const u = store.users.find(user => user._id === s.user);
    return { ...s, user: { email: u ? u.email : 'unknown@mail.com', isActive: true } };
  });
  res.json({ success: true, count: list.length, students: list });
});

router.put('/admin/tutors/:id/verify', (req, res) => {
  const { isVerified } = req.body;
  const tutor = store.tutors.find(t => t._id === req.params.id);
  
  if (!tutor) return res.status(404).json({ success: false, message: 'Tutor not found' });
  tutor.isVerified = isVerified;

  res.json({ success: true, message: `Status updated`, tutor });
});

router.get('/admin/reviews', (req, res) => {
  const list = store.reviews.map(r => {
    const tutorObj = store.tutors.find(t => t._id === r.tutor);
    return {
      ...r,
      tutor: { name: tutorObj ? tutorObj.name : 'Unknown Tutor' }
    };
  });
  res.json({ success: true, count: list.length, reviews: list });
});

router.delete('/admin/reviews/:id', (req, res) => {
  store.reviews = store.reviews.filter(r => r._id !== req.params.id);
  res.json({ success: true, message: 'Review deleted' });
});

module.exports = router;
