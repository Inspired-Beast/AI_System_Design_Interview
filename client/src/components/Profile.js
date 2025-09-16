import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Mail, 
  Briefcase, 
  Target, 
  Save, 
  BarChart3,
  Clock,
  Trophy,
  Edit3
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    experience: user?.profile?.experience || 'entry',
    preferredDifficulty: user?.profile?.preferredDifficulty || 'medium'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setIsLoading(true);
    setMessage('');

    const result = await updateProfile(formData);
    
    if (result.success) {
      setMessage('Profile updated successfully!');
      setIsEditing(false);
    } else {
      setMessage(result.message);
    }
    
    setIsLoading(false);
  };

  const handleCancel = () => {
    setFormData({
      experience: user?.profile?.experience || 'entry',
      preferredDifficulty: user?.profile?.preferredDifficulty || 'medium'
    });
    setIsEditing(false);
    setMessage('');
  };

  const getExperienceLevel = (level) => {
    const levels = {
      'entry': 'Entry Level (0-2 years)',
      'mid': 'Mid Level (3-5 years)',
      'senior': 'Senior Level (6-10 years)',
      'staff': 'Staff Level (10+ years)',
      'principal': 'Principal Level (15+ years)'
    };
    return levels[level] || 'Entry Level';
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return '#28a745';
      case 'medium': return '#ffc107';
      case 'hard': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#28a745';
    if (score >= 60) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ color: '#333', marginBottom: '8px' }}>Profile Settings</h1>
        <p style={{ color: '#666' }}>
          Manage your account settings and preferences
        </p>
      </div>

      <div className="grid grid-2">
        {/* Profile Information */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ margin: 0 }}>Profile Information</h3>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Edit3 size={16} />
                Edit
              </button>
            )}
          </div>

          {message && (
            <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
              {message}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              <User size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Username
            </label>
            <input
              type="text"
              value={user?.username || ''}
              className="form-input"
              disabled
              style={{ background: '#f8f9fa', color: '#6c757d' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Mail size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Email Address
            </label>
            <input
              type="email"
              value={user?.email || ''}
              className="form-input"
              disabled
              style={{ background: '#f8f9fa', color: '#6c757d' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Briefcase size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Experience Level
            </label>
            {isEditing ? (
              <select
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                className="form-select"
              >
                <option value="entry">Entry Level (0-2 years)</option>
                <option value="mid">Mid Level (3-5 years)</option>
                <option value="senior">Senior Level (6-10 years)</option>
                <option value="staff">Staff Level (10+ years)</option>
                <option value="principal">Principal Level (15+ years)</option>
              </select>
            ) : (
              <input
                type="text"
                value={getExperienceLevel(user?.profile?.experience)}
                className="form-input"
                disabled
                style={{ background: '#f8f9fa', color: '#6c757d' }}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              <Target size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Preferred Difficulty
            </label>
            {isEditing ? (
              <select
                name="preferredDifficulty"
                value={formData.preferredDifficulty}
                onChange={handleChange}
                className="form-select"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    color: getDifficultyColor(user?.profile?.preferredDifficulty),
                    fontWeight: 'bold',
                    fontSize: '16px'
                  }}
                >
                  {user?.profile?.preferredDifficulty?.toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {isEditing && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button
                onClick={handleSave}
                className="btn btn-primary"
                disabled={isLoading}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Save size={16} />
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={handleCancel}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="card">
          <h3 style={{ marginBottom: '24px' }}>Your Statistics</h3>
          
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={20} style={{ color: '#007bff' }} />
                <span style={{ fontWeight: '500' }}>Total Interviews</span>
              </div>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>
                {user?.stats?.totalInterviews || 0}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Trophy size={20} style={{ color: '#ffc107' }} />
                <span style={{ fontWeight: '500' }}>Average Score</span>
              </div>
              <span 
                style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  color: getScoreColor(user?.stats?.averageScore || 0)
                }}
              >
                {Math.round(user?.stats?.averageScore || 0)}%
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={20} style={{ color: '#28a745' }} />
                <span style={{ fontWeight: '500' }}>Total Time</span>
              </div>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>
                {user?.stats?.totalTimeSpent || 0}m
              </span>
            </div>
          </div>

          <div style={{ 
            background: '#f8f9fa', 
            padding: '16px', 
            borderRadius: '8px',
            border: '1px solid #e9ecef'
          }}>
            <h4 style={{ marginBottom: '12px', color: '#333' }}>Progress Insights</h4>
            <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#666' }}>
              {user?.stats?.totalInterviews === 0 ? (
                <p>Start your first interview to see your progress here!</p>
              ) : user?.stats?.averageScore >= 80 ? (
                <p>Excellent work! You're performing at a high level. Keep up the great practice!</p>
              ) : user?.stats?.averageScore >= 60 ? (
                <p>Good progress! Focus on the areas where you can improve to reach the next level.</p>
              ) : (
                <p>Keep practicing! Review the feedback from your interviews to identify areas for improvement.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3 style={{ marginBottom: '16px' }}>Account Information</h3>
        <div className="grid grid-2">
          <div>
            <p style={{ marginBottom: '8px', color: '#666' }}>
              <strong>Member since:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </p>
            <p style={{ marginBottom: '8px', color: '#666' }}>
              <strong>Account type:</strong> Free
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ marginBottom: '8px', color: '#666' }}>
              <strong>Last updated:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
