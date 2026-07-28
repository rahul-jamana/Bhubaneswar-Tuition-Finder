const mongoose = require('mongoose');

const DemoBookingSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutor',
    required: true
  },
  subject: {
    type: String,
    required: [true, 'Please select a subject'],
    trim: true
  },
  class: {
    type: String,
    required: [true, 'Please specify the student class'],
    trim: true
  },
  preferredDate: {
    type: Date,
    required: [true, 'Please select a date for the demo']
  },
  preferredTime: {
    type: String,
    required: [true, 'Please select a time for the demo'],
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  studentNotes: {
    type: String,
    trim: true,
    default: ''
  },
  tutorNotes: {
    type: String,
    trim: true,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DemoBooking', DemoBookingSchema);
