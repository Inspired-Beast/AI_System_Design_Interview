import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Play, BarChart3, Clock, Trophy, Target, Users, BookOpen, Zap } from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalInterviews: 0,
    averageScore: 0,
    totalTimeSpent: 0,
    recentInterviews: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/interview/history?limit=5');
      setStats(prev => ({
        ...prev,
        recentInterviews: response.data.interviews
      }));
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return '#28a745';
      case 'medium': return '#ffc107';
      case 'hard': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getExperienceLevel = (level) => {
    const levels = {
      'entry': 'Entry Level',
      'mid': 'Mid Level',
      'senior': 'Senior Level',
      'staff': 'Staff Level',
      'principal': 'Principal Level'
    };
    return levels[level] || 'Entry Level';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ color: '#333', marginBottom: '8px' }}>
          Welcome back, {user.username}!
        </h1>
        <p style={{ color: '#666', fontSize: '1.1rem' }}>
          Ready to practice system design? Let's start with an interview.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-3" style={{ marginBottom: '32px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <BarChart3 size={32} style={{ color: '#007bff', marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>{user.stats?.totalInterviews || 0}</h3>
          <p style={{ color: '#666', margin: 0 }}>Interviews Completed</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center' }}>
          <Trophy size={32} style={{ color: '#ffc107', marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>{Math.round(user.stats?.averageScore || 0)}%</h3>
          <p style={{ color: '#666', margin: 0 }}>Average Score</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center' }}>
          <Clock size={32} style={{ color: '#28a745', marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>{user.stats?.totalTimeSpent || 0}m</h3>
          <p style={{ color: '#666', margin: 0 }}>Time Practiced</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-2" style={{ marginBottom: '32px' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <Play size={24} style={{ color: '#007bff', marginRight: '12px' }} />
            <h3 style={{ margin: 0 }}>Start New Interview</h3>
          </div>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            Practice with AI-generated system design questions tailored to your level.
          </p>
          <Link to="/interview" className="btn btn-primary">
            Start Interview
          </Link>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <BookOpen size={24} style={{ color: '#28a745', marginRight: '12px' }} />
            <h3 style={{ margin: 0 }}>View History</h3>
          </div>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            Review your past interviews and track your progress over time.
          </p>
          <Link to="/history" className="btn btn-secondary">
            View History
          </Link>
        </div>
      </div>

      {/* Profile Info */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px' }}>Your Profile</h3>
        <div className="grid grid-2">
          <div>
            <p style={{ marginBottom: '8px' }}>
              <strong>Experience Level:</strong> {getExperienceLevel(user.profile?.experience)}
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong>Preferred Difficulty:</strong>{' '}
              <span style={{ 
                color: getDifficultyColor(user.profile?.preferredDifficulty),
                fontWeight: 'bold'
              }}>
                {user.profile?.preferredDifficulty?.toUpperCase()}
              </span>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Link to="/profile" className="btn btn-secondary">
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Interviews */}
      {stats.recentInterviews.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Recent Interviews</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Difficulty</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Score</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Duration</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentInterviews.map((interview) => (
                  <tr key={interview._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '12px' }}>
                      {new Date(interview.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        color: getDifficultyColor(interview.difficulty),
                        fontWeight: 'bold'
                      }}>
                        {interview.difficulty.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      {Math.round(interview.totalScore || 0)}%
                    </td>
                    <td style={{ padding: '12px' }}>
                      {interview.totalDuration ? `${Math.floor(interview.totalDuration / 60)}m` : 'N/A'}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        color: interview.status === 'completed' ? '#28a745' : '#ffc107',
                        fontWeight: 'bold'
                      }}>
                        {interview.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>💡 Tips for Success</h3>
        <div className="grid grid-2">
          <div>
            <h4 style={{ color: '#007bff', marginBottom: '8px' }}>Start with Requirements</h4>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Always clarify functional and non-functional requirements before designing.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#28a745', marginBottom: '8px' }}>Think Scalability</h4>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Consider how your system will handle growth in users, data, and traffic.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#ffc107', marginBottom: '8px' }}>Discuss Trade-offs</h4>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Explain the trade-offs between different design choices and technologies.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#dc3545', marginBottom: '8px' }}>Consider Failures</h4>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Think about failure scenarios and how to handle them gracefully.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
