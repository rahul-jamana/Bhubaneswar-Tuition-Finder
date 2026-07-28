const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Tutor = require('../models/Tutor');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'jwtsecretkey123456', {
    expiresIn: '30d'
  });
};

// @desc    Register a new student
// @route   POST /api/auth/register/student
// @access  Public
exports.registerStudent = async (req, res) => {
  const { email, password, name, phone, parentName, class: studentClass, board, area } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Create primary User record
    const user = await User.create({
      email,
      password,
      role: 'student'
    });

    // Create Student Profile
    const student = await Student.create({
      user: user._id,
      name,
      phone,
      parentName,
      class: studentClass,
      board,
      area
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        email: user.email,
        role: user.role
      },
      profile: student
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Register a new tutor
// @route   POST /api/auth/register/tutor
// @access  Public
exports.registerTutor = async (req, res) => {
  const {
    email,
    password,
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

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Create primary User record
    const user = await User.create({
      email,
      password,
      role: 'tutor'
    });

    // Create Tutor Profile
    const tutor = await Tutor.create({
      user: user._id,
      name,
      phone,
      qualification,
      experience: experience || 0,
      subjects: Array.isArray(subjects) ? subjects : [subjects],
      classes: Array.isArray(classes) ? classes : [classes],
      boards: Array.isArray(boards) ? boards : [boards],
      fees: fees || 0,
      availability: Array.isArray(availability) ? availability : [availability],
      teachingMode: Array.isArray(teachingMode) ? teachingMode : [teachingMode],
      area,
      latitude: latitude || 20.2961,
      longitude: longitude || 85.8245,
      bio: bio || ''
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        email: user.email,
        role: user.role
      },
      profile: tutor
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id });
    } else if (user.role === 'tutor') {
      profile = await Tutor.findOne({ user: user._id });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        email: user.email,
        role: user.role
      },
      profile
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current logged in user details
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    let profile = null;

    if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id }).populate('favourites');
    } else if (user.role === 'tutor') {
      profile = await Tutor.findOne({ user: user._id });
    }

    res.json({
      success: true,
      user,
      profile
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
