import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';

export default function Register({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};

    // Name check (20-60 characters)
    if (name.trim().length < 20 || name.trim().length > 60) {
      newErrors.name = 'Name must be between 20 and 60 characters.';
    }

    // Email check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    // Address check (max 400)
    if (!address.trim()) {
      newErrors.address = 'Address is required.';
    } else if (address.length > 400) {
      newErrors.address = 'Address cannot exceed 400 characters.';
    }

    // Password check (8-16 characters, 1 uppercase, 1 special)
    if (password.length < 8 || password.length > 16) {
      newErrors.password = 'Password must be between 8 and 16 characters.';
    } else {
      const hasUppercase = /[A-Z]/.test(password);
      const hasSpecial = /[!@#$%^&*(),.?":{}|<>_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);
      if (!hasUppercase || !hasSpecial) {
        newErrors.password = 'Password must contain at least one uppercase letter and one special character.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, address, password })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
          throw new Error('Please resolve the errors below.');
        }
        throw new Error(data.message || 'Registration failed.');
      }

      onLogin(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Register to begin rating local stores</p>
        </div>

        {apiError && (
          <div className="error-alert">
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              className="form-control"
              placeholder="e.g. Johnathan Christopher Miller"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="form-helper">Min 20 characters, Max 60 characters. (Current length: {name.length})</div>
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="e.g. john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="address">Address</label>
            <textarea
              id="address"
              className="form-control"
              placeholder="Enter your complete home address..."
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
            <div className="form-helper">Max 400 characters. (Current length: {address.length})</div>
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="form-helper">8-16 characters, 1+ uppercase letter, 1+ special character.</div>
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            <UserPlus size={18} />
            <span>{loading ? 'Creating Account...' : 'Sign Up'}</span>
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: '500' }}>Login here</Link>
        </div>
      </div>
    </div>
  );
}
