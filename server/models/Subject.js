const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a subject name'],
    unique: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['Primary', 'Secondary', 'Higher Secondary', 'Competitive Exams', 'Languages', 'Other'],
    default: 'Secondary'
  }
});

module.exports = mongoose.model('Subject', SubjectSchema);
