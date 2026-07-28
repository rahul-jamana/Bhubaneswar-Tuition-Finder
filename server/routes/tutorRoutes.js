const express = require('express');
const router = express.Router();
const { 
  updateProfile, 
  getTutorById, 
  getAnalytics,
  getAllTutors,
  createTutorOnboard,
  updateTutorById,
  deleteTutorById
} = require('../controllers/tutorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getAllTutors);
router.post('/', upload.uploadOnboardingFields, createTutorOnboard);
router.get('/:id', getTutorById);
router.put('/:id', upload.uploadOnboardingFields, updateTutorById);
router.delete('/:id', deleteTutorById);

// Protected routes (Tutor role only)
router.use(protect);
router.use(authorize('tutor'));

router.put('/profile', upload.single('photo'), updateProfile);
router.get('/dashboard/analytics', getAnalytics);

module.exports = router;
