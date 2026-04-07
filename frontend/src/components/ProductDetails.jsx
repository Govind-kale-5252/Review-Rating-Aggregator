import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productApi, reviewApi, platformApi } from '../services/api';
import { toast } from 'react-toastify';
import './ProductDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [platform, setPlatform] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingDistribution, setRatingDistribution] = useState({
    5: 0, 4: 0, 3: 0, 2: 0, 1: 0
  });

  useEffect(() => {
    if (id) {
      fetchProductData();
    }
  }, [id]);

  const fetchProductData = async () => {
    try {
      setLoading(true);
      
      // Fetch product details
      const productRes = await productApi.getProductById(id);
      console.log('Product data:', productRes.data);
      setProduct(productRes.data);
      
      // Fetch platform details - CHECK IF platformId EXISTS
      const platformId = productRes.data.platform?.id || productRes.data.platformId;
      if (platformId && platformId !== 'undefined') {
        try {
          console.log('Fetching platform with ID:', platformId);
          const platformRes = await platformApi.getPlatformById(platformId);
          setPlatform(platformRes.data);
        } catch (error) {
          console.error('Error fetching platform:', error);
          // Don't show toast for platform error, just log it
        }
      } else {
        console.log('No valid platform ID found for this product');
      }
      
      // Fetch reviews for this product
      const reviewsRes = await reviewApi.getReviewsByProduct(id);
      setReviews(reviewsRes.data);
      
      // Calculate statistics
      if (reviewsRes.data.length > 0) {
        const avg = reviewsRes.data.reduce((sum, r) => sum + r.rating, 0) / reviewsRes.data.length;
        setAverageRating(avg);
        
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        reviewsRes.data.forEach(review => {
          if (distribution[review.rating] !== undefined) {
            distribution[review.rating]++;
          }
        });
        setRatingDistribution(distribution);
      }
      
    } catch (error) {
      console.error('Error fetching product data:', error);
      toast.error('Failed to load product details');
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

  const renderRatingBars = () => {
    const total = reviews.length;
    const ratings = [5, 4, 3, 2, 1];
    
    return ratings.map(rating => (
      <div key={rating} className="rating-bar-item">
        <div className="rating-label">{rating} ★</div>
        <div className="rating-bar-container">
          <div 
            className="rating-bar-fill" 
            style={{ width: `${total > 0 ? (ratingDistribution[rating] / total) * 100 : 0}%` }}
          />
        </div>
        <div className="rating-count">{ratingDistribution[rating]}</div>
      </div>
    ));
  };

  const handleWriteReview = () => {
    const platformId = product?.platform?.id || product?.platformId;
    if (platformId && platformId !== 'undefined') {
      navigate(`/platform/${platformId}/add-review`, {
        state: {
          productId: product.id,
          productName: product.name
        }
      });
    } else {
      toast.error('Cannot write review: Platform information missing');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="error-container">
        <h2>Product not found</h2>
        <button onClick={() => navigate('/products')} className="back-btn">
          ← Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="product-details-container">
      <div className="product-details-header">
        <button onClick={() => navigate('/products')} className="back-btn">
          ← Back to Products
        </button>
        <div className="product-title">
          <h1>{product.name}</h1>
          {platform && (
            <Link to={`/platform/${platform.id}`} className="platform-link">
              📱 {platform.name}
            </Link>
          )}
        </div>
      </div>

      <div className="product-description-section">
        <h2>Description</h2>
        <p>{product.description || 'No description available for this product.'}</p>
      </div>

      <div className="rating-section">
        <div className="rating-overview">
          <div className="rating-score">
            <div className="big-rating">{averageRating.toFixed(1)}</div>
            <div className="stars-large">
              {getStarRating(averageRating)}
            </div>
            <div className="total-reviews">
              Based on {reviews.length} reviews
            </div>
          </div>
          <div className="rating-breakdown">
            {renderRatingBars()}
          </div>
        </div>
      </div>

      <div className="reviews-section">
        <div className="section-header">
          <h2>Customer Reviews</h2>
          <button 
            onClick={handleWriteReview}
            className="write-review-btn"
            disabled={!product?.platform?.id && !product?.platformId}
          >
            ✍️ Write a Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="no-reviews">
            <p>No reviews yet. Be the first to review this product!</p>
            {product?.platform?.id || product?.platformId ? (
              <button onClick={handleWriteReview} className="write-review-link">
                Write a Review
              </button>
            ) : (
              <p className="warning-text">Cannot write review: Product is not associated with a platform</p>
            )}
          </div>
        ) : (
          <div className="reviews-list">
            {reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header-section">
                  <div className="reviewer-info">
                    <div className="reviewer-avatar">
                      {review.username?.charAt(0).toUpperCase() || '?'}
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
                <div className="review-text">{review.reviewText}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="action-buttons">
        <button 
          onClick={handleWriteReview}
          className="write-review-btn"
          disabled={!product?.platform?.id && !product?.platformId}
        >
          ✍️ Write a Review
        </button>
        <button onClick={fetchProductData} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>
    </div>
  );
};

export default ProductDetails;