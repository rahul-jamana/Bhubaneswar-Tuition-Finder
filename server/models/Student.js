const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number'],
    trim: true
  },
  parentName: {
    type: String,
    trim: true
  },
  class: {
    type: String,
    required: [true, 'Please specify your class/grade'],
    trim: true
  },
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State Board', 'Other'],
    default: 'CBSE'
  },
  area: {
    type: String,
    required: [true, 'Please provide your area in Bhubaneswar'],
    trim: true
  },
  photo: {
    type: String,
    default: ''
  },
  favourites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutor'
  }],
  searchHistory: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Student', StudentSchema);
