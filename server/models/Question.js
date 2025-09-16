const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  category: {
    type: String,
    enum: ['scalability', 'database', 'caching', 'load-balancing', 'microservices', 'messaging', 'security', 'monitoring'],
    required: true
  },
  expectedTopics: [String], // Topics that should be covered in a good answer
  hints: [String], // Progressive hints for the question
  timeLimit: {
    type: Number,
    default: 1800 // 30 minutes in seconds
  },
  sampleAnswer: {
    type: String,
    required: true
  },
  evaluationCriteria: {
    architecture: { 
      weight: { type: Number, required: true }, 
      description: { type: String, required: true }
    },
    scalability: { 
      weight: { type: Number, required: true }, 
      description: { type: String, required: true }
    },
    dataModeling: { 
      weight: { type: Number, required: true }, 
      description: { type: String, required: true }
    },
    tradeoffs: { 
      weight: { type: Number, required: true }, 
      description: { type: String, required: true }
    },
    communication: { 
      weight: { type: Number, required: true }, 
      description: { type: String, required: true }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Question', questionSchema);
