const Review = require('../models/Review');
const Student = require('../models/Student');
const Tutor = require('../models/Tutor');

// @desc    Add review for a tutor
// @route   POST /api/reviews
// @access  Private (Student)
exports.addReview = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const { tutorId, rating, reviewText } = req.body;

    const tutor = await Tutor.findById(tutorId);
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    // Check if student already reviewed this tutor
    const existingReview = await Review.findOne({ student: student._id, tutor: tutorId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this tutor' });
    }

    const review = await Review.create({
      student: student._id,
      tutor: tutorId,
      rating: Number(rating),
      reviewText
    });

    res.status(201).json({ success: true, review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reviews for a tutor
// @route   GET /api/reviews/tutor/:tutorId
// @access  Public
exports.getTutorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ tutor: req.params.tutorId })
      .populate({
        path: 'student',
        select: 'name class photo'
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
