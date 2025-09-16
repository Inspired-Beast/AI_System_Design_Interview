import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Calendar, 
  Clock, 
  Trophy, 
  Eye, 
  BarChart3,
  Filter,
  Search
} from 'lucide-react';
import axios from 'axios';

const History = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    difficulty: '',
    status: '',
    search: ''
  });

  useEffect(() => {
    fetchInterviews();
  }, [currentPage, filters]);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        ...filters
      });
      
      const response = await axios.get(`/api/interview/history?${params}`);
      setInterviews(response.data.interviews);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching interviews:', error);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#28a745';
      case 'active': return '#007bff';
      case 'paused': return '#ffc107';
      default: return '#6c757d';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({ difficulty: '', status: '', search: '' });
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading interview history...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ color: '#333', marginBottom: '8px' }}>Interview History</h1>
        <p style={{ color: '#666' }}>
          Track your progress and review past interviews
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-3" style={{ marginBottom: '32px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <BarChart3 size={32} style={{ color: '#007bff', marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>{user.stats?.totalInterviews || 0}</h3>
          <p style={{ color: '#666', margin: 0 }}>Total Interviews</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center' }}>
          <Trophy size={32} style={{ color: '#ffc107', marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>{Math.round(user.stats?.averageScore || 0)}%</h3>
          <p style={{ color: '#666', margin: 0 }}>Average Score</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center' }}>
          <Clock size={32} style={{ color: '#28a745', marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>{user.stats?.totalTimeSpent || 0}m</h3>
          <p style={{ color: '#666', margin: 0 }}>Total Time</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <Filter size={20} style={{ marginRight: '8px', color: '#666' }} />
          <h3 style={{ margin: 0 }}>Filters</h3>
        </div>
        
        <div className="grid grid-3" style={{ marginBottom: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Difficulty</label>
            <select
              value={filters.difficulty}
              onChange={(e) => handleFilterChange('difficulty', e.target.value)}
              className="form-select"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="form-select"
            >
              <option value="">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="form-input"
                placeholder="Search interviews..."
                style={{ paddingRight: '40px' }}
              />
              <Search 
                size={20} 
                style={{ 
                  position: 'absolute', 
                  right: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: '#666'
                }} 
              />
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={clearFilters}
            className="btn btn-secondary"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Interviews List */}
      <div className="card">
        {interviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <BarChart3 size={48} style={{ color: '#ccc', marginBottom: '16px' }} />
            <h3 style={{ color: '#666', marginBottom: '8px' }}>No interviews found</h3>
            <p style={{ color: '#999', marginBottom: '20px' }}>
              {filters.difficulty || filters.status || filters.search 
                ? 'Try adjusting your filters or start a new interview.'
                : 'Start your first interview to see your history here.'
              }
            </p>
            <Link to="/interview" className="btn btn-primary">
              Start New Interview
            </Link>
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ddd' }}>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600' }}>Date</th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600' }}>Difficulty</th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600' }}>Score</th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600' }}>Duration</th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600' }}>Questions</th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: '600' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map((interview) => (
                    <tr key={interview._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '16px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Calendar size={16} style={{ color: '#666' }} />
                          <span style={{ fontSize: '14px' }}>
                            {formatDate(interview.createdAt)}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <span style={{
                          color: getDifficultyColor(interview.difficulty),
                          fontWeight: 'bold',
                          fontSize: '14px'
                        }}>
                          {interview.difficulty.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Trophy size={16} style={{ color: '#ffc107' }} />
                          <span style={{ fontWeight: 'bold' }}>
                            {Math.round(interview.totalScore || 0)}%
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Clock size={16} style={{ color: '#666' }} />
                          <span style={{ fontSize: '14px' }}>
                            {formatDuration(interview.totalDuration)}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <span style={{ fontSize: '14px' }}>
                          {interview.questions?.length || 0}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <span style={{
                          color: getStatusColor(interview.status),
                          fontWeight: 'bold',
                          fontSize: '14px'
                        }}>
                          {interview.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <Link
                          to={`/interview/${interview.sessionId}`}
                          className="btn btn-secondary"
                          style={{ 
                            padding: '6px 12px', 
                            fontSize: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Eye size={14} />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                gap: '12px',
                marginTop: '20px',
                paddingTop: '20px',
                borderTop: '1px solid #f0f0f0'
              }}>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="btn btn-secondary"
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                
                <span style={{ color: '#666' }}>
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="btn btn-secondary"
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default History;
