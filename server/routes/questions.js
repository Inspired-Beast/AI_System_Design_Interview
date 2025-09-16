const express = require('express');
const Question = require('../models/Question');
const auth = require('../middleware/auth');

const router = express.Router();

// Get questions by difficulty and category
router.get('/', auth, async (req, res) => {
  try {
    const { difficulty, category, limit = 10 } = req.query;
    
    const filter = {};
    if (difficulty) filter.difficulty = difficulty;
    if (category) filter.category = category;

    const questions = await Question.find(filter)
      .limit(parseInt(limit))
      .select('-sampleAnswer -evaluationCriteria')
      .sort({ createdAt: -1 });

    res.json(questions);
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ message: 'Failed to get questions' });
  }
});

// Get question by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ message: 'Failed to get question' });
  }
});

// Get question categories
router.get('/categories/list', auth, async (req, res) => {
  try {
    const categories = await Question.distinct('category');
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Failed to get categories' });
  }
});

// Get difficulty levels
router.get('/difficulties/list', auth, async (req, res) => {
  try {
    const difficulties = await Question.distinct('difficulty');
    res.json(difficulties);
  } catch (error) {
    console.error('Get difficulties error:', error);
    res.status(500).json({ message: 'Failed to get difficulties' });
  }
});

module.exports = router;
