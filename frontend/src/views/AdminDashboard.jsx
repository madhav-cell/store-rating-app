import React, { useState, useEffect } from 'react';
import { Users, Store, Star, UserPlus, ListFilter, ArrowUpDown, ChevronDown, ChevronUp } from 'lucide-react';

export default function AdminDashboard({ token }) {
  // Stats
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });

  // Tab State: 'users' | 'stores' | 'create_user' | 'create_store'
  const [activeTab, setActiveTab] = useState('users');

  // Listings State
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);

  // Filters State for Users
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [userSort, setUserSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });

  // Filters State for Stores
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [storeSort, setStoreSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });

  // Form States
  const [newUser, setNewUser] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', password: '' });

  // Status Alerts
  const [userFormMsg, setUserFormMsg] = useState({ error: '', success: '' });
  const [storeFormMsg, setStoreFormMsg] = useState({ error: '', success: '' });

  // Load Stats
  const fetchStats = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Load Users List
  const fetchUsers = async () => {
    try {
      const queryParams = new URLSearchParams({
        ...userFilters,
        sortBy: userSort.sortBy,
        sortOrder: userSort.sortOrder
      }).toString();

      const res = await fetch(`http://localhost:5000/api/admin/users?${queryParams}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Load Stores List
  const fetchStores = async () => {
    try {
      const queryParams = new URLSearchParams({
        ...storeFilters,
        sortBy: storeSort.sortBy,
        sortOrder: storeSort.sortOrder
      }).toString();

      const res = await fetch(`http://localhost:5000/api/admin/stores?${queryParams}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setStores(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch initial data
  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
  }, [userFilters, userSort, activeTab]);

  useEffect(() => {
    if (activeTab === 'stores') fetchStores();
  }, [storeFilters, storeSort, activeTab]);

  // Validation functions
  const validateFormFields = (name, email, password, address, setMsg) => {
    if (name.trim().length < 20 || name.trim().length > 60) {
      setMsg({ error: 'Name must be between 20 and 60 characters.', success: '' });
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMsg({ error: 'Please enter a valid email address.', success: '' });
      return false;
    }
    if (!address.trim()) {
      setMsg({ error: 'Address is required.', success: '' });
      return false;
    }
    if (address.length > 400) {
      setMsg({ error: 'Address cannot exceed 400 characters.', success: '' });
      return false;
    }
    if (password.length < 8 || password.length > 16) {
      setMsg({ error: 'Password must be between 8 and 16 characters.', success: '' });
      return false;
    }
    const hasUppercase = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);
    if (!hasUppercase || !hasSpecial) {
      setMsg({ error: 'Password must contain at least one uppercase letter and one special character.', success: '' });
      return false;
    }
    return true;
  };

  // Handle User Create
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserFormMsg({ error: '', success: '' });

    if (!validateFormFields(newUser.name, newUser.email, newUser.password, newUser.address, setUserFormMsg)) {
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newUser)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create user');

      setUserFormMsg({ error: '', success: data.message });
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchStats();
    } catch (err) {
      setUserFormMsg({ error: err.message, success: '' });
    }
  };

  // Handle Store Create
  const handleCreateStore = async (e) => {
    e.preventDefault();
    setStoreFormMsg({ error: '', success: '' });

    if (!validateFormFields(newStore.name, newStore.email, newStore.password, newStore.address, setStoreFormMsg)) {
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/admin/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newStore)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create store');

      setStoreFormMsg({ error: '', success: data.message });
      setNewStore({ name: '', email: '', password: '', address: '' });
      fetchStats();
    } catch (err) {
      setStoreFormMsg({ error: err.message, success: '' });
    }
  };

  // Sorting handlers
  const handleUserSort = (field) => {
    setUserSort((prev) => {
      const isAsc = prev.sortBy === field && prev.sortOrder === 'ASC';
      return { sortBy: field, sortOrder: isAsc ? 'DESC' : 'ASC' };
    });
  };

  const handleStoreSort = (field) => {
    setStoreSort((prev) => {
      const isAsc = prev.sortBy === field && prev.sortOrder === 'ASC';
      return { sortBy: field, sortOrder: isAsc ? 'DESC' : 'ASC' };
    });
  };

  const SortIndicator = ({ sortState, field }) => {
    if (sortState.sortBy !== field) return <ArrowUpDown size={14} className="sort-icon" />;
    return sortState.sortOrder === 'ASC' ? 
      <ChevronUp size={14} className="sort-icon" style={{ opacity: 1, color: 'var(--accent-primary)' }} /> : 
      <ChevronDown size={14} className="sort-icon" style={{ opacity: 1, color: 'var(--accent-primary)' }} />;
  };

  return (
    <div className="content-container">
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>System Administration</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Monitor portal activity and manage platform listings</p>
      </div>

      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stats-card">
          <div className="stats-info">
            <h3>Total Users</h3>
            <div className="stats-value">{stats.totalUsers}</div>
          </div>
          <div className="stats-icon-wrapper">
            <Users size={24} />
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-info">
            <h3>Total Stores</h3>
            <div className="stats-value">{stats.totalStores}</div>
          </div>
          <div className="stats-icon-wrapper">
            <Store size={24} />
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-info">
            <h3>Ratings Submitted</h3>
            <div className="stats-value">{stats.totalRatings}</div>
          </div>
          <div className="stats-icon-wrapper">
            <Star size={24} />
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', overflowX: 'auto' }}>
        <button
          onClick={() => setActiveTab('users')}
          className="btn"
          style={{
            background: 'none',
            color: activeTab === 'users' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'users' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            borderRadius: '0',
            padding: '0.75rem 1rem'
          }}
        >
          Manage Users
        </button>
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
          Manage Stores
        </button>
        <button
          onClick={() => setActiveTab('create_user')}
          className="btn"
          style={{
            background: 'none',
            color: activeTab === 'create_user' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'create_user' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            borderRadius: '0',
            padding: '0.75rem 1rem'
          }}
        >
          Add User Account
        </button>
        <button
          onClick={() => setActiveTab('create_store')}
          className="btn"
          style={{
            background: 'none',
            color: activeTab === 'create_store' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'create_store' ? '2px solid var(--accent-primary)' : '2px solid transparent',
            borderRadius: '0',
            padding: '0.75rem 1rem'
          }}
        >
          Register New Store
        </button>
      </div>

      {/* Tab Content */}
      <div className="dashboard-layout" style={{ gridTemplateColumns: '1fr' }}>
        
        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="dashboard-card">
            <h2 className="dashboard-card-title">
              <Users size={20} />
              <span>Registered Accounts List</span>
            </h2>

            {/* Filter Toolbar */}
            <div className="toolbar">
              <input
                type="text"
                className="form-control toolbar-input"
                placeholder="Filter by Name..."
                value={userFilters.name}
                onChange={(e) => setUserFilters({ ...userFilters, name: e.target.value })}
              />
              <input
                type="text"
                className="form-control toolbar-input"
                placeholder="Filter by Email..."
                value={userFilters.email}
                onChange={(e) => setUserFilters({ ...userFilters, email: e.target.value })}
              />
              <input
                type="text"
                className="form-control toolbar-input"
                placeholder="Filter by Address..."
                value={userFilters.address}
                onChange={(e) => setUserFilters({ ...userFilters, address: e.target.value })}
              />
              <select
                className="form-control toolbar-input"
                value={userFilters.role}
                onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
              >
                <option value="">All Roles</option>
                <option value="admin">Administrator</option>
                <option value="user">Normal User</option>
                <option value="store_owner">Store Owner</option>
              </select>
            </div>

            {/* Table */}
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th onClick={() => handleUserSort('name')}>
                      <div className="th-content">
                        <span>Name</span>
                        <SortIndicator sortState={userSort} field="name" />
                      </div>
                    </th>
                    <th onClick={() => handleUserSort('email')}>
                      <div className="th-content">
                        <span>Email</span>
                        <SortIndicator sortState={userSort} field="email" />
                      </div>
                    </th>
                    <th onClick={() => handleUserSort('address')}>
                      <div className="th-content">
                        <span>Address</span>
                        <SortIndicator sortState={userSort} field="address" />
                      </div>
                    </th>
                    <th onClick={() => handleUserSort('role')}>
                      <div className="th-content">
                        <span>Role</span>
                        <SortIndicator sortState={userSort} field="role" />
                      </div>
                    </th>
                    <th onClick={() => handleUserSort('rating')}>
                      <div className="th-content">
                        <span>Owner Rating</span>
                        <SortIndicator sortState={userSort} field="rating" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                        No user accounts matched the filters.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id}>
                        <td title={u.name} style={{ fontWeight: '500' }}>{u.name}</td>
                        <td title={u.email}>{u.email}</td>
                        <td title={u.address}>{u.address}</td>
                        <td>
                          <span className={`user-role-badge`} style={{
                            background: u.role === 'admin' ? 'rgba(239, 68, 68, 0.15)' : u.role === 'store_owner' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                            color: u.role === 'admin' ? '#f87171' : u.role === 'store_owner' ? '#fbbf24' : '#34d399',
                            borderColor: 'transparent'
                          }}>
                            {u.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td>
                          {u.role === 'store_owner' ? (
                            <div className="rating-stars">
                              <Star size={14} className="star filled" />
                              <span style={{ marginLeft: '0.25rem', fontSize: '0.85rem', fontWeight: '600' }}>
                                {parseFloat(Number(u.rating).toFixed(1))} / 5
                              </span>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>N/A</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STORES TAB */}
        {activeTab === 'stores' && (
          <div className="dashboard-card">
            <h2 className="dashboard-card-title">
              <Store size={20} />
              <span>Registered Stores List</span>
            </h2>

            {/* Filter Toolbar */}
            <div className="toolbar">
              <input
                type="text"
                className="form-control toolbar-input"
                placeholder="Filter by Name..."
                value={storeFilters.name}
                onChange={(e) => setStoreFilters({ ...storeFilters, name: e.target.value })}
              />
              <input
                type="text"
                className="form-control toolbar-input"
                placeholder="Filter by Email..."
                value={storeFilters.email}
                onChange={(e) => setStoreFilters({ ...storeFilters, email: e.target.value })}
              />
              <input
                type="text"
                className="form-control toolbar-input"
                placeholder="Filter by Address..."
                value={storeFilters.address}
                onChange={(e) => setStoreFilters({ ...storeFilters, address: e.target.value })}
              />
            </div>

            {/* Table */}
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th onClick={() => handleStoreSort('name')}>
                      <div className="th-content">
                        <span>Store Name</span>
                        <SortIndicator sortState={storeSort} field="name" />
                      </div>
                    </th>
                    <th onClick={() => handleStoreSort('email')}>
                      <div className="th-content">
                        <span>Store Email</span>
                        <SortIndicator sortState={storeSort} field="email" />
                      </div>
                    </th>
                    <th onClick={() => handleStoreSort('address')}>
                      <div className="th-content">
                        <span>Address</span>
                        <SortIndicator sortState={storeSort} field="address" />
                      </div>
                    </th>
                    <th onClick={() => handleStoreSort('rating')}>
                      <div className="th-content">
                        <span>Overall Rating</span>
                        <SortIndicator sortState={storeSort} field="rating" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stores.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                        No stores matched the filters.
                      </td>
                    </tr>
                  ) : (
                    stores.map((s) => (
                      <tr key={s.id}>
                        <td title={s.name} style={{ fontWeight: '500' }}>{s.name}</td>
                        <td title={s.email}>{s.email}</td>
                        <td title={s.address}>{s.address}</td>
                        <td>
                          <div className="rating-stars">
                            <Star size={14} className="star filled" />
                            <span style={{ marginLeft: '0.25rem', fontSize: '0.85rem', fontWeight: '600' }}>
                              {parseFloat(Number(s.rating).toFixed(1))} / 5
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CREATE USER TAB */}
        {activeTab === 'create_user' && (
          <div className="dashboard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="dashboard-card-title">
              <UserPlus size={20} />
              <span>Create Account</span>
            </h2>

            {userFormMsg.error && <div className="error-alert">{userFormMsg.error}</div>}
            {userFormMsg.success && <div className="success-alert">{userFormMsg.success}</div>}

            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-name">Name</label>
                <input
                  id="admin-create-name"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Johnathan Christopher Miller"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
                <div className="form-helper">Min 20 characters, Max 60 characters. (Current: {newUser.name.length})</div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-email">Email Address</label>
                <input
                  id="admin-create-email"
                  type="email"
                  className="form-control"
                  placeholder="e.g. user@domain.com"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-address">Address</label>
                <textarea
                  id="admin-create-address"
                  className="form-control"
                  placeholder="Enter complete physical address..."
                  rows={2}
                  value={newUser.address}
                  onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                  required
                />
                <div className="form-helper">Max 400 characters. (Current: {newUser.address.length})</div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-password">Initial Password</label>
                <input
                  id="admin-create-password"
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
                <div className="form-helper">8-16 characters, 1+ uppercase letter, 1+ special character.</div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-role">System Role</label>
                <select
                  id="admin-create-role"
                  className="form-control"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  required
                >
                  <option value="user">Normal User</option>
                  <option value="admin">System Administrator</option>
                  <option value="store_owner">Store Owner (independent)</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Create Account
              </button>
            </form>
          </div>
        )}

        {/* CREATE STORE TAB */}
        {activeTab === 'create_store' && (
          <div className="dashboard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="dashboard-card-title">
              <Store size={20} />
              <span>Register New Store</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Creating a store will automatically generate a corresponding **Store Owner** account using the same Name, Email, and Address.
            </p>

            {storeFormMsg.error && <div className="error-alert">{storeFormMsg.error}</div>}
            {storeFormMsg.success && <div className="success-alert">{storeFormMsg.success}</div>}

            <form onSubmit={handleCreateStore}>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-store-name">Store Name</label>
                <input
                  id="admin-create-store-name"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Royal Fresh Foods Supermarket"
                  value={newStore.name}
                  onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                  required
                />
                <div className="form-helper">Min 20 characters, Max 60 characters. (Current: {newStore.name.length})</div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-store-email">Store Email Address</label>
                <input
                  id="admin-create-store-email"
                  type="email"
                  className="form-control"
                  placeholder="e.g. info@royalfreshfoods.com"
                  value={newStore.email}
                  onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-store-address">Store Address</label>
                <textarea
                  id="admin-create-store-address"
                  className="form-control"
                  placeholder="Enter complete store physical address..."
                  rows={2}
                  value={newStore.address}
                  onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
                  required
                />
                <div className="form-helper">Max 400 characters. (Current: {newStore.address.length})</div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-create-store-password">Store Owner Password</label>
                <input
                  id="admin-create-store-password"
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={newStore.password}
                  onChange={(e) => setNewStore({ ...newStore, password: e.target.value })}
                  required
                />
                <div className="form-helper">Owner login credential. 8-16 chars, 1+ uppercase, 1+ special char.</div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Register Store & Owner
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
