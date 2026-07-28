const Student = require('../models/Student');
const Tutor = require('../models/Tutor');

// @desc    Update student profile
// @route   PUT /api/students/profile
// @access  Private (Student)
exports.updateProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const { name, phone, parentName, class: studentClass, board, area } = req.body;

    student.name = name || student.name;
    student.phone = phone || student.phone;
    student.parentName = parentName !== undefined ? parentName : student.parentName;
    student.class = studentClass || student.class;
    student.board = board || student.board;
    student.area = area || student.area;

    if (req.file) {
      student.photo = `/uploads/${req.file.filename}`;
    }

    const updatedStudent = await student.save();
    res.json({ success: true, profile: updatedStudent });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle favourite tutor
// @route   POST /api/students/favourites/:tutorId
// @access  Private (Student)
exports.toggleFavourite = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const tutorId = req.params.tutorId;
    const tutor = await Tutor.findById(tutorId);
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    const index = student.favourites.indexOf(tutorId);
    let isFavourite = false;

    if (index >= 0) {
      // Remove from favourites
      student.favourites.splice(index, 1);
    } else {
      // Add to favourites
      student.favourites.push(tutorId);
      isFavourite = true;
    }

    await student.save();
    
    // Return complete updated profile populated with favourites
    const updatedStudent = await Student.findOne({ user: req.user.id }).populate('favourites');

    res.json({ 
      success: true, 
      isFavourite, 
      favourites: updatedStudent.favourites,
      profile: updatedStudent
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get favourite tutors
// @route   GET /api/students/favourites
// @access  Private (Student)
exports.getFavourites = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id }).populate('favourites');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    res.json({ success: true, favourites: student.favourites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add search history
// @route   POST /api/students/search-history
// @access  Private (Student)
exports.addSearchHistory = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const { query } = req.body;
    if (!query || query.trim() === '') {
      return res.status(400).json({ success: false, message: 'Query string required' });
    }

    // Prevent duplicates in history, push to top
    student.searchHistory = student.searchHistory.filter(q => q !== query);
    student.searchHistory.unshift(query);
    
    // Limit history length to 10
    if (student.searchHistory.length > 10) {
      student.searchHistory.pop();
    }

    await student.save();
    res.json({ success: true, searchHistory: student.searchHistory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get search history
// @route   GET /api/students/search-history
// @access  Private (Student)
exports.getSearchHistory = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    res.json({ success: true, searchHistory: student.searchHistory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
