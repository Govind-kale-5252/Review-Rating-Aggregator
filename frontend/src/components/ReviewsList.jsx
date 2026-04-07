import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { reviewApi, platformApi } from '../services/api';
import { toast } from 'react-toastify';
import './ReviewsList.css';

const ReviewsList = () => {
  const { platformId, productId } = useParams();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [platform, setPlatform] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
    if (platformId) {
      fetchPlatform();
    }
  }, [platformId, productId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      let response;
      if (productId) {
        response = await reviewApi.getReviewsByProduct(productId);
      } else if (platformId) {
        response = await reviewApi.getReviewsByPlatform(platformId);
      } else {
        response = await reviewApi.getPublicReviews();
      }
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlatform = async () => {
    try {
      const response = await platformApi.getPlatformById(platformId);
      setPlatform(response.data);
    } catch (error) {
      console.error('Error fetching platform:', error);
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

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not available';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading reviews...</p>
      </div>
    );
  }

  return (
    <div className="reviews-container">
      <div className="reviews-header">
        <div className="navigation-buttons">
          {platform && (
            <button onClick={() => navigate(`/platform/${platformId}`)} className="back-btn">
              ← Back to {platform.name}
            </button>
          )}
          {productId && !platform && (
            <button onClick={() => navigate(`/platform/${platformId}`)} className="back-btn">
              ← Back to Platform
            </button>
          )}
          {!platformId && !productId && (
            <button onClick={() => navigate('/platforms')} className="back-btn">
              ← Back to Platforms
            </button>
          )}
          <button onClick={fetchReviews} className="refresh-btn">
            🔄 Refresh Reviews
          </button>
        </div>
        {platform && <h1>⭐ Reviews for {platform.name}</h1>}
        {productId && !platform && <h1>⭐ Product Reviews</h1>}
        {!platformId && !productId && <h1>⭐ All Public Reviews</h1>}
        <p className="review-count">Total Reviews: {reviews.length}</p>
      </div>

      <div className="reviews-list">
        {reviews.length === 0 ? (
          <div className="no-reviews">
            <p>No reviews yet. Be the first to write a review!</p>
            {platformId && (
              <button 
                onClick={() => navigate(`/platform/${platformId}/add-review`)} 
                className="write-review-link"
              >
                ✍️ Write a Review
              </button>
            )}
          </div>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="review-card">
              <div className="review-header-section">
                <div className="reviewer-info">
                  <div className="reviewer-avatar">
                    {review.username?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="reviewer-name">{review.username || 'Anonymous'}</div>
                    <div className="review-date">{formatDate(review.createdAt)}</div>
                  </div>
                </div>
                <div className="review-rating">
                  <div className="stars">{getStarRating(review.rating)}</div>
                  <span className="rating-value">{review.rating}/5</span>
                </div>
              </div>
              
              {review.productName && (
                <div className="review-product">
                  <strong>Product:</strong> {review.productName}
                </div>
              )}
              
              {review.platformName && !platform && (
                <div className="review-platform">
                  <strong>Platform:</strong> {review.platformName}
                </div>
              )}
              
              <div className="review-text">{review.reviewText}</div>
            </div>
          ))
        )}
      </div>
      
      {platformId && reviews.length > 0 && (
        <div className="write-review-footer">
          <button 
            onClick={() => navigate(`/platform/${platformId}/add-review`)} 
            className="write-review-btn"
          >
            ✍️ Write a Review
          </button>
          <button onClick={fetchReviews} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewsList;