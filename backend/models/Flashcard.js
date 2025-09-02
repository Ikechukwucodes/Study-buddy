const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question is required'],
    trim: true,
    maxlength: [1000, 'Question cannot exceed 1000 characters']
  },
  answer: {
    type: String,
    required: [true, 'Answer is required'],
    trim: true,
    maxlength: [2000, 'Answer cannot exceed 2000 characters']
  },
  user_id: {
    type: String,
    default: 'anonymous',
    trim: true
  },
  source_text: {
    type: String,
    required: [true, 'Source text is required'],
    trim: true
  },
  category: {
    type: String,
    default: 'general',
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  tags: [{
    type: String,
    trim: true
  }],
  times_reviewed: {
    type: Number,
    default: 0
  },
  last_reviewed: {
    type: Date,
    default: Date.now
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Index for better query performance
flashcardSchema.index({ user_id: 1, created_at: -1 });
flashcardSchema.index({ category: 1, difficulty: 1 });

// Pre-save middleware to update the updated_at field
flashcardSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

module.exports = mongoose.model('Flashcard', flashcardSchema);
