import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterview } from '../contexts/InterviewContext';
import { useAuth } from '../contexts/AuthContext';
import ChatInterface from './ChatInterface';
import axios from 'axios';
import { 
  Play, 
  Clock, 
  Send, 
  RotateCcw, 
  CheckCircle, 
  AlertCircle,
  MessageCircle,
  BarChart3
} from 'lucide-react';

const Interview = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    currentInterview, 
    currentQuestion, 
    startInterview, 
    submitAnswer, 
    nextQuestion, 
    endInterview,
    isLoading,
    error 
  } = useInterview();

  // Interview settings
  const [interviewSettings, setInterviewSettings] = useState({
    difficulty: 'medium',
    category: '',
    interviewType: 'standard'
  });

  // Answer state
  const [answer, setAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  // Estimation-focused interview states
  const [currentPhase, setCurrentPhase] = useState('estimation');
  const [estimationQuestions, setEstimationQuestions] = useState([]);
  const [estimations, setEstimations] = useState([]);
  const [crossQuestions, setCrossQuestions] = useState([]);
  const [currentEstimationIndex, setCurrentEstimationIndex] = useState(0);
  const [currentCrossQuestionIndex, setCurrentCrossQuestionIndex] = useState(0);
  const [crossQuestionAnswer, setCrossQuestionAnswer] = useState('');

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Reset states when starting new interview
  const handleStartInterview = async () => {
    const result = await startInterview(interviewSettings.difficulty, interviewSettings.category, interviewSettings.interviewType);
    if (result.success) {
      setAnswer('');
      setShowFeedback(false);
      setCurrentPhase('estimation');
      setEstimationQuestions([]);
      setEstimations([]);
      setCrossQuestions([]);
      setCurrentEstimationIndex(0);
      setCurrentCrossQuestionIndex(0);
      setCrossQuestionAnswer('');
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    
    const result = await submitAnswer(answer);
    if (result.success) {
      setShowFeedback(true);
    }
  };

  const handleNextQuestion = async () => {
    const result = await nextQuestion();
    if (result.success) {
      setAnswer('');
      setShowFeedback(false);
    }
  };

  const handleEndInterview = async () => {
    const result = await endInterview();
    if (result.success) {
      navigate('/dashboard');
    }
  };

  const handleSubmitEstimation = async () => {
    if (!answer.trim()) return;

    try {
      const response = await axios.post('/api/interview/submit-estimation', {
        sessionId: currentInterview.sessionId,
        estimationType: estimationQuestions[currentEstimationIndex].type,
        userEstimate: answer
      });

      const newEstimation = {
        type: estimationQuestions[currentEstimationIndex].type,
        userEstimate: answer,
        aiFeedback: response.data.feedback,
        actualRange: response.data.actualRange,
        timestamp: new Date()
      };

      setEstimations(prev => [...prev, newEstimation]);

      if (currentEstimationIndex < estimationQuestions.length - 1) {
        setCurrentEstimationIndex(prev => prev + 1);
        setAnswer('');
      } else {
        // Move to cross-questions phase
        const crossResponse = await axios.post('/api/interview/start-cross-questions', {
          sessionId: currentInterview.sessionId
        });
        setCrossQuestions(crossResponse.data.crossQuestions);
        setCurrentPhase('cross-questions');
        setAnswer('');
      }
    } catch (error) {
      console.error('Error submitting estimation:', error);
    }
  };

  const handleSubmitCrossAnswer = async () => {
    if (!crossQuestionAnswer.trim()) return;

    try {
      const response = await axios.post('/api/interview/submit-cross-answer', {
        sessionId: currentInterview.sessionId,
        questionIndex: currentCrossQuestionIndex,
        userAnswer: crossQuestionAnswer
      });

      const newCrossQuestion = {
        question: crossQuestions[currentCrossQuestionIndex].question,
        userAnswer: crossQuestionAnswer,
        aiFeedback: response.data.feedback,
        timestamp: new Date()
      };

      setCrossQuestions(prev => prev.map((q, index) => 
        index === currentCrossQuestionIndex ? { ...q, ...newCrossQuestion } : q
      ));

      if (currentCrossQuestionIndex < crossQuestions.length - 1) {
        setCurrentCrossQuestionIndex(prev => prev + 1);
        setCrossQuestionAnswer('');
      } else {
        // Move to design phase
        const designResponse = await axios.post('/api/interview/start-design-phase', {
          sessionId: currentInterview.sessionId
        });
        setCurrentPhase('design');
        setCrossQuestionAnswer('');
      }
    } catch (error) {
      console.error('Error submitting cross-answer:', error);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="container">
      <div className="header">
        <h1>System Design Interview Practice</h1>
        <p>Practice with AI-powered system design questions</p>
      </div>

      {!currentInterview ? (
        <div className="card">
          <h2 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Play size={24} style={{ color: '#1976d2' }} />
            Start New Interview
          </h2>

          <div className="form-group">
            <label className="form-label">Difficulty Level</label>
            <select
              value={interviewSettings.difficulty}
              onChange={(e) => setInterviewSettings(prev => ({ ...prev, difficulty: e.target.value }))}
              className="form-select"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Category (Optional)</label>
            <select
              value={interviewSettings.category}
              onChange={(e) => setInterviewSettings(prev => ({ ...prev, category: e.target.value }))}
              className="form-select"
            >
              <option value="">Any Category</option>
              <option value="social-media">Social Media</option>
              <option value="e-commerce">E-commerce</option>
              <option value="messaging">Messaging</option>
              <option value="video-streaming">Video Streaming</option>
              <option value="ride-sharing">Ride Sharing</option>
              <option value="search-engine">Search Engine</option>
              <option value="file-storage">File Storage</option>
              <option value="real-time">Real-time Systems</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Interview Type</label>
            <select
              value={interviewSettings.interviewType}
              onChange={(e) => setInterviewSettings(prev => ({ ...prev, interviewType: e.target.value }))}
              className="form-select"
            >
              <option value="standard">Standard Interview</option>
              <option value="estimation-focused">Estimation-Focused Interview</option>
            </select>
            <small style={{ color: '#666', fontSize: '14px' }}>
              {interviewSettings.interviewType === 'estimation-focused' 
                ? 'Chat with AI interviewer about estimates, cross-questions, and design'
                : 'Direct system design questions with immediate feedback'
              }
            </small>
          </div>

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <button
            onClick={handleStartInterview}
            className="btn btn-primary btn-large"
            disabled={isLoading}
            style={{ width: '100%' }}
          >
            {isLoading ? (
              <>
                <div className="spinner" style={{ marginRight: '8px' }}></div>
                Starting Interview...
              </>
            ) : (
              <>
                <Play size={20} style={{ marginRight: '8px' }} />
                Start Interview
              </>
            )}
          </button>
        </div>
      ) : (
        <div>
          {/* Interview Header */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {currentInterview.interviewType === 'estimation-focused' ? (
                    <MessageCircle size={24} style={{ color: '#1976d2' }} />
                  ) : (
                    <BarChart3 size={24} style={{ color: '#1976d2' }} />
                  )}
                  {currentInterview.interviewType === 'estimation-focused' ? 'Conversational Interview' : 'System Design Interview'}
                </h2>
                <p style={{ margin: '4px 0 0 0', color: '#666' }}>
                  {currentInterview.interviewType === 'estimation-focused' 
                    ? 'Chat with AI interviewer about estimates and design'
                    : `Question ${currentInterview.currentQuestionIndex + 1} of ${currentInterview.questions.length}`
                  }
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#666' }}>
                  <Clock size={16} />
                  <span>Session: {currentInterview.sessionId.slice(0, 8)}...</span>
                </div>
                <button
                  onClick={handleEndInterview}
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <RotateCcw size={16} />
                  End Interview
                </button>
              </div>
            </div>

            {currentInterview.interviewType === 'standard' && (
              <div style={{ 
                background: '#f8f9fa', 
                padding: '12px 16px', 
                borderRadius: '8px',
                border: '1px solid #e9ecef'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <strong>Difficulty:</strong>
                  <span style={{ 
                    background: currentInterview.difficulty === 'easy' ? '#d4edda' : 
                               currentInterview.difficulty === 'medium' ? '#fff3cd' : '#f8d7da',
                    color: currentInterview.difficulty === 'easy' ? '#155724' : 
                           currentInterview.difficulty === 'medium' ? '#856404' : '#721c24',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {currentInterview.difficulty.toUpperCase()}
                  </span>
                </div>
                {currentInterview.category && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong>Category:</strong>
                    <span style={{ color: '#666' }}>{currentInterview.category}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Conversational Chat Interface for Estimation-Focused Interviews */}
          {currentInterview?.interviewType === 'estimation-focused' && (
            <div style={{ height: '600px', marginBottom: '20px' }}>
              <ChatInterface 
                sessionId={currentInterview.sessionId}
                question={currentQuestion}
                onPhaseTransition={(newPhase) => setCurrentPhase(newPhase)}
              />
            </div>
          )}

          {/* Standard Interview UI */}
          {currentInterview?.interviewType === 'standard' && currentQuestion && !showFeedback && (
            <div className="card" style={{ marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '16px', color: '#333' }}>
                {currentQuestion.title}
              </h3>
              
              <div style={{ 
                background: '#f8f9fa', 
                padding: '16px', 
                borderRadius: '8px',
                marginBottom: '20px',
                border: '1px solid #e9ecef'
              }}>
                <p style={{ margin: 0, lineHeight: '1.6' }}>
                  {currentQuestion.description}
                </p>
              </div>

              {currentQuestion.hints && currentQuestion.hints.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ marginBottom: '12px', color: '#666', fontSize: '14px' }}>💡 Hints:</h4>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {currentQuestion.hints.map((hint, index) => (
                      <li key={index} style={{ marginBottom: '8px', color: '#666' }}>
                        {hint}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Your Answer</label>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="form-textarea"
                  placeholder="Describe your system design approach, including architecture, components, data flow, scalability considerations, and trade-offs..."
                  rows={8}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleSubmitAnswer}
                  className="btn btn-primary"
                  disabled={!answer.trim() || isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="spinner" style={{ marginRight: '8px' }}></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={16} style={{ marginRight: '8px' }} />
                      Submit Answer
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Feedback Display */}
          {showFeedback && currentQuestion && (
            <div className="card" style={{ marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CheckCircle size={24} style={{ color: '#28a745' }} />
                AI Feedback
              </h3>

              {currentQuestion.feedback && (
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ marginBottom: '12px', color: '#333' }}>Overall Score: {currentQuestion.feedback.overallScore}/100</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                    <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px' }}>
                      <strong>Architecture</strong>
                      <div style={{ color: '#666', fontSize: '14px' }}>{currentQuestion.feedback.scores?.architecture || 'N/A'}/100</div>
                    </div>
                    <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px' }}>
                      <strong>Scalability</strong>
                      <div style={{ color: '#666', fontSize: '14px' }}>{currentQuestion.feedback.scores?.scalability || 'N/A'}/100</div>
                    </div>
                    <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px' }}>
                      <strong>Data Modeling</strong>
                      <div style={{ color: '#666', fontSize: '14px' }}>{currentQuestion.feedback.scores?.dataModeling || 'N/A'}/100</div>
                    </div>
                    <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px' }}>
                      <strong>Trade-offs</strong>
                      <div style={{ color: '#666', fontSize: '14px' }}>{currentQuestion.feedback.scores?.tradeoffs || 'N/A'}/100</div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ marginBottom: '12px', color: '#333' }}>Strengths</h4>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                      {currentQuestion.feedback.strengths?.map((strength, index) => (
                        <li key={index} style={{ marginBottom: '8px', color: '#666' }}>
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ marginBottom: '12px', color: '#333' }}>Areas for Improvement</h4>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                      {currentQuestion.feedback.weaknesses?.map((weakness, index) => (
                        <li key={index} style={{ marginBottom: '8px', color: '#666' }}>
                          {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ marginBottom: '12px', color: '#333' }}>Suggestions</h4>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                      {currentQuestion.feedback.suggestions?.map((suggestion, index) => (
                        <li key={index} style={{ marginBottom: '8px', color: '#666' }}>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                {currentInterview.currentQuestionIndex < currentInterview.questions.length - 1 ? (
                  <button
                    onClick={handleNextQuestion}
                    className="btn btn-primary"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    onClick={handleEndInterview}
                    className="btn btn-success"
                  >
                    Complete Interview
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="alert alert-error" style={{ marginBottom: '20px' }}>
              <AlertCircle size={20} style={{ marginRight: '8px' }} />
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Interview;
