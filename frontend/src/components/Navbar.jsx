import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  const handleAddReview = () => {
    navigate('/platforms');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Review Rating Aggregator
        </Link>
        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive('/')}`}>
             Home
          </Link>
          <Link to="/platforms" className={`nav-link ${isActive('/platforms')}`}>
             Platforms
          </Link>
          <Link to="/products" className={`nav-link ${isActive('/products')}`}>
             Products
          </Link>
          <Link to="/reviews" className={`nav-link ${isActive('/reviews')}`}>
             Reviews
          </Link>
          <Link to="/register" className={`nav-link ${isActive('/register')}`}>
             Register
          </Link>
          <Link to="/users" className={`nav-link ${isActive('/users')}`}>
             Users
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;