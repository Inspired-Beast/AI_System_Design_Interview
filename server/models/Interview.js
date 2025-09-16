const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'paused'],
    default: 'active'
  },
  interviewType: {
    type: String,
    enum: ['standard', 'estimation-focused'],
    default: 'standard'
  },
  currentPhase: {
    type: String,
    enum: ['estimation', 'cross-questions', 'design', 'feedback'],
    default: 'estimation'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  questions: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question'
    },
    question: String,
    userAnswer: String,
    aiFeedback: String,
    score: Number,
    timeSpent: Number, // in seconds
    timestamp: Date
  }],
  estimations: [{
    type: {
      type: String,
      enum: ['users', 'requests', 'storage', 'bandwidth', 'cost', 'latency']
    },
    userEstimate: String,
    aiFeedback: String,
    actualRange: String,
    timestamp: Date
  }],
  crossQuestions: [{
    question: String,
    userAnswer: String,
    aiFeedback: String,
    timestamp: Date
  }],
  chatMessages: [{
    role: {
      type: String,
      enum: ['user', 'ai'],
      required: true
    },
    message: String,
    phase: {
      type: String,
      enum: ['estimation', 'cross-questions', 'design'],
      default: 'estimation'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  currentQuestionIndex: {
    type: Number,
    default: 0
  },
  totalScore: {
    type: Number,
    default: 0
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  totalDuration: Number, // in seconds
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Interview', interviewSchema);
