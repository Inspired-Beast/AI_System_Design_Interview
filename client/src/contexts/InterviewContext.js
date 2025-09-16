import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';

const InterviewContext = createContext();

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};

export const InterviewProvider = ({ children }) => {
  const [currentInterview, setCurrentInterview] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const startInterview = async (difficulty, category, interviewType = 'standard') => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.post('/api/interview/start', {
        difficulty,
        category,
        interviewType
      });
      
      const { sessionId, question } = response.data;
      
      setCurrentInterview({
        sessionId,
        difficulty,
        category,
        currentQuestionIndex: 0,
        totalQuestions: 1
      });
      
      setCurrentQuestion(question);
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to start interview';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = async (answer, timeSpent) => {
    if (!currentInterview) {
      return { success: false, message: 'No active interview' };
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/interview/answer', {
        sessionId: currentInterview.sessionId,
        answer,
        timeSpent
      });

      const { evaluation } = response.data;
      
      return { success: true, evaluation };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit answer';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const getNextQuestion = async (difficulty, category) => {
    if (!currentInterview) {
      return { success: false, message: 'No active interview' };
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/interview/next-question', {
        sessionId: currentInterview.sessionId,
        difficulty: difficulty || currentInterview.difficulty,
        category: category || currentInterview.category
      });

      const { question, currentQuestionIndex, totalQuestions } = response.data;
      
      setCurrentQuestion(question);
      setCurrentInterview(prev => ({
        ...prev,
        currentQuestionIndex,
        totalQuestions
      }));

      return { success: true, question };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to get next question';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const endInterview = async () => {
    if (!currentInterview) {
      return { success: false, message: 'No active interview' };
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/interview/end', {
        sessionId: currentInterview.sessionId
      });

      setCurrentInterview(null);
      setCurrentQuestion(null);

      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to end interview';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const clearInterview = () => {
    setCurrentInterview(null);
    setCurrentQuestion(null);
    setError(null);
  };

  const value = {
    currentInterview,
    currentQuestion,
    isLoading,
    error,
    startInterview,
    submitAnswer,
    getNextQuestion,
    endInterview,
    clearInterview
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
};
