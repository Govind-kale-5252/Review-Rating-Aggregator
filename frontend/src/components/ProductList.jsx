import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productApi, platformApi, reviewApi } from '../services/api';
import { toast } from 'react-toastify';
import './ProductList.css';

const ProductList = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [productRatings, setProductRatings] = useState({});

  useEffect(() => {
    fetchPlatforms();
    fetchAllProducts();
  }, []);

  const fetchPlatforms = async () => {
    try {
      const response = await platformApi.getAllPlatforms();
      console.log('Platforms loaded:', response.data);
      setPlatforms(response.data);
    } catch (error) {
      console.error('Error fetching platforms:', error);
    }
  };

  const fetchAllProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching all products...');
      const response = await productApi.getAllProducts();
      console.log('Products API Response:', response.data);
      
      if (response.data && Array.isArray(response.data)) {
        setProducts(response.data);
        if (response.data.length > 0) {
          fetchProductsRatings(response.data);
        }
      } else {
        console.error('Invalid products data:', response.data);
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error.message);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductsByPlatform = async (platformId) => {
    if (!platformId || platformId === '') {
      fetchAllProducts();
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      console.log(`Fetching products for platform ${platformId}...`);
      const response = await productApi.getProductsByPlatform(platformId);
      console.log('Products by platform response:', response.data);
      
      if (response.data && Array.isArray(response.data)) {
        setProducts(response.data);
        if (response.data.length > 0) {
          fetchProductsRatings(response.data);
        } else {
          setProductRatings({});
        }
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products by platform:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductsRatings = async (productsList) => {
    const ratings = {};
    for (const product of productsList) {
      try {
        const response = await reviewApi.getReviewsByProduct(product.id);
        const reviews = response.data;
        if (reviews && reviews.length > 0) {
          const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
          ratings[product.id] = {
            average: avgRating,
            count: reviews.length
          };
        } else {
          ratings[product.id] = { average: 0, count: 0 };
        }
      } catch (error) {
        console.error(`Error fetching ratings for product ${product.id}:`, error);
        ratings[product.id] = { average: 0, count: 0 };
      }
    }
    setProductRatings(ratings);
  };

  const handlePlatformChange = (e) => {
    const platformId = e.target.value;
    setSelectedPlatform(platformId);
    fetchProductsByPlatform(platformId);
  };

  const handleAddReview = (product) => {
    const platformId = product.platform?.id || product.platform_id || product.platformId;
    
    console.log('Product:', product);
    console.log('Platform ID:', platformId);
    
    if (platformId && platformId !== 'undefined' && platformId !== null) {
      navigate(`/platform/${platformId}/add-review`, {
        state: { 
          productId: product.id, 
          productName: product.name 
        }
      });
    } else {
      toast.error('Cannot add review: This product is not associated with a platform');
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
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error Loading Products</h2>
        <p>{error}</p>
        <button onClick={fetchAllProducts} className="retry-btn">
          🔄 Retry
        </button>
      </div>
    );
  }

  return (
    <div className="product-list-container">
      <div className="product-header">
        <h1>📦 All Products</h1>
        <p>Browse and review products across different platforms</p>
        
        <div className="filter-section">
          <label>Filter by Platform:</label>
          <select value={selectedPlatform} onChange={handlePlatformChange} className="platform-filter">
            <option value="">All Platforms ({products.length} total)</option>
            {platforms.map(platform => (
              <option key={platform.id} value={platform.id}>
                {platform.name}
              </option>
            ))}
          </select>
          <button onClick={fetchAllProducts} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="no-products">
          <p>No products available.</p>
          <p>Products will appear here once added to the database.</p>
          <button onClick={fetchAllProducts} className="retry-btn">
            🔄 Refresh
          </button>
        </div>
      ) : (
        <>
          <div className="product-count">
            Showing {products.length} product(s)
          </div>
          <div className="products-grid">
            {products.map(product => {
              const rating = productRatings[product.id] || { average: 0, count: 0 };
              const platform = platforms.find(p => p.id === (product.platform?.id || product.platform_id || product.platformId));
              const hasPlatform = !!(product.platform?.id || product.platform_id || product.platformId);
              
              return (
                <div key={product.id} className="product-card">
                  <div className="product-header-section">
                    <h3>{product.name}</h3>
                    {platform && (
                      <span className="platform-badge">{platform.name}</span>
                    )}
                    {!hasPlatform && (
                      <span className="platform-badge missing">No Platform</span>
                    )}
                  </div>
                  
                  <p className="product-description">
                    {product.description || 'No description available for this product.'}
                  </p>
                  
                  <div className="product-rating">
                    <div className="stars">
                      {getStarRating(rating.average)}
                    </div>
                    <span className="rating-value">{rating.average.toFixed(1)}</span>
                    <span className="review-count">({rating.count} reviews)</span>
                  </div>
                  
                  <div className="product-actions">
                    <Link to={`/product/${product.id}/reviews`} className="view-reviews-btn">
                      ⭐ View Reviews ({rating.count})
                    </Link>
                    <button 
                      onClick={() => handleAddReview(product)}
                      className={`review-product-btn ${!hasPlatform ? 'disabled' : ''}`}
                      disabled={!hasPlatform}
                      title={!hasPlatform ? 'Cannot review: Product not associated with a platform' : 'Review this product'}
                    >
                      ✍️ Review This Product
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default ProductList;