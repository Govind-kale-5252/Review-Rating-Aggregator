import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { platformApi, reviewApi, productApi } from '../services/api';
import { toast } from 'react-toastify';
import './PlatformDetails.css';

const PlatformDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [platform, setPlatform] = useState(null);
  const [aggregatedRating, setAggregatedRating] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchPlatformData();
    }
  }, [id]);

  const fetchPlatformData = async () => {
    try {
      setLoading(true);
      console.log('Fetching platform data for ID:', id);
      const [platformRes, ratingRes, productsRes] = await Promise.all([
        platformApi.getPlatformById(id),
        reviewApi.getAggregatedRating(id),
        productApi.getProductsByPlatform(id)
      ]);
      
      console.log('Platform data:', platformRes.data);
      console.log('Products:', productsRes.data);
      
      setPlatform(platformRes.data);
      setAggregatedRating(ratingRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error('Error fetching platform data:', error);
      toast.error('Failed to load platform details');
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

  const renderRatingBars = () => {
    if (!aggregatedRating) return null;
    
    const ratings = [
      { stars: 5, count: aggregatedRating.fiveStarCount || 0 },
      { stars: 4, count: aggregatedRating.fourStarCount || 0 },
      { stars: 3, count: aggregatedRating.threeStarCount || 0 },
      { stars: 2, count: aggregatedRating.twoStarCount || 0 },
      { stars: 1, count: aggregatedRating.oneStarCount || 0 }
    ];
    
    const total = aggregatedRating.totalReviews || 0;
    
    return ratings.map(rating => (
      <div key={rating.stars} className="rating-bar-item">
        <div className="rating-label">{rating.stars} ★</div>
        <div className="rating-bar-container">
          <div 
            className="rating-bar-fill" 
            style={{ width: `${total > 0 ? (rating.count / total) * 100 : 0}%` }}
          />
        </div>
        <div className="rating-count">{rating.count}</div>
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading platform details...</p>
      </div>
    );
  }

  if (!platform) {
    return (
      <div className="error-container">
        <h2>Platform not found</h2>
        <button onClick={() => navigate('/platforms')} className="back-btn">
          ← Back to Platforms
        </button>
      </div>
    );
  }

  return (
    <div className="platform-details-container">
      <div className="platform-details-header">
        <button onClick={() => navigate('/platforms')} className="back-btn">
          ← Back to Platforms
        </button>
        <div className="platform-title">
          <h1>{platform.name}</h1>
        </div>
      </div>

      <div className="rating-section">
        <div className="rating-overview">
          <div className="rating-score">
            <div className="big-rating">{aggregatedRating?.averageRating?.toFixed(1) || '0.0'}</div>
            <div className="stars-large">
              {getStarRating(aggregatedRating?.averageRating || 0)}
            </div>
            <div className="total-reviews">
              Based on {aggregatedRating?.totalReviews || 0} reviews
            </div>
          </div>
          <div className="rating-breakdown">
            {renderRatingBars()}
          </div>
        </div>
      </div>

      <div className="products-section">
        <div className="section-header">
          <h2>Products on {platform.name}</h2>
          <button onClick={() => navigate(`/platform/${id}/add-review`)} className="add-review-btn">
            ✍️ Write a Review
          </button>
        </div>
        
        {products.length === 0 ? (
          <div className="no-products">
            <p>No products available for this platform yet.</p>
            <button onClick={() => navigate(`/platform/${id}/add-review`)} className="write-review-btn">
              ✍️ Write a Review Anyway
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <h3>{product.name}</h3>
                <p className="product-description">{product.description || 'No description available'}</p>
                <button 
                  onClick={() => navigate(`/platform/${id}/add-review`, { state: { productId: product.id, productName: product.name } })}
                  className="review-product-btn"
                >
                  ✍️ Review This Product
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="action-buttons">
        <button onClick={() => navigate(`/platform/${id}/add-review`)} className="write-review-btn">
          ✍️ Write a Review
        </button>
        <button onClick={() => navigate(`/platform/${id}/reviews`)} className="view-all-reviews-btn">
          ⭐ View All Reviews
        </button>
        <button onClick={fetchPlatformData} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>
    </div>
  );
};

export default PlatformDetails;