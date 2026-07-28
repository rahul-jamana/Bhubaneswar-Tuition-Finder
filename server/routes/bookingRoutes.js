const express = require('express');
const router = express.Router();
const { 
  createBooking, 
  getStudentBookings, 
  getTutorBookings, 
  updateBookingStatus 
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// Student creates or reads bookings
router.post('/', createBooking);
router.get('/student', getStudentBookings);

// Tutor reads or edits bookings
router.get('/tutor', getTutorBookings);
router.put('/:id', updateBookingStatus);

module.exports = router;
