const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Interview = require('../models/Interview');
const Question = require('../models/Question');
const User = require('../models/User');
const aiService = require('../services/aiService');
const auth = require('../middleware/auth');

const router = express.Router();

// Start new interview
router.post('/start', auth, async (req, res) => {
  try {
    const { difficulty, category, interviewType = 'standard' } = req.body;
    const userId = req.userId;

    // Generate session ID
    const sessionId = uuidv4();

    // Generate first question using AI
    const aiQuestion = await aiService.generateQuestion(difficulty, category);
    
    // Save question to database
    const question = new Question(aiQuestion);
    await question.save();

    // Create interview session
    const interview = new Interview({
      userId,
      sessionId,
      difficulty: difficulty || 'medium',
      interviewType: interviewType,
      currentPhase: interviewType === 'estimation-focused' ? 'estimation' : 'design',
      questions: [{
        questionId: question._id,
        question: aiQuestion.description,
        timestamp: new Date()
      }]
    });

    await interview.save();

    let responseData = {
      sessionId,
      interviewType,
      currentPhase: interview.currentPhase,
      question: {
        id: question._id,
        title: aiQuestion.title,
        description: aiQuestion.description,
        difficulty: aiQuestion.difficulty,
        category: aiQuestion.category,
        expectedTopics: aiQuestion.expectedTopics,
        timeLimit: aiQuestion.timeLimit
      },
      currentQuestionIndex: 0,
      totalQuestions: 1
    };

    // If estimation-focused, generate estimation questions
    if (interviewType === 'estimation-focused') {
      const estimationQuestions = await aiService.generateEstimationQuestions(aiQuestion, difficulty);
      responseData.estimationQuestions = estimationQuestions;
    }

    res.json(responseData);
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({ message: 'Failed to start interview' });
  }
});

// Submit answer and get feedback
router.post('/answer', auth, async (req, res) => {
  try {
    const { sessionId, answer, timeSpent } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    const currentQuestionIndex = interview.currentQuestionIndex;
    const currentQuestion = interview.questions[currentQuestionIndex];
    
    if (!currentQuestion) {
      return res.status(400).json({ message: 'No current question' });
    }

    // Get the full question details
    const question = await Question.findById(currentQuestion.questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Evaluate answer using AI
    const evaluation = await aiService.evaluateAnswer(question, answer, timeSpent);

    // Update interview with answer and feedback
    interview.questions[currentQuestionIndex].userAnswer = answer;
    interview.questions[currentQuestionIndex].aiFeedback = JSON.stringify(evaluation.feedback);
    interview.questions[currentQuestionIndex].score = evaluation.overallScore;
    interview.questions[currentQuestionIndex].timeSpent = timeSpent;

    // Update total score
    interview.totalScore = (interview.totalScore + evaluation.overallScore) / 2;

    await interview.save();

    res.json({
      evaluation,
      currentQuestionIndex,
      totalScore: interview.totalScore,
      nextQuestion: null // Will be generated if needed
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ message: 'Failed to submit answer' });
  }
});

// Get next question
router.post('/next-question', auth, async (req, res) => {
  try {
    const { sessionId, difficulty, category } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    // Generate next question using AI
    const aiQuestion = await aiService.generateQuestion(difficulty, category);
    
    // Save question to database
    const question = new Question(aiQuestion);
    await question.save();

    // Add question to interview
    interview.questions.push({
      questionId: question._id,
      question: aiQuestion.description,
      timestamp: new Date()
    });
    interview.currentQuestionIndex = interview.questions.length - 1;

    await interview.save();

    res.json({
      question: {
        id: question._id,
        title: aiQuestion.title,
        description: aiQuestion.description,
        difficulty: aiQuestion.difficulty,
        category: aiQuestion.category,
        expectedTopics: aiQuestion.expectedTopics,
        timeLimit: aiQuestion.timeLimit
      },
      currentQuestionIndex: interview.currentQuestionIndex,
      totalQuestions: interview.questions.length
    });
  } catch (error) {
    console.error('Next question error:', error);
    res.status(500).json({ message: 'Failed to get next question' });
  }
});

// Get interview history
router.get('/history', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { page = 1, limit = 10 } = req.query;

    const interviews = await Interview.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-questions.userAnswer -questions.aiFeedback');

    const total = await Interview.countDocuments({ userId });

    res.json({
      interviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Failed to get interview history' });
  }
});

// Get specific interview details
router.get('/:sessionId', auth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    res.json(interview);
  } catch (error) {
    console.error('Get interview error:', error);
    res.status(500).json({ message: 'Failed to get interview' });
  }
});

// End interview
router.post('/end', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    interview.status = 'completed';
    interview.endTime = new Date();
    interview.totalDuration = Math.floor((interview.endTime - interview.startTime) / 1000);

    // Update user stats
    const user = await User.findById(userId);
    user.stats.totalInterviews += 1;
    user.stats.averageScore = (user.stats.averageScore + interview.totalScore) / 2;
    user.stats.totalTimeSpent += Math.floor(interview.totalDuration / 60); // Convert to minutes

    await Promise.all([interview.save(), user.save()]);

    res.json({
      message: 'Interview completed',
      finalScore: interview.totalScore,
      totalDuration: interview.totalDuration,
      questionsAnswered: interview.questions.length
    });
  } catch (error) {
    console.error('End interview error:', error);
    res.status(500).json({ message: 'Failed to end interview' });
  }
});

// Submit estimation for estimation-focused interviews
router.post('/submit-estimation', auth, async (req, res) => {
  try {
    const { sessionId, estimationType, userEstimate } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (interview.interviewType !== 'estimation-focused' || interview.currentPhase !== 'estimation') {
      return res.status(400).json({ message: 'Not in estimation phase' });
    }

    // Get the question for context
    const question = await Question.findById(interview.questions[0].questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Evaluate the estimation
    const evaluation = await aiService.evaluateEstimation(estimationType, userEstimate, question);

    // Add estimation to interview
    interview.estimations.push({
      type: estimationType,
      userEstimate,
      aiFeedback: JSON.stringify(evaluation),
      actualRange: evaluation.actualRange,
      timestamp: new Date()
    });

    await interview.save();

    res.json({
      evaluation,
      currentPhase: interview.currentPhase,
      estimationsCompleted: interview.estimations.length,
      nextPhase: interview.estimations.length >= 4 ? 'cross-questions' : 'estimation'
    });
  } catch (error) {
    console.error('Submit estimation error:', error);
    res.status(500).json({ message: 'Failed to submit estimation' });
  }
});

// Move to cross-questions phase
router.post('/start-cross-questions', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (interview.interviewType !== 'estimation-focused' || interview.currentPhase !== 'estimation') {
      return res.status(400).json({ message: 'Not ready for cross-questions phase' });
    }

    // Get the question for context
    const question = await Question.findById(interview.questions[0].questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Generate cross-questions based on estimations
    const crossQuestions = await aiService.generateCrossQuestions(question, interview.estimations);

    // Update interview phase
    interview.currentPhase = 'cross-questions';
    interview.crossQuestions = crossQuestions.map(cq => ({
      question: cq.question,
      category: cq.category,
      purpose: cq.purpose,
      timestamp: new Date()
    }));

    await interview.save();

    res.json({
      currentPhase: 'cross-questions',
      crossQuestions: interview.crossQuestions,
      nextPhase: 'design'
    });
  } catch (error) {
    console.error('Start cross-questions error:', error);
    res.status(500).json({ message: 'Failed to start cross-questions phase' });
  }
});

// Submit cross-question answer
router.post('/submit-cross-answer', auth, async (req, res) => {
  try {
    const { sessionId, questionIndex, answer } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (interview.currentPhase !== 'cross-questions') {
      return res.status(400).json({ message: 'Not in cross-questions phase' });
    }

    if (questionIndex >= interview.crossQuestions.length) {
      return res.status(400).json({ message: 'Invalid question index' });
    }

    // Add AI feedback for the cross-question answer
    const crossQuestion = interview.crossQuestions[questionIndex];
    crossQuestion.userAnswer = answer;
    crossQuestion.aiFeedback = "Good answer! This shows understanding of the concept.";
    crossQuestion.timestamp = new Date();

    await interview.save();

    res.json({
      feedback: crossQuestion.aiFeedback,
      currentQuestionIndex: questionIndex,
      totalCrossQuestions: interview.crossQuestions.length,
      nextPhase: questionIndex >= interview.crossQuestions.length - 1 ? 'design' : 'cross-questions'
    });
  } catch (error) {
    console.error('Submit cross-answer error:', error);
    res.status(500).json({ message: 'Failed to submit cross-answer' });
  }
});

// Move to design phase
router.post('/start-design-phase', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (interview.currentPhase !== 'cross-questions') {
      return res.status(400).json({ message: 'Not ready for design phase' });
    }

    // Update interview phase
    interview.currentPhase = 'design';

    await interview.save();

    res.json({
      currentPhase: 'design',
      message: 'Now you can proceed with your system design. Use the estimations and cross-question insights to build your design.',
      estimations: interview.estimations,
      crossQuestions: interview.crossQuestions
    });
  } catch (error) {
    console.error('Start design phase error:', error);
    res.status(500).json({ message: 'Failed to start design phase' });
  }
});

// Conversational chat routes
router.post('/send-message', auth, async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (interview.interviewType !== 'estimation-focused') {
      return res.status(400).json({ message: 'This endpoint is only for estimation-focused interviews' });
    }

    // Get the question for context
    const question = await Question.findById(interview.questions[0].questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Add user message to chat
    interview.chatMessages.push({
      role: 'user',
      message: message,
      phase: interview.currentPhase
    });

    // Generate AI response
    const chatHistory = interview.chatMessages.slice(-10); // Last 10 messages for context
    const aiResponse = await aiService.generateConversationalResponse(
      question, 
      message, 
      chatHistory, 
      interview.currentPhase
    );

    // Add AI response to chat
    interview.chatMessages.push({
      role: 'ai',
      message: aiResponse,
      phase: interview.currentPhase
    });

    await interview.save();

    res.json({
      aiResponse,
      currentPhase: interview.currentPhase,
      chatMessages: interview.chatMessages
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

// Get chat history
router.get('/chat-history/:sessionId', auth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    res.json({
      chatMessages: interview.chatMessages,
      currentPhase: interview.currentPhase,
      interviewType: interview.interviewType
    });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ message: 'Failed to get chat history' });
  }
});

// Initialize conversational interview
router.post('/init-conversation', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (interview.interviewType !== 'estimation-focused') {
      return res.status(400).json({ message: 'This endpoint is only for estimation-focused interviews' });
    }

    // Get the question for context
    const question = await Question.findById(interview.questions[0].questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Generate initial AI message
    const initialMessage = await aiService.generateInitialEstimationPrompt(question);

    // Add initial AI message to chat
    interview.chatMessages.push({
      role: 'ai',
      message: initialMessage,
      phase: 'estimation'
    });

    await interview.save();

    res.json({
      initialMessage,
      currentPhase: interview.currentPhase,
      chatMessages: interview.chatMessages
    });
  } catch (error) {
    console.error('Init conversation error:', error);
    res.status(500).json({ message: 'Failed to initialize conversation' });
  }
});

// Transition to next phase
router.post('/transition-phase', auth, async (req, res) => {
  try {
    const { sessionId, newPhase } = req.body;
    const userId = req.userId;

    const interview = await Interview.findOne({ sessionId, userId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    // Get the question for context
    const question = await Question.findById(interview.questions[0].questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    let transitionMessage = '';

    if (newPhase === 'cross-questions') {
      transitionMessage = await aiService.generateCrossQuestionTransition(question, interview.estimations);
    } else if (newPhase === 'design') {
      transitionMessage = await aiService.generateDesignPhaseTransition(question, interview.estimations, interview.crossQuestions);
    }

    // Update phase
    interview.currentPhase = newPhase;

    // Add transition message to chat
    interview.chatMessages.push({
      role: 'ai',
      message: transitionMessage,
      phase: newPhase
    });

    await interview.save();

    res.json({
      transitionMessage,
      currentPhase: interview.currentPhase,
      chatMessages: interview.chatMessages
    });
  } catch (error) {
    console.error('Transition phase error:', error);
    res.status(500).json({ message: 'Failed to transition phase' });
  }
});

module.exports = router;
