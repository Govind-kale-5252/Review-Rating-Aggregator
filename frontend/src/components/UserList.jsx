import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userApi } from '../services/api';
import { toast } from 'react-toastify';
import './UserList.css';

const UserList = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching users...');
      const response = await userApi.getAllUsers();
      console.log('Users fetched:', response.data);
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError(error.message);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p>Error: {error}</p>
        <div className="action-buttons">
          <button onClick={fetchUsers} className="retry-btn">
            🔄 Retry
          </button>
          <button onClick={() => navigate('/register')} className="register-redirect-btn">
            📝 Register New User
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-list-container">
      <div className="user-list-header">
        <h2>👥 Registered Users</h2>
        <p className="user-count">Total: {users.length} users</p>
        <div className="header-buttons">
          <button onClick={fetchUsers} className="refresh-btn">
            🔄 Refresh
          </button>
          <button onClick={() => navigate('/register')} className="add-user-btn">
            ➕ Add New User
          </button>
        </div>
      </div>
      
      {users.length === 0 ? (
        <div className="no-users">
          <p>No users registered yet.</p>
          <p>Click the Register button to add users!</p>
          <button onClick={() => navigate('/register')} className="register-btn">
            📝 Register Now
          </button>
        </div>
      ) : (
        <>
          <div className="user-grid">
            {users.map(user => (
              <div key={user.id} className="user-card">
                <div className="user-avatar">
                  <span className="avatar-icon">
                    {user.username?.charAt(0).toUpperCase() || '?'}
                  </span>
                </div>
                <div className="user-info">
                  <h3>{user.username}</h3>
                  <p className="user-email">📧 {user.email}</p>
                  {user.phone && <p className="user-phone">📱 {user.phone}</p>}
                  <p className="user-id">ID: {user.id}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="user-list-footer">
            <button onClick={fetchUsers} className="refresh-btn">
              🔄 Refresh Users
            </button>
            <button onClick={() => navigate('/register')} className="add-user-btn">
              ➕ Add More Users
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default UserList;