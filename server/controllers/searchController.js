const Tutor = require('../models/Tutor');
const Subject = require('../models/Subject');

// @desc    Search tutors with filters & AI matching
// @route   GET /api/search
// @access  Public
exports.searchTutors = async (req, res) => {
  try {
    const {
      query,
      area,
      subject,
      class: studentClass,
      board,
      feesMin,
      feesMax,
      experience,
      gender, // Add dummy check or tutor field if needed, otherwise ignore or match name prefix/general match
      teachingMode,
      rating
    } = req.query;

    let filter = {};

    // Only search verified tutors for public searches
    filter.isVerified = true;

    // Filter by area
    if (area && area !== '') {
      filter.area = { $regex: area, $options: 'i' };
    }

    // Filter by subject
    if (subject && subject !== '') {
      filter.subjects = { $regex: subject, $options: 'i' };
    }

    // Filter by class
    if (studentClass && studentClass !== '') {
      filter.classes = { $regex: studentClass, $options: 'i' };
    }

    // Filter by board
    if (board && board !== '') {
      filter.boards = { $regex: board, $options: 'i' };
    }

    // Filter by fees
    if (feesMin || feesMax) {
      filter.fees = {};
      if (feesMin) filter.fees.$gte = Number(feesMin);
      if (feesMax) filter.fees.$lte = Number(feesMax);
    }

    // Filter by experience
    if (experience && experience !== '') {
      filter.experience = { $gte: Number(experience) };
    }

    // Filter by teaching mode
    if (teachingMode && teachingMode !== '') {
      filter.teachingMode = { $regex: teachingMode, $options: 'i' };
    }

    // Filter by rating
    if (rating && rating !== '') {
      filter.rating = { $gte: Number(rating) };
    }

    // Keyword search (query) in name, qualification, or bio
    if (query && query.trim() !== '') {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { qualification: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } },
        { subjects: { $regex: query, $options: 'i' } }
      ];
    }

    // Query tutors
    let tutors = await Tutor.find(filter);

    // AI-like tutor recommendation score calculation
    // Calculate a matching score: rating * 0.4 + experience * 0.3 + (subject match strength) + (mode match strength)
    tutors = tutors.map(tutor => {
      let score = 0;
      score += (tutor.rating || 0) * 15; // Max 75 pts (rating 5 * 15)
      score += Math.min((tutor.experience || 0) * 3, 25); // Max 25 pts (10 years * 3 = 30, capped at 25)
      
      // Bonus point for verified and highly reviewed
      if (tutor.reviewsCount > 5) score += 5;
      
      const tutorObj = tutor.toObject();
      tutorObj.recommendationScore = Math.round(score);
      return tutorObj;
    });

    // Sort by recommendationScore descending by default
    tutors.sort((a, b) => b.recommendationScore - a.recommendationScore);

    res.json({ success: true, count: tutors.length, tutors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get autocomplete suggestions and static filter options
// @route   GET /api/search/filters
// @access  Public
exports.getSearchFilters = async (req, res) => {
  try {
    // Fetch unique lists from the database to build dynamic selects
    const subjects = await Subject.find().select('name category -_id');
    const tutors = await Tutor.find({ isVerified: true });
    
    // Extract unique areas
    const areas = [...new Set(tutors.map(t => t.area).filter(Boolean))];
    
    // Extract unique classes
    const classesList = [];
    tutors.forEach(t => {
      if (Array.isArray(t.classes)) {
        t.classes.forEach(c => {
          if (!classesList.includes(c)) classesList.push(c);
        });
      }
    });

    res.json({
      success: true,
      areas,
      subjects: subjects.map(s => s.name),
      classes: classesList
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
