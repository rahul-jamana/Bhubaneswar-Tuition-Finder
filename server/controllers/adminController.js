const User = require('../models/User');
const Student = require('../models/Student');
const Tutor = require('../models/Tutor');
const DemoBooking = require('../models/DemoBooking');
const Review = require('../models/Review');

// @desc    Get Admin dashboard analytics
// @route   GET /api/admin/dashboard/stats
// @access  Private (Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    const totalTutors = await Tutor.countDocuments();
    const verifiedTutors = await Tutor.countDocuments({ isVerified: true });
    const pendingTutors = await Tutor.countDocuments({ isVerified: false });
    
    const totalStudents = await Student.countDocuments();
    const totalBookings = await DemoBooking.countDocuments();
    const totalReviews = await Review.countDocuments();

    // Group bookings by status
    const bookingsByStatus = await DemoBooking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Format bookings status counts
    const bookingStats = { pending: 0, approved: 0, rejected: 0, completed: 0 };
    bookingsByStatus.forEach(stat => {
      if (bookingStats.hasOwnProperty(stat._id)) {
        bookingStats[stat._id] = stat.count;
      }
    });

    res.json({
      success: true,
      stats: {
        tutors: { total: totalTutors, verified: verifiedTutors, pending: pendingTutors },
        students: totalStudents,
        bookings: { total: totalBookings, ...bookingStats },
        reviews: totalReviews
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all tutors (verified or pending)
// @route   GET /api/admin/tutors
// @access  Private (Admin)
exports.getTutorsList = async (req, res) => {
  try {
    const { status } = req.query; // 'verified', 'pending', or empty for all
    let query = {};
    
    if (status === 'verified') {
      query.isVerified = true;
    } else if (status === 'pending') {
      query.isVerified = false;
    }

    const tutors = await Tutor.find(query)
      .populate({
        path: 'user',
        select: 'email isActive'
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tutors.length, tutors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin)
exports.getStudentsList = async (req, res) => {
  try {
    const students = await Student.find()
      .populate({
        path: 'user',
        select: 'email isActive'
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: students.length, students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve/Verify or reject/Unverify tutor profile
// @route   PUT /api/admin/tutors/:id/verify
// @access  Private (Admin)
exports.verifyTutor = async (req, res) => {
  try {
    const { isVerified } = req.body;
    
    if (isVerified === undefined) {
      return res.status(400).json({ success: false, message: 'Please specify verification state (isVerified)' });
    }

    const tutor = await Tutor.findByIdAndUpdate(
      req.params.id, 
      { isVerified },
      { new: true }
    );

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    res.json({ success: true, message: `Tutor verification status set to: ${isVerified}`, tutor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all platform reviews for moderation
// @route   GET /api/admin/reviews
// @access  Private (Admin)
exports.getReviewsList = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate({
        path: 'student',
        select: 'name'
      })
      .populate({
        path: 'tutor',
        select: 'name area subjects'
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a review
// @route   DELETE /api/admin/reviews/:id
// @access  Private (Admin)
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const tutorId = review.tutor;
    await review.deleteOne();

    // Re-calculate tutor rating
    const TutorModel = require('../models/Tutor');
    const ReviewModel = require('../models/Review');
    
    const reviewCountObj = await ReviewModel.aggregate([
      { $match: { tutor: tutorId } },
      { $group: { _id: '$tutor', averageRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    if (reviewCountObj.length > 0) {
      await TutorModel.findByIdAndUpdate(tutorId, {
        rating: parseFloat(reviewCountObj[0].averageRating.toFixed(1)),
        reviewsCount: reviewCountObj[0].count
      });
    } else {
      await TutorModel.findByIdAndUpdate(tutorId, {
        rating: 0,
        reviewsCount: 0
      });
    }

    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
