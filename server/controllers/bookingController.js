const DemoBooking = require('../models/DemoBooking');
const Student = require('../models/Student');
const Tutor = require('../models/Tutor');

// @desc    Create a demo booking
// @route   POST /api/bookings
// @access  Private (Student)
exports.createBooking = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const { tutorId, subject, class: studentClass, preferredDate, preferredTime, studentNotes } = req.body;

    const tutor = await Tutor.findById(tutorId);
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    const booking = await DemoBooking.create({
      student: student._id,
      tutor: tutorId,
      subject,
      class: studentClass,
      preferredDate,
      preferredTime,
      studentNotes
    });

    res.status(201).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get bookings for current student
// @route   GET /api/bookings/student
// @access  Private (Student)
exports.getStudentBookings = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const bookings = await DemoBooking.find({ student: student._id })
      .populate({
        path: 'tutor',
        select: 'name phone area subjects photo qualifications fees'
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get bookings for current tutor
// @route   GET /api/bookings/tutor
// @access  Private (Tutor)
exports.getTutorBookings = async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ user: req.user.id });
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found' });
    }

    const bookings = await DemoBooking.find({ tutor: tutor._id })
      .populate({
        path: 'student',
        select: 'name phone area class board parentName photo'
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update booking status (approve/reject/complete)
// @route   PUT /api/bookings/:id
// @access  Private (Tutor)
exports.updateBookingStatus = async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ user: req.user.id });
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found' });
    }

    const { status, tutorNotes } = req.body;
    if (!['approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status update' });
    }

    const booking = await DemoBooking.findOne({ _id: req.params.id, tutor: tutor._id });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found or unauthorized' });
    }

    booking.status = status;
    if (tutorNotes !== undefined) {
      booking.tutorNotes = tutorNotes;
    }

    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
