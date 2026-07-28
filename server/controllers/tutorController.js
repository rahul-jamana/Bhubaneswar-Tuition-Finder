const Tutor = require('../models/Tutor');
const DemoBooking = require('../models/DemoBooking');
const Review = require('../models/Review');

// @desc    Update tutor profile
// @route   PUT /api/tutors/profile
// @access  Private (Tutor)
exports.updateProfile = async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ user: req.user.id });
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found' });
    }

    const {
      name,
      phone,
      qualification,
      experience,
      subjects,
      classes,
      boards,
      fees,
      availability,
      teachingMode,
      area,
      latitude,
      longitude,
      bio
    } = req.body;

    tutor.name = name || tutor.name;
    tutor.phone = phone || tutor.phone;
    tutor.qualification = qualification || tutor.qualification;
    tutor.experience = experience !== undefined ? Number(experience) : tutor.experience;
    tutor.subjects = subjects ? (Array.isArray(subjects) ? subjects : JSON.parse(subjects)) : tutor.subjects;
    tutor.classes = classes ? (Array.isArray(classes) ? classes : JSON.parse(classes)) : tutor.classes;
    tutor.boards = boards ? (Array.isArray(boards) ? boards : JSON.parse(boards)) : tutor.boards;
    tutor.fees = fees !== undefined ? Number(fees) : tutor.fees;
    tutor.availability = availability ? (Array.isArray(availability) ? availability : JSON.parse(availability)) : tutor.availability;
    tutor.teachingMode = teachingMode ? (Array.isArray(teachingMode) ? teachingMode : JSON.parse(teachingMode)) : tutor.teachingMode;
    tutor.area = area || tutor.area;
    tutor.latitude = latitude !== undefined ? Number(latitude) : tutor.latitude;
    tutor.longitude = longitude !== undefined ? Number(longitude) : tutor.longitude;
    tutor.bio = bio !== undefined ? bio : tutor.bio;

    if (req.file) {
      tutor.photo = `/uploads/${req.file.filename}`;
    }

    const updatedTutor = await tutor.save();
    res.json({ success: true, profile: updatedTutor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get tutor profile (public/private details)
// @route   GET /api/tutors/:id
// @access  Public
exports.getTutorById = async (req, res) => {
  try {
    const tutor = await Tutor.findById(req.params.id).populate({
      path: 'user',
      select: 'email'
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    // Fetch tutor reviews
    const reviews = await Review.find({ tutor: tutor._id }).populate({
      path: 'student',
      select: 'name photo class'
    });

    res.json({ success: true, tutor, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get tutor dashboard analytics
// @route   GET /api/tutors/dashboard/analytics
// @access  Private (Tutor)
exports.getAnalytics = async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ user: req.user.id });
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found' });
    }

    const totalBookings = await DemoBooking.countDocuments({ tutor: tutor._id });
    const pendingBookings = await DemoBooking.countDocuments({ tutor: tutor._id, status: 'pending' });
    const approvedBookings = await DemoBooking.countDocuments({ tutor: tutor._id, status: 'approved' });
    const completedBookings = await DemoBooking.countDocuments({ tutor: tutor._id, status: 'completed' });
    
    // Calculate estimate earnings (mock analytical representation: fee * approved/completed bookings)
    const estimatedEarnings = (approvedBookings + completedBookings) * tutor.fees;

    // Get recent booking requests
    const recentBookings = await DemoBooking.find({ tutor: tutor._id })
      .populate({
        path: 'student',
        select: 'name phone area class photo'
      })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      analytics: {
        totalBookings,
        pendingBookings,
        approvedBookings,
        completedBookings,
        estimatedEarnings,
        rating: tutor.rating,
        reviewsCount: tutor.reviewsCount
      },
      recentBookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all tutors
// @route   GET /api/tutors
// @access  Public
exports.getAllTutors = async (req, res) => {
  try {
    const tutors = await Tutor.find().populate({
      path: 'user',
      select: 'email isActive'
    });
    res.json({ success: true, count: tutors.length, tutors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Onboard/Create new tutor profile
// @route   POST /api/tutors
// @access  Public
exports.createTutorOnboard = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      gender,
      dob,
      qualification,
      college,
      specialization,
      experience,
      subjects, // JSON array
      classes, // JSON array
      boards, // JSON array
      teachingMode, // JSON array
      languages, // JSON array
      area,
      address,
      pincode,
      fees,
      demoAvailable,
      availability // JSON array
    } = req.body;

    // Check if email already registered
    const User = require('../models/User');
    let user = await User.findOne({ email });
    if (user) {
      // Check if tutor profile already exists for this email
      const tutorExists = await Tutor.findOne({ user: user._id });
      if (tutorExists) {
        return res.status(400).json({ success: false, message: 'Tutor profile already exists with this email address' });
      }
    } else {
      // Create new User credentials record (default password matches phone for testing convenience)
      user = await User.create({
        email,
        password: phone || 'tutor123',
        role: 'tutor'
      });
    }

    // Extract file paths from Multer fields
    let photoPath = '';
    let certPath = '';
    let idPath = '';

    if (req.files) {
      if (req.files['photo'] && req.files['photo'][0]) {
        photoPath = `/uploads/${req.files['photo'][0].filename}`;
      }
      if (req.files['certificate'] && req.files['certificate'][0]) {
        certPath = `/uploads/${req.files['certificate'][0].filename}`;
      }
      if (req.files['idProof'] && req.files['idProof'][0]) {
        idPath = `/uploads/${req.files['idProof'][0].filename}`;
      }
    }

    // Parse array inputs
    const parsedSubjects = subjects ? (Array.isArray(subjects) ? subjects : JSON.parse(subjects)) : [];
    const parsedClasses = classes ? (Array.isArray(classes) ? classes : JSON.parse(classes)) : [];
    const parsedBoards = boards ? (Array.isArray(boards) ? boards : JSON.parse(boards)) : ['CBSE'];
    const parsedModes = teachingMode ? (Array.isArray(teachingMode) ? teachingMode : JSON.parse(teachingMode)) : ['online'];
    const parsedLanguages = languages ? (Array.isArray(languages) ? languages : JSON.parse(languages)) : [];
    const parsedAvailability = availability ? (Array.isArray(availability) ? availability : JSON.parse(availability)) : [];

    // Area coordinates pre-loader
    const areaCoordinates = {
      'Patia': { lat: 20.3533, lng: 85.8189 },
      'Nayapalli': { lat: 20.3004, lng: 85.8080 },
      'Jayadev Vihar': { lat: 20.3086, lng: 85.8242 },
      'Saheed Nagar': { lat: 20.2892, lng: 85.8441 },
      'Khandagiri': { lat: 20.2642, lng: 85.7876 }
    };
    const coords = areaCoordinates[area] || { lat: 20.2961, lng: 85.8245 };

    // Create Tutor profile record
    const tutor = await Tutor.create({
      user: user._id,
      name,
      phone,
      photo: photoPath,
      gender: gender || 'Male',
      dob: dob || '',
      qualification,
      college: college || '',
      specialization: specialization || '',
      experience: Number(experience) || 0,
      subjects: parsedSubjects,
      classes: parsedClasses,
      boards: parsedBoards,
      teachingMode: parsedModes,
      languages: parsedLanguages,
      area,
      address: address || '',
      pincode: pincode || '',
      latitude: coords.lat,
      longitude: coords.lng,
      fees: Number(fees) || 0,
      demoAvailable: demoAvailable === 'true' || demoAvailable === true,
      availability: parsedAvailability,
      certificatePhoto: certPath,
      idProofPhoto: idPath,
      status: 'pending' // Default status
    });

    res.status(201).json({
      success: true,
      message: 'Onboarding application submitted successfully!',
      tutor
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update tutor profile by ID
// @route   PUT /api/tutors/:id
// @access  Public (Tutor / Admin)
exports.updateTutorById = async (req, res) => {
  try {
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    const fieldsToUpdate = { ...req.body };
    
    // Parse JSON arrays if updated as strings
    ['subjects', 'classes', 'boards', 'teachingMode', 'languages', 'availability'].forEach(field => {
      if (req.body[field] && typeof req.body[field] === 'string') {
        fieldsToUpdate[field] = JSON.parse(req.body[field]);
      }
    });

    // Update files if any uploaded
    if (req.files) {
      if (req.files['photo'] && req.files['photo'][0]) {
        fieldsToUpdate.photo = `/uploads/${req.files['photo'][0].filename}`;
      }
      if (req.files['certificate'] && req.files['certificate'][0]) {
        fieldsToUpdate.certificatePhoto = `/uploads/${req.files['certificate'][0].filename}`;
      }
      if (req.files['idProof'] && req.files['idProof'][0]) {
        fieldsToUpdate.idProofPhoto = `/uploads/${req.files['idProof'][0].filename}`;
      }
    }

    const updatedTutor = await Tutor.findByIdAndUpdate(
      req.params.id,
      { $set: fieldsToUpdate },
      { new: true, runValidators: true }
    );

    res.json({ success: true, tutor: updatedTutor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete tutor profile by ID
// @route   DELETE /api/tutors/:id
// @access  Public (Admin)
exports.deleteTutorById = async (req, res) => {
  try {
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    // Delete associated User credentials record as well
    const User = require('../models/User');
    await User.findByIdAndDelete(tutor.user);
    
    await tutor.deleteOne();

    res.json({ success: true, message: 'Tutor profile and credentials deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
