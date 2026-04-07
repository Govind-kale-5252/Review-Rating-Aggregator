import React from 'react';
import { Routes, Route } from 'react-router-dom';  // Remove Router import
import { ToastContainer } from 'react-toastify';
import Navbar from './components/Navbar';
import Home from './components/Home';
import UserRegistration from './components/UserRegistration';
import UserList from './components/UserList';
import PlatformList from './components/PlatformList';
import PlatformDetails from './components/PlatformDetails';
import AddReview from './components/AddReview';
import ReviewsList from './components/ReviewsList';
import ProductList from './components/ProductList';
import ProductDetails from './components/ProductDetails';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

function App() {
  return (
    <div className="App">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<UserRegistration />} />
        <Route path="/users" element={<UserList />} />
        <Route path="/platforms" element={<PlatformList />} />
        <Route path="/platform/:id" element={<PlatformDetails />} />
        <Route path="/platform/:platformId/add-review" element={<AddReview />} />
        <Route path="/platform/:platformId/reviews" element={<ReviewsList />} />
        <Route path="/product/:productId/reviews" element={<ReviewsList />} />
        <Route path="/reviews" element={<ReviewsList />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/product/:id" element={<ProductDetails />} />
      </Routes>
      <ToastContainer />
    </div>
  );
}

export default App;