import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, MessageCircle, Clock } from 'lucide-react';
import axios from 'axios';

const ChatInterface = ({ sessionId, question, onPhaseTransition }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('estimation');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    initializeConversation();
  }, [sessionId]);

  const initializeConversation = async () => {
    try {
      const response = await axios.post('/api/interview/init-conversation', {
        sessionId
      });
      
      setMessages(response.data.chatMessages);
      setCurrentPhase(response.data.currentPhase);
    } catch (error) {
      console.error('Error initializing conversation:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);

    // Add user message to UI immediately
    const newUserMessage = {
      role: 'user',
      message: userMessage,
      phase: currentPhase,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newUserMessage]);

    try {
      const response = await axios.post('/api/interview/send-message', {
        sessionId,
        message: userMessage
      });

      // Add AI response
      const aiMessage = {
        role: 'ai',
        message: response.data.aiResponse,
        phase: response.data.currentPhase,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
      setCurrentPhase(response.data.currentPhase);

    } catch (error) {
      console.error('Error sending message:', error);
      // Remove the user message if there was an error
      setMessages(prev => prev.slice(0, -1));
      alert('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getPhaseColor = (phase) => {
    switch (phase) {
      case 'estimation': return '#1976d2';
      case 'cross-questions': return '#7b1fa2';
      case 'design': return '#2e7d32';
      default: return '#666';
    }
  };

  const getPhaseLabel = (phase) => {
    switch (phase) {
      case 'estimation': return 'Estimation Phase';
      case 'cross-questions': return 'Cross-Questions Phase';
      case 'design': return 'Design Phase';
      default: return 'Interview';
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Chat Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e0e0e0',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <MessageCircle size={24} style={{ color: '#1976d2' }} />
          <div>
            <h3 style={{ margin: 0, fontSize: '18px' }}>AI Interviewer</h3>
            <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
              {question?.title}
            </p>
          </div>
        </div>
        <div style={{
          background: getPhaseColor(currentPhase),
          color: 'white',
          padding: '6px 12px',
          borderRadius: '16px',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          {getPhaseLabel(currentPhase)}
        </div>
      </div>

      {/* Messages Container */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        background: '#f8f9fa'
      }}>
        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              marginBottom: '16px',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              maxWidth: '80%'
            }}>
              {message.role === 'ai' && (
                <div style={{
                  background: '#1976d2',
                  color: 'white',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Bot size={16} />
                </div>
              )}
              
              <div style={{
                background: message.role === 'user' ? '#1976d2' : 'white',
                color: message.role === 'user' ? 'white' : '#333',
                padding: '12px 16px',
                borderRadius: '18px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                lineHeight: '1.4'
              }}>
                <div style={{ whiteSpace: 'pre-wrap' }}>
                  {message.message}
                </div>
                <div style={{
                  fontSize: '11px',
                  opacity: 0.7,
                  marginTop: '4px'
                }}>
                  {new Date(message.timestamp).toLocaleTimeString()}
                </div>
              </div>

              {message.role === 'user' && (
                <div style={{
                  background: '#666',
                  color: 'white',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <User size={16} />
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <div style={{
              background: '#1976d2',
              color: 'white',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Bot size={16} />
            </div>
            <div style={{
              background: 'white',
              padding: '12px 16px',
              borderRadius: '18px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div style={{
                width: '20px',
                height: '20px',
                border: '2px solid #e0e0e0',
                borderTop: '2px solid #1976d2',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
              <span style={{ color: '#666' }}>AI is thinking...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{
        background: 'white',
        borderTop: '1px solid #e0e0e0',
        padding: '16px 20px'
      }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
            style={{
              flex: 1,
              minHeight: '40px',
              maxHeight: '120px',
              padding: '10px 12px',
              border: '1px solid #ddd',
              borderRadius: '20px',
              resize: 'none',
              fontFamily: 'inherit',
              fontSize: '14px',
              outline: 'none'
            }}
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
            style={{
              background: inputMessage.trim() && !isLoading ? '#1976d2' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: inputMessage.trim() && !isLoading ? 'pointer' : 'not-allowed',
              transition: 'background-color 0.2s'
            }}
          >
            <Send size={16} />
          </button>
        </div>
        
        <div style={{
          marginTop: '8px',
          fontSize: '12px',
          color: '#666',
          textAlign: 'center'
        }}>
          💡 Tip: Be conversational! Ask questions, share your reasoning, and engage naturally with the AI interviewer.
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ChatInterface;
