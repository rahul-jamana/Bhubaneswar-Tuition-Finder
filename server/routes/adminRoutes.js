const express = require('express');
const router = express.Router();
const { 
  getDashboardStats, 
  getTutorsList, 
  getStudentsList, 
  verifyTutor, 
  getReviewsList, 
  deleteReview 
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard/stats', getDashboardStats);
router.get('/tutors', getTutorsList);
router.get('/students', getStudentsList);
router.put('/tutors/:id/verify', verifyTutor);
router.get('/reviews', getReviewsList);
router.delete('/reviews/:id', deleteReview);

module.exports = router;
