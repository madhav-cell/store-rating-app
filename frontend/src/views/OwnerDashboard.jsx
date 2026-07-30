import React, { useState, useEffect } from 'react';
import { Star, Users, Store, KeyRound, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react';

export default function OwnerDashboard({ token }) {
  const [data, setData] = useState({
    storeName: '',
    storeAddress: '',
    storeEmail: '',
    averageRating: 0,
    reviewers: []
  });
  const [activeTab, setActiveTab] = useState('reviews'); // 'reviews' | 'password'

  // Sorting state for reviewers list
  const [sortState, setSortState] = useState({ sortBy: 'created_at', sortOrder: 'DESC' });

  // Password change states
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwdMsg, setPwdMsg] = useState({ error: '', success: '' });

  const fetchDashboardData = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/owner/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await res.json();
      if (res.ok) {
        setData(resData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdMsg({ error: '', success: '' });

    if (pwdForm.newPassword.length < 8 || pwdForm.newPassword.length > 16) {
      setPwdMsg({ error: 'New password must be between 8 and 16 characters.', success: '' });
      return;
    }
    const hasUppercase = /[A-Z]/.test(pwdForm.newPassword);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(pwdForm.newPassword);
    if (!hasUppercase || !hasSpecial) {
      setPwdMsg({ error: 'Password must contain at least one uppercase letter and one special character.', success: '' });
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(pwdForm)
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.message || 'Failed to update password');

      setPwdMsg({ error: '', success: resData.message });
      setPwdForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setPwdMsg({ error: err.message, success: '' });
    }
  };

  // Sorting Handler
  const handleSort = (field) => {
    setSortState((prev) => {
      const isAsc = prev.sortBy === field && prev.sortOrder === 'ASC';
      return { sortBy: field, sortOrder: isAsc ? 'DESC' : 'ASC' };
    });
  };

  // Client-side sorter for reviewers list
  const getSortedReviewers = () => {
    if (!data.reviewers) return [];
    
    return [...data.reviewers].sort((a, b) => {
      let valA = a[sortState.sortBy];
      let valB = b[sortState.sortBy];

      if (sortState.sortBy === 'rating') {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }

      if (valA < valB) return sortState.sortOrder === 'ASC' ? -1 : 1;
      if (valA > valB) return sortState.sortOrder === 'ASC' ? 1 : -1;
      return 0;
    });
  };

  const SortIndicator = ({ field }) => {
    if (sortState.sortBy !== field) return <ArrowUpDown size={14} className="sort-icon" />;
    return sortState.sortOrder === 'ASC' ? 
      <ChevronUp size={14} className="sort-icon" style={{ opacity: 1, color: 'var(--accent-primary)' }} /> : 
      <ChevronDown size={14} className="sort-icon" style={{ opacity: 1, color: 'var(--accent-primary)' }} />;
  };

  const sortedReviewers = getSortedReviewers();

  return (
    <div className="content-container">
      {/* Store Cover details card */}
      <div className="dashboard-card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(22, 28, 45, 0.7) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
          <div className="stats-icon-wrapper" style={{ padding: '0.8rem' }}>
            <Store size={28} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '700' }}>{data.storeName || 'Loading store details...'}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{data.storeAddress}</p>
          </div>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <span>Registered Email: <strong>{data.storeEmail}</strong></span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        <div className="stats-card">
          <div className="stats-info">
            <h3>Store Average Rating</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <span className="stats-value" style={{ color: 'var(--accent-warning)' }}>
                {data.averageRating}
              </span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>/ 5.0</span>
            </div>
            <div style={{ display: 'flex', gap: '0.1rem', marginTop: '0.25rem' }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={14}
                  className={`star ${s <= Math.round(data.averageRating) ? 'filled' : ''}`}
                />
              ))}
            </div>
          </div>
          <div className="stats-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-warning)' }}>
            <Star size={24} />
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-info">
            <h3>Total Reviews</h3>
            <div className="stats-value">{data.reviewers?.length || 0}</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Ratings submitted by users</p>
          </div>
          <div className="stats-icon-wrapper">
            <Users size={24} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
        <button
          onClick={() => setActiveTab('reviews')}
          className="btn"
          style={{
            background: 'none',
            color: activeTab === 'reviews' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'reviews' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            borderRadius: '0',
            padding: '0.75rem 1rem'
          }}
        >
          Customer Reviews
        </button>
        <button
          onClick={() => setActiveTab('password')}
          className="btn"
          style={{
            background: 'none',
            color: activeTab === 'password' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'password' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            borderRadius: '0',
            padding: '0.75rem 1rem'
          }}
        >
          Update Password
        </button>
      </div>

      {/* REVIEWS TAB */}
      {activeTab === 'reviews' && (
        <div className="dashboard-card">
          <h2 className="dashboard-card-title">
            <Users size={20} />
            <span>Ratings & Reviews Log</span>
          </h2>

          {sortedReviewers.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem' }}>
              No reviews have been submitted for your store yet.
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort('name')}>
                      <div className="th-content">
                        <span>Customer Name</span>
                        <SortIndicator field="name" />
                      </div>
                    </th>
                    <th onClick={() => handleSort('email')}>
                      <div className="th-content">
                        <span>Email</span>
                        <SortIndicator field="email" />
                      </div>
                    </th>
                    <th onClick={() => handleSort('address')}>
                      <div className="th-content">
                        <span>Address</span>
                        <SortIndicator field="address" />
                      </div>
                    </th>
                    <th onClick={() => handleSort('rating')}>
                      <div className="th-content">
                        <span>Rating Given</span>
                        <SortIndicator field="rating" />
                      </div>
                    </th>
                    <th onClick={() => handleSort('created_at')}>
                      <div className="th-content">
                        <span>Submission Date</span>
                        <SortIndicator field="created_at" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedReviewers.map((r, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: '500' }} title={r.name}>{r.name}</td>
                      <td title={r.email}>{r.email}</td>
                      <td title={r.address}>{r.address}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Star size={14} className="star filled" />
                          <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{r.rating} / 5</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {new Date(r.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PASSWORD TAB */}
      {activeTab === 'password' && (
        <div className="dashboard-card" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h2 className="dashboard-card-title">
            <KeyRound size={20} />
            <span>Update Password</span>
          </h2>

          {pwdMsg.error && <div className="error-alert">{pwdMsg.error}</div>}
          {pwdMsg.success && <div className="success-alert">{pwdMsg.success}</div>}

          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label" htmlFor="owner-old-pwd">Current Password</label>
              <input
                id="owner-old-pwd"
                type="password"
                className="form-control"
                placeholder="Enter current password"
                value={pwdForm.oldPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, oldPassword: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="owner-new-pwd">New Password</label>
              <input
                id="owner-new-pwd"
                type="password"
                className="form-control"
                placeholder="Enter new password"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                required
              />
              <div className="form-helper">8-16 characters, 1+ uppercase letter, 1+ special character.</div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
              Update Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
