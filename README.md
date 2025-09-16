# System Design Interview Practice Platform

An AI-powered platform for practicing system design interviews with conversational AI interviewer support.

## 🚀 Features

- **Two Interview Modes:**
  - **Standard Interview**: Traditional form-based questions with immediate AI feedback
  - **Conversational Interview**: Natural chat-based discussion with AI interviewer
- **AI-Powered Feedback**: Google Gemini integration for intelligent question generation and evaluation
- **Real-time Chat**: Socket.io for seamless conversational interviews
- **User Authentication**: JWT-based secure login and registration
- **Interview History**: Track and review past interview sessions
- **Multiple Difficulty Levels**: Easy, Medium, and Hard questions
- **Category-based Questions**: Focus on specific system design areas

## 🏗️ Architecture

- **Frontend**: React.js with modern hooks and context API
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **AI Service**: Google Gemini for question generation and evaluation
- **Real-time Communication**: Socket.io for chat functionality
- **Authentication**: JWT tokens for secure user sessions

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Google Gemini API key
- Git

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd AI_System_Design
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Setup

Create a `.env` file in the `server` directory:
```bash
cd ../server
cp env.example .env
```

Edit the `.env` file with your configuration:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
GOOGLE_GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=5000
```

### 4. Get Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key and add it to your `.env` file

### 5. Database Setup

Make sure MongoDB is running:
- **Local MongoDB**: Start your local MongoDB service
- **MongoDB Atlas**: Ensure your connection string is correct in the `.env` file

## 🚀 Running the Application

### Development Mode (Recommended)
```bash
# From the root directory
npm run dev
```

This will start both the server (port 5000) and client (port 3000) concurrently.

### Manual Start
```bash
# Terminal 1 - Start Server
cd server
npm run dev

# Terminal 2 - Start Client
cd client
npm start
```

### Production Mode
```bash
# Build client
cd client
npm run build

# Start server
cd ../server
npm start
```

## 📁 Project Structure

```
AI_System_Design/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   └── App.js
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── services/          # AI service
│   ├── middleware/        # Custom middleware
│   └── index.js
├── .gitignore
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Interviews
- `POST /api/interview/start` - Start new interview
- `POST /api/interview/submit-answer` - Submit answer (standard)
- `POST /api/interview/send-message` - Send chat message (conversational)
- `GET /api/interview/chat-history/:sessionId` - Get chat history
- `POST /api/interview/init-conversation` - Initialize chat
- `POST /api/interview/transition-phase` - Transition between phases

### Questions
- `GET /api/questions` - Get all questions
- `POST /api/questions` - Create new question

## 🎯 Usage

### Standard Interview
1. Select difficulty and category
2. Answer system design questions
3. Receive immediate AI feedback
4. Review detailed scoring and suggestions

### Conversational Interview
1. Choose "Estimation-Focused Interview"
2. Chat with AI about scale requirements
3. Discuss cross-questions and edge cases
4. Design the system through conversation

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- CORS protection
- Input validation and sanitization
- Secure environment variable handling

## 🚀 Deployment

### Heroku
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Connect to GitHub repository
4. Enable automatic deploys

### Vercel (Frontend) + Railway (Backend)
1. Deploy frontend to Vercel
2. Deploy backend to Railway
3. Update API URLs in frontend
4. Set environment variables

### Docker
```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Module not found errors**: Run `npm install` in both client and server directories
2. **MongoDB connection issues**: Check your connection string and ensure MongoDB is running
3. **API key errors**: Verify your Google Gemini API key is correct
4. **Port conflicts**: Make sure ports 3000 and 5000 are available

### Getting Help

- Check the [Issues](https://github.com/yourusername/AI_System_Design/issues) page
- Create a new issue with detailed error information
- Include your environment details (OS, Node.js version, etc.)

## 🙏 Acknowledgments

- Google Gemini for AI capabilities
- React and Node.js communities
- MongoDB for database support
- All contributors and testers

---

**Happy Interviewing! 🎉**