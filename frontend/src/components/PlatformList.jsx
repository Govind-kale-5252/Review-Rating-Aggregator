import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { platformApi } from '../services/api';
import { toast } from 'react-toastify';
import './PlatformList.css';

const PlatformList = () => {
  const navigate = useNavigate();
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlatforms();
  }, []);

  const fetchPlatforms = async () => {
    try {
      setLoading(true);
      const response = await platformApi.getAllPlatforms();
      console.log('Fetched platforms:', response.data);
      setPlatforms(response.data);
    } catch (error) {
      console.error('Error fetching platforms:', error);
      toast.error('Failed to load platforms');
    } finally {
      setLoading(false);
    }
  };

  const getStarRating = (rating) => {
    const fullStars = Math.floor(rating);
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= fullStars ? '★' : '☆');
    }
    return stars.join('');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading platforms...</p>
      </div>
    );
  }

  return (
    <div className="platform-list-container">
      <div className="platform-header">
        <h1>🏢 Review Platforms</h1>
        <p>Browse and review products across different platforms</p>
        <button onClick={fetchPlatforms} className="refresh-btn">
          🔄 Refresh Platforms
        </button>
      </div>

      {platforms.length === 0 ? (
        <div className="no-platforms">
          <p>No platforms available yet.</p>
          <p>Please add platforms to your database first.</p>
          <button onClick={fetchPlatforms} className="retry-btn">
            🔄 Retry
          </button>
        </div>
      ) : (
        <div className="platforms-grid">
          {platforms.map(platform => (
            <div key={platform.id} className="platform-card">
              <div className="platform-content">
                <h2>{platform.name}</h2>
                <div className="rating-summary">
                  <div className="stars">
                    {getStarRating(platform.averageRating || 0)}
                  </div>
                  <span className="rating-value">{(platform.averageRating || 0).toFixed(1)}</span>
                  <span className="review-count">({platform.totalReviews || 0} reviews)</span>
                </div>
                <div className="platform-actions">
                  <Link to={`/platform/${platform.id}`} className="view-btn">
                    📊 View Details
                  </Link>
                  <Link to={`/platform/${platform.id}/reviews`} className="reviews-btn">
                    ⭐ See Reviews
                  </Link>
                  <button 
                    onClick={() => navigate(`/platform/${platform.id}/add-review`)} 
                    className="write-btn"
                  >
                    ✍️ Write Review
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlatformList;