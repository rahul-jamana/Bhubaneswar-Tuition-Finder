const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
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
  rating: {
    type: Number,
    required: [true, 'Please provide a rating (1 to 5)'],
    min: 1,
    max: 5
  },
  reviewText: {
    type: String,
    required: [true, 'Please write a review comment'],
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Update Tutor overall rating after a review is saved
ReviewSchema.post('save', async function() {
  const Tutor = mongoose.model('Tutor');
  const reviewCountObj = await this.constructor.aggregate([
    { $match: { tutor: this.tutor } },
    { $group: { _id: '$tutor', averageRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  if (reviewCountObj.length > 0) {
    await Tutor.findByIdAndUpdate(this.tutor, {
      rating: parseFloat(reviewCountObj[0].averageRating.toFixed(1)),
      reviewsCount: reviewCountObj[0].count
    });
  }
});

module.exports = mongoose.model('Review', ReviewSchema);
