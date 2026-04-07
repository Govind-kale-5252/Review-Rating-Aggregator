import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { reviewApi, platformApi, productApi, userApi } from '../services/api';
import { toast } from 'react-toastify';
import './AddReview.css';

const AddReview = () => {
  const { platformId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get product from location state if coming from product page
  const preselectedProductId = location.state?.productId;
  const preselectedProductName = location.state?.productName;
  
  const [platform, setPlatform] = useState(null);
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    userId: '',
    productId: preselectedProductId || '',
    platformId: platformId || '',
    rating: 0,
    reviewText: ''
  });

  useEffect(() => {
    // ALWAYS fetch all products first
    fetchAllProducts();
    
    // If platformId exists, also fetch platform info for display
    if (platformId) {
      fetchPlatformInfo();
    }
  }, [platformId]);

  const fetchPlatformInfo = async () => {
    try {
      const platformRes = await platformApi.getPlatformById(platformId);
      console.log('Platform info:', platformRes.data);
      setPlatform(platformRes.data);
    } catch (error) {
      console.error('Error fetching platform:', error);
    }
  };

  const fetchAllProducts = async () => {
    try {
      setLoadingData(true);
      console.log('Fetching ALL products...');
      
      const [productsRes, usersRes] = await Promise.all([
        productApi.getAllProducts(),
        userApi.getAllUsers()
      ]);
      
      console.log('All Products fetched:', productsRes.data);
      console.log('Total products count:', productsRes.data.length);
      
      setAllProducts(productsRes.data);
      setProducts(productsRes.data);
      setUsers(usersRes.data);
      
      // If product is preselected, find and set it
      if (preselectedProductId) {
        const product = productsRes.data.find(p => p.id === parseInt(preselectedProductId));
        if (product) {
          setSelectedProduct(product);
          setFormData(prev => ({ 
            ...prev, 
            productId: product.id,
            platformId: product.platformId || product.platform?.id || platformId || ''
          }));
          toast.info(`Reviewing: ${product.name}`);
        }
      }
    } catch (error) {
      console.error('Error fetching all products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // If product is selected, update selected product and platform
    if (name === 'productId' && value) {
      const product = allProducts.find(p => p.id === parseInt(value));
      if (product) {
        setSelectedProduct(product);
        // Auto-set platformId from selected product
        const productPlatformId = product.platformId || product.platform?.id;
        if (productPlatformId) {
          setFormData(prev => ({
            ...prev,
            platformId: productPlatformId
          }));
        }
      }
    }
  };

  const handleRatingClick = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating: rating
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.userId) {
      toast.error('Please select a user');
      return;
    }
    
    if (!formData.productId) {
      toast.error('Please select a product');
      return;
    }
    
    if (!formData.platformId) {
      toast.error('Platform information missing');
      return;
    }
    
    if (formData.rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    
    if (!formData.reviewText.trim()) {
      toast.error('Please write your review');
      return;
    }
    
    setLoading(true);
    
    try {
      console.log('Submitting review:', formData);
      const response = await reviewApi.addReview(formData);
      console.log('Review submitted:', response.data);
      toast.success('✅ Review submitted successfully!');
      
      // Navigate back
      if (preselectedProductId) {
        navigate(`/product/${preselectedProductId}/reviews`);
      } else if (platformId) {
        navigate(`/platform/${platformId}/reviews`);
      } else {
        navigate('/products');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (preselectedProductId) {
      navigate(`/product/${preselectedProductId}/reviews`);
    } else if (platformId) {
      navigate(`/platform/${platformId}`);
    } else {
      navigate('/products');
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`star ${i <= formData.rating ? 'filled' : ''}`}
          onClick={() => handleRatingClick(i)}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  // Helper function to get platform name for a product
  const getProductPlatformName = (product) => {
    if (product.platform?.name) return product.platform.name;
    if (product.platform_name) return product.platform_name;
    // If you have a platforms array, you could look it up
    return 'Platform ID: ' + (product.platformId || product.platform_id);
  };

  if (loadingData) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="add-review-container">
      <div className="review-card">
        <div className="review-header">
          <button onClick={handleCancel} className="back-btn">
            ← Back
          </button>
          <h1>✍️ Write a Review</h1>
          {platform && (
            <p className="platform-name">Reviewing products on {platform.name}</p>
          )}
          {!platform && (
            <p className="platform-name">Review any product from any platform</p>
          )}
          {selectedProduct && (
            <div className="selected-product-info">
              <span className="product-badge">
                📦 Reviewing: {selectedProduct.name}
              </span>
            </div>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="review-form">
          <div className="form-group">
            <label htmlFor="userId">Select User *</label>
            <select
              id="userId"
              name="userId"
              value={formData.userId}
              onChange={handleChange}
              required
              className="form-select"
            >
              <option value="">-- Choose a user --</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.username} ({user.email})
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="productId">Select Product *</label>
            <select
              id="productId"
              name="productId"
              value={formData.productId}
              onChange={handleChange}
              required
              className="form-select"
              disabled={!!preselectedProductId}
            >
              <option value="">-- Choose a product --</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} 
                  {product.platform?.name && ` (${product.platform.name})`}
                  {!product.platform?.name && product.platformId && ` (Platform ID: ${product.platformId})`}
                </option>
              ))}
            </select>
            {preselectedProductId && (
              <small className="helper-text">
                Currently reviewing: {preselectedProductName}
              </small>
            )}
            {products.length === 0 && (
              <small className="error-text">
                No products available. Please add products to the database first.
              </small>
            )}
          </div>
          
          {selectedProduct && selectedProduct.description && (
            <div className="product-description-preview">
              <strong>Product Description:</strong>
              <p>{selectedProduct.description}</p>
            </div>
          )}
          
          <div className="form-group">
            <label>Rating *</label>
            <div className="star-rating">
              {renderStars()}
              <span className="rating-text">
                {formData.rating > 0 ? `${formData.rating} out of 5 stars` : 'Click to rate'}
              </span>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="reviewText">Your Review *</label>
            <textarea
              id="reviewText"
              name="reviewText"
              rows="6"
              value={formData.reviewText}
              onChange={handleChange}
              placeholder="Share your experience with this product... What did you like? What could be improved?"
              required
              className="form-textarea"
            />
          </div>
          
          <div className="form-actions">
            <button 
              type="submit" 
              disabled={loading || products.length === 0}
              className="submit-btn"
            >
              {loading ? 'Submitting...' : '✅ Submit Review'}
            </button>
            <button 
              type="button"
              onClick={handleCancel}
              className="cancel-btn"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddReview;