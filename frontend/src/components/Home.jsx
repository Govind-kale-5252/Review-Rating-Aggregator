import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>Welcome to the Review Rating Aggregator</h1>
        <p>Share your thoughts and experiences about products across different platforms</p>
        <div className="hero-buttons">
          <Link to="/platforms" className="cta-button primary">
            🏢 Browse Platforms
          </Link>
          <Link to="/register" className="cta-button secondary">
            📝 Get Started
          </Link>
          <Link to="/reviews" className="cta-button secondary">
            ⭐ View Reviews
          </Link>
        </div>
      </div>
      
      <div className="features-section">
        <h2>Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Write Reviews</h3>
            <p>Share your honest opinions about products you've used</p>
            <Link to="/platforms" className="feature-link">
              Start Reviewing →
            </Link>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3>Rate Products</h3>
            <p>Give ratings from 1 to 5 stars based on your experience</p>
            <Link to="/reviews" className="feature-link">
              See Ratings →
            </Link>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Aggregated Ratings</h3>
            <p>View overall ratings and statistics for each platform</p>
            <Link to="/platforms" className="feature-link">
              View Platforms →
            </Link>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>User Community</h3>
            <p>Join our community of reviewers</p>
            <Link to="/users" className="feature-link">
              View Users →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;