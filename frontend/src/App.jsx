import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { LogOut, Star, Store, Users, User, ShieldAlert } from 'lucide-react';
import Login from './views/Login';
import Register from './views/Register';
import AdminDashboard from './views/AdminDashboard';
import UserDashboard from './views/UserDashboard';
import OwnerDashboard from './views/OwnerDashboard';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    if (allowedRoles && !allowedRoles.includes(user?.role)) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  const HomeRedirect = () => {
    if (!token) return <Navigate to="/login" replace />;
    if (user?.role === 'admin') return <Navigate to="/admin" replace />;
    if (user?.role === 'store_owner') return <Navigate to="/owner" replace />;
    return <Navigate to="/dashboard" replace />;
  };

  return (
    <Router>
      <div className="app-container">
        {token && (
          <nav className="navbar">
            <div className="navbar-content">
              <Link to="/" className="brand">
                <Store size={22} />
                <span>StoreRate Portal</span>
              </Link>
              <div className="nav-links">
                <div className="user-info">
                  <span className="user-name">{user?.name}</span>
                  <span className="user-role-badge">{user?.role?.replace('_', ' ')}</span>
                </div>
                <button onClick={handleLogout} className="btn btn-secondary btn-small" title="Log Out">
                  <LogOut size={16} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </nav>
        )}

        <Routes>
          <Route path="/login" element={
            token ? <HomeRedirect /> : <Login onLogin={handleLogin} />
          } />
          <Route path="/register" element={
            token ? <HomeRedirect /> : <Register onLogin={handleLogin} />
          } />

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard token={token} />
            </ProtectedRoute>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserDashboard token={token} />
            </ProtectedRoute>
          } />

          <Route path="/owner" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <OwnerDashboard token={token} />
            </ProtectedRoute>
          } />

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </div>
    </Router>
  );
}
