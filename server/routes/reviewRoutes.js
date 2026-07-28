const express = require('express');
const router = express.Router();
const { addReview, getTutorReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/tutor/:tutorId', getTutorReviews);

// Add review requires student role auth
router.post('/', protect, authorize('student'), addReview);

module.exports = router;
