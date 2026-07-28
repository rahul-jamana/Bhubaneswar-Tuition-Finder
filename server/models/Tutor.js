const mongoose = require('mongoose');

const TutorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number'],
    trim: true
  },
  photo: {
    type: String,
    default: ''
  },
  qualification: {
    type: String,
    required: [true, 'Please provide your qualification'],
    trim: true
  },
  experience: {
    type: Number,
    required: [true, 'Please provide your experience in years'],
    default: 0
  },
  subjects: [{
    type: String,
    required: true
  }],
  classes: [{
    type: String,
    required: true
  }],
  boards: [{
    type: String,
    enum: ['CBSE', 'ICSE', 'State Board', 'Other'],
    default: ['CBSE']
  }],
  fees: {
    type: Number,
    required: [true, 'Please specify your tuition fees (per month)'],
    default: 0
  },
  availability: [{
    type: String // 'Weekdays Evening', 'Weekends Morning', etc.
  }],
  teachingMode: [{
    type: String,
    enum: ['online', 'offline', 'home'],
    default: ['offline']
  }],
  area: {
    type: String,
    required: [true, 'Please specify your tutoring area in Bhubaneswar'],
    trim: true
  },
  latitude: {
    type: Number,
    required: true,
    default: 20.2961 // Default Bhubaneswar lat
  },
  longitude: {
    type: Number,
    required: true,
    default: 85.8245 // Default Bhubaneswar lng
  },
  bio: {
    type: String,
    trim: true,
    default: ''
  },
  rating: {
    type: Number,
    default: 0
  },
  reviewsCount: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false // Set to false initially, approved by admin
  },
  tutorId: {
    type: String,
    unique: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: 'Male'
  },
  dob: {
    type: String,
    default: ''
  },
  specialization: {
    type: String,
    default: ''
  },
  college: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  pincode: {
    type: String,
    default: ''
  },
  languages: [{
    type: String
  }],
  demoAvailable: {
    type: Boolean,
    default: false
  },
  certificatePhoto: {
    type: String,
    default: ''
  },
  idProofPhoto: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-generate unique Tutor ID before saving
TutorSchema.pre('save', async function(next) {
  if (!this.tutorId) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.tutorId = `BBSR-TUT-${randomNum}`;
  }
  
  // Keep isVerified synced with status for backward compatibility
  if (this.status === 'approved') {
    this.isVerified = true;
  } else {
    this.isVerified = false;
  }
  
  next();
});

module.exports = mongoose.model('Tutor', TutorSchema);
