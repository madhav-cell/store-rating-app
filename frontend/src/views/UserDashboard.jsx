import React, { useState, useEffect } from 'react';
import { Store, Star, Search, ShieldAlert, KeyRound } from 'lucide-react';

export default function UserDashboard({ token }) {
  const [stores, setStores] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [activeTab, setActiveTab] = useState('stores'); // 'stores' | 'password'

  // Rating interaction states
  const [selectedStore, setSelectedStore] = useState(null); // store object to rate
  const [newRating, setNewRating] = useState(0);
  const [ratingError, setRatingError] = useState('');

  // Password change states
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwdMsg, setPwdMsg] = useState({ error: '', success: '' });

  const fetchStores = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/user/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ searchName, searchAddress })
      });
      const data = await res.json();
      if (res.ok) setStores(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'stores') {
      fetchStores();
    }
  }, [searchName, searchAddress, activeTab]);

  const handleRateSubmit = async () => {
    if (newRating < 1 || newRating > 5) {
      setRatingError('Please select between 1 and 5 stars.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/user/ratings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ storeId: selectedStore.id, rating: newRating })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit rating');

      setSelectedStore(null);
      setNewRating(0);
      fetchStores();
    } catch (err) {
      setRatingError(err.message);
    }
  };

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
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update password');

      setPwdMsg({ error: '', success: data.message });
      setPwdForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setPwdMsg({ error: err.message, success: '' });
    }
  };

  const RenderStars = ({ count }) => {
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            size={16}
            className={`star ${s <= Math.round(count) ? 'filled' : ''}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="content-container">
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Store Directory</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Browse registered stores, search by location, and submit reviews</p>
      </div>

      {/* Tab Menu */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
        <button
          onClick={() => setActiveTab('stores')}
          className="btn"
          style={{
            background: 'none',
            color: activeTab === 'stores' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'stores' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            borderRadius: '0',
            padding: '0.75rem 1rem'
          }}
        >
          Explore Stores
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
          Security Settings
        </button>
      </div>

      {/* EXPLORE STORES TAB */}
      {activeTab === 'stores' && (
        <div>
          {/* Search Toolbar */}
          <div className="toolbar">
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Search store name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            </div>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Search store address..."
                value={searchAddress}
                onChange={(e) => setSearchAddress(e.target.value)}
              />
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            </div>
          </div>

          {/* Stores Card Grid */}
          {stores.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '4rem' }}>
              <Store size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p>No stores matched your search criteria.</p>
            </div>
          ) : (
            <div className="store-grid">
              {stores.map((s) => (
                <div key={s.id} className="store-card">
                  <div>
                    <div className="store-header">
                      <h3 className="store-title">{s.name}</h3>
                      <div className="stats-icon-wrapper" style={{ padding: '0.4rem', borderRadius: '6px' }}>
                        <Store size={16} />
                      </div>
                    </div>
                    <div className="store-meta">
                      <span>{s.address}</span>
                      <span>{s.email}</span>
                    </div>
                  </div>

                  <div>
                    <div className="store-ratings-row">
                      <span>Overall Average Rating:</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <RenderStars count={s.overallRating} />
                        <span style={{ fontWeight: '600' }}>{parseFloat(Number(s.overallRating).toFixed(1))}</span>
                      </div>
                    </div>

                    <div className="store-ratings-row">
                      <span>Your Submitted Rating:</span>
                      {s.userRating > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <RenderStars count={s.userRating} />
                          <span style={{ fontWeight: '600', color: 'var(--accent-success)' }}>{s.userRating}</span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Not Rated Yet</span>
                      )}
                    </div>

                    <div className="store-action">
                      <button
                        onClick={() => {
                          setSelectedStore(s);
                          setNewRating(s.userRating || 0);
                          setRatingError('');
                        }}
                        className={`btn btn-small ${s.userRating > 0 ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ width: '100%' }}
                      >
                        {s.userRating > 0 ? 'Modify My Rating' : 'Submit A Rating'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECURITY SETTINGS TAB */}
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
              <label className="form-label" htmlFor="user-old-pwd">Current Password</label>
              <input
                id="user-old-pwd"
                type="password"
                className="form-control"
                placeholder="Enter current password"
                value={pwdForm.oldPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, oldPassword: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="user-new-pwd">New Password</label>
              <input
                id="user-new-pwd"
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

      {/* RATING DIALOG MODAL */}
      {selectedStore && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Rate {selectedStore.name}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              {selectedStore.address}
            </p>

            {ratingError && <div className="error-alert" style={{ marginBottom: '1rem' }}>{ratingError}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '2rem 0' }}>
              <div className="rating-selector">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-button ${star <= newRating ? 'filled' : ''}`}
                    onClick={() => setNewRating(star)}
                    style={{ fontSize: '2.5rem' }}
                  >
                    ★
                  </button>
                ))}
              </div>
              <span style={{ marginTop: '0.75rem', fontWeight: '600', fontSize: '1.1rem' }}>
                {newRating > 0 ? `${newRating} Star${newRating > 1 ? 's' : ''}` : 'Select Stars'}
              </span>
            </div>

            <div className="modal-actions">
              <button onClick={() => setSelectedStore(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleRateSubmit} className="btn btn-primary" disabled={newRating === 0}>
                Confirm Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
