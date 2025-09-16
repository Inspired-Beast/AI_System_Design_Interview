const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Simple in-memory storage for testing
let users = [];
let interviews = [];
let questions = [];

// Mock data
const mockQuestions = [
  {
    id: '1',
    title: 'Design a URL Shortener',
    description: 'Design a service like bit.ly that can shorten long URLs and redirect users to the original URL when they visit the short URL.',
    difficulty: 'medium',
    category: 'scalability',
    expectedTopics: ['Database Design', 'Caching', 'Load Balancing', 'Hash Functions'],
    timeLimit: 1800
  },
  {
    id: '2',
    title: 'Design a Chat System',
    description: 'Design a real-time chat system that can handle millions of users and support features like group chats, message history, and online status.',
    difficulty: 'hard',
    category: 'messaging',
    expectedTopics: ['WebSockets', 'Message Queues', 'Database Design', 'Real-time Communication'],
    timeLimit: 1800
  }
];

// Routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working!', timestamp: new Date() });
});

// Auth routes (simplified)
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  const user = {
    id: Date.now().toString(),
    username,
    email,
    profile: { experience: 'entry', preferredDifficulty: 'medium' },
    stats: { totalInterviews: 0, averageScore: 0, totalTimeSpent: 0 }
  };
  
  users.push(user);
  
  res.json({
    message: 'User created successfully',
    token: 'mock-token-' + user.id,
    user
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  
  res.json({
    message: 'Login successful',
    token: 'mock-token-' + user.id,
    user
  });
});

app.get('/api/auth/me', (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  const userId = token.replace('mock-token-', '');
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(401).json({ message: 'Invalid token' });
  }
  
  res.json(user);
});

// Interview routes (simplified)
app.post('/api/interview/start', (req, res) => {
  const { difficulty, category } = req.body;
  const sessionId = 'session-' + Date.now();
  
  const question = mockQuestions[0]; // Use first question for simplicity
  
  const interview = {
    sessionId,
    difficulty: difficulty || 'medium',
    category: category || 'scalability',
    questions: [question],
    currentQuestionIndex: 0,
    totalQuestions: 1,
    status: 'active',
    startTime: new Date()
  };
  
  interviews.push(interview);
  
  res.json({
    sessionId,
    question,
    currentQuestionIndex: 0,
    totalQuestions: 1
  });
});

app.post('/api/interview/answer', (req, res) => {
  const { sessionId, answer, timeSpent } = req.body;
  
  const interview = interviews.find(i => i.sessionId === sessionId);
  if (!interview) {
    return res.status(404).json({ message: 'Interview not found' });
  }
  
  // Enhanced evaluation with Google Gemini AI
  let evaluation;
  
  try {
    if (process.env.GOOGLE_GEMINI_API_KEY) {
      // Use Google Gemini AI for evaluation
      const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const prompt = `Evaluate this system design answer: "${answer}". Provide a JSON response with overallScore (0-100), scores for architecture/scalability/dataModeling/tradeoffs/communication, and feedback with strengths/weaknesses/suggestions.`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const aiResponse = response.text();
      
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } else {
      throw new Error('No Google Gemini API key');
    }
  } catch (error) {
    console.log('Using fallback evaluation:', error.message);
    // Fallback evaluation
    evaluation = {
      overallScore: Math.floor(Math.random() * 40) + 60, // 60-100
      scores: {
        architecture: Math.floor(Math.random() * 40) + 60,
        scalability: Math.floor(Math.random() * 40) + 60,
        dataModeling: Math.floor(Math.random() * 40) + 60,
        tradeoffs: Math.floor(Math.random() * 40) + 60,
        communication: Math.floor(Math.random() * 40) + 60
      },
      feedback: {
        strengths: ['Good understanding of basic concepts', 'Clear explanation'],
        weaknesses: ['Could improve on scalability considerations', 'Missing some edge cases'],
        suggestions: ['Consider using a CDN for better performance', 'Think about data partitioning strategies'],
        detailedAnalysis: 'Your answer shows a solid understanding of the basic requirements. You correctly identified the need for a database and hash function. However, consider how the system would scale to handle millions of requests per second.'
      }
    };
  }
  
  res.json({
    evaluation,
    currentQuestionIndex: interview.currentQuestionIndex,
    totalScore: evaluation.overallScore
  });
});

app.get('/api/interview/history', (req, res) => {
  res.json({
    interviews: interviews.slice(0, 10),
    totalPages: 1,
    currentPage: 1
  });
});

// Questions routes
app.get('/api/questions', (req, res) => {
  res.json(mockQuestions);
});

// Socket.io for real-time interview sessions
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-interview', (interviewId) => {
    socket.join(interviewId);
    console.log(`User ${socket.id} joined interview ${interviewId}`);
  });

  socket.on('leave-interview', (interviewId) => {
    socket.leave(interviewId);
    console.log(`User ${socket.id} left interview ${interviewId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Simple server running on port ${PORT}`);
  console.log(`Test endpoint: http://localhost:${PORT}/api/test`);
  console.log('This is a simplified version for testing without MongoDB');
});
