const express = require('express');
const router = express.Router();
const { 
  updateProfile, 
  toggleFavourite, 
  getFavourites, 
  addSearchHistory, 
  getSearchHistory 
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);
router.use(authorize('student'));

router.put('/profile', upload.single('photo'), updateProfile);
router.post('/favourites/:tutorId', toggleFavourite);
router.get('/favourites', getFavourites);
router.post('/search-history', addSearchHistory);
router.get('/search-history', getSearchHistory);

module.exports = router;
