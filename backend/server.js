const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const db = require('./db');
const { generateToken, verifyToken, requireRole } = require('./auth');
const { validateFields } = require('./validation');

const app = express();

app.use(cors());
app.use(express.json());

// ----------------------------------------------------
// AUTHENTICATION ROUTES
// ----------------------------------------------------

// Normal User Signup
app.post('/api/auth/register', validateFields, async (req, res) => {
  const { name, email, password, address } = req.body;
  try {
    // Check if email already exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ errors: { email: 'Email is already registered.' } });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, 'user']
    );

    const newUser = { id: result.insertId, name, email, role: 'user' };
    const token = generateToken(newUser);

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, address }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// Single Unified Login Route
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, address: user.address }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// Change Password Route
app.put('/api/auth/change-password', verifyToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user.id;

  try {
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Old and new passwords are required.' });
    }

    // Validate new password rules (8-16 characters, uppercase + special)
    const { validatePassword } = require('./validation');
    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        message: 'New password must be 8-16 characters and contain at least one uppercase letter and one special character.'
      });
    }

    // Fetch user
    const [users] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
    const user = users[0];

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, userId]);

    res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// ----------------------------------------------------
// SYSTEM ADMINISTRATOR ROUTES
// ----------------------------------------------------

// Get Dashboard Statistics
app.get('/api/admin/stats', verifyToken, requireRole(['admin']), async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [[{ totalStores }]] = await db.query('SELECT COUNT(*) AS totalStores FROM stores');
    const [[{ totalRatings }]] = await db.query('SELECT COUNT(*) AS totalRatings FROM ratings');

    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats.' });
  }
});

// Add New User (Normal User, Admin, or Store Owner without a store)
app.post('/api/admin/users', verifyToken, requireRole(['admin']), validateFields, async (req, res) => {
  const { name, email, password, address, role } = req.body;
  try {
    if (!role || !['admin', 'user', 'store_owner'].includes(role)) {
      return res.status(400).json({ message: 'Please select a valid role (admin, user, store_owner).' });
    }

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email is already in use.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({ message: `Successfully created new user with role '${role}'.` });
  } catch (error) {
    console.error('Admin create user error:', error);
    res.status(500).json({ message: 'Failed to create user.' });
  }
});

// Add New Store (Creates both the Store and its Owner user atomically in a Transaction)
app.post('/api/admin/stores', verifyToken, requireRole(['admin']), validateFields, async (req, res) => {
  const { name, email, address, password } = req.body;
  const pool = db.getPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // 1. Check if email is already used in users table
    const [existingUser] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      await conn.rollback();
      return res.status(400).json({ message: 'Email is already registered for a store or user.' });
    }

    // 2. Create the Store Owner user
    const hashedPassword = await bcrypt.hash(password, 10);
    const [userResult] = await conn.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, 'store_owner']
    );
    const ownerId = userResult.insertId;

    // 3. Create the Store record
    await conn.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, ownerId]
    );

    await conn.commit();
    res.status(201).json({ message: 'Store and Store Owner account created successfully.' });
  } catch (error) {
    await conn.rollback();
    console.error('Admin create store error:', error);
    res.status(500).json({ message: 'Failed to create store and owner account.' });
  } finally {
    conn.release();
  }
});

// Get List of Users (Filterable and Sortable)
app.get('/api/admin/users', verifyToken, requireRole(['admin']), async (req, res) => {
  const { name, email, address, role, sortBy, sortOrder } = req.query;

  try {
    let queryStr = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
             COALESCE(avg_rating.avg_r, 0) AS rating
      FROM users u
      LEFT JOIN stores s ON u.id = s.owner_id
      LEFT JOIN (
        SELECT store_id, AVG(rating) AS avg_r FROM ratings GROUP BY store_id
      ) avg_rating ON s.id = avg_rating.store_id
      WHERE 1=1
    `;
    const params = [];

    if (name) {
      queryStr += ' AND u.name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      queryStr += ' AND u.email LIKE ?';
      params.push(`%${email}%`);
    }
    if (address) {
      queryStr += ' AND u.address LIKE ?';
      params.push(`%${address}%`);
    }
    if (role) {
      queryStr += ' AND u.role = ?';
      params.push(role);
    }

    // Direct sorting columns mapping for security
    const allowedSortFields = {
      name: 'u.name',
      email: 'u.email',
      address: 'u.address',
      role: 'u.role',
      rating: 'rating',
      created_at: 'u.created_at'
    };

    const sortField = allowedSortFields[sortBy] || 'u.name';
    const direction = sortOrder && sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    queryStr += ` ORDER BY ${sortField} ${direction}`;

    const [users] = await db.query(queryStr, params);
    res.json(users);
  } catch (error) {
    console.error('Admin users list error:', error);
    res.status(500).json({ message: 'Failed to retrieve users list.' });
  }
});

// Get List of Stores (Filterable and Sortable)
app.get('/api/admin/stores', verifyToken, requireRole(['admin']), async (req, res) => {
  const { name, email, address, sortBy, sortOrder } = req.query;

  try {
    let queryStr = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) AS rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];

    if (name) {
      queryStr += ' AND s.name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      queryStr += ' AND s.email LIKE ?';
      params.push(`%${email}%`);
    }
    if (address) {
      queryStr += ' AND s.address LIKE ?';
      params.push(`%${address}%`);
    }

    queryStr += ' GROUP BY s.id';

    const allowedSortFields = {
      name: 's.name',
      email: 's.email',
      address: 's.address',
      rating: 'rating',
      created_at: 's.created_at'
    };

    const sortField = allowedSortFields[sortBy] || 's.name';
    const direction = sortOrder && sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    queryStr += ` ORDER BY ${sortField} ${direction}`;

    const [stores] = await db.query(queryStr, params);
    res.json(stores);
  } catch (error) {
    console.error('Admin stores list error:', error);
    res.status(500).json({ message: 'Failed to retrieve stores list.' });
  }
});

// ----------------------------------------------------
// NORMAL USER ROUTES
// ----------------------------------------------------

// Get Stores with Ratings for a Normal User
app.post('/api/user/stores', verifyToken, requireRole(['user']), async (req, res) => {
  const { searchName, searchAddress } = req.body;
  const userId = req.user.id;

  try {
    let queryStr = `
      SELECT s.id, s.name, s.address, s.email,
             COALESCE(avg_rating.avg_r, 0) AS overallRating,
             COALESCE(user_rating.rating, 0) AS userRating
      FROM stores s
      LEFT JOIN (
        SELECT store_id, AVG(rating) AS avg_r FROM ratings GROUP BY store_id
      ) avg_rating ON s.id = avg_rating.store_id
      LEFT JOIN (
        SELECT store_id, rating FROM ratings WHERE user_id = ?
      ) user_rating ON s.id = user_rating.store_id
      WHERE 1=1
    `;
    const params = [userId];

    if (searchName) {
      queryStr += ' AND s.name LIKE ?';
      params.push(`%${searchName}%`);
    }
    if (searchAddress) {
      queryStr += ' AND s.address LIKE ?';
      params.push(`%${searchAddress}%`);
    }

    queryStr += ' ORDER BY s.name ASC';

    const [stores] = await db.query(queryStr, params);
    res.json(stores);
  } catch (error) {
    console.error('User stores list error:', error);
    res.status(500).json({ message: 'Failed to fetch stores.' });
  }
});

// Submit / Modify Store Rating
app.post('/api/user/ratings', verifyToken, requireRole(['user']), async (req, res) => {
  const { storeId, rating } = req.body;
  const userId = req.user.id;

  try {
    if (!storeId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Please provide a valid store ID and rating between 1 and 5.' });
    }

    // Insert or update rating
    await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
      [userId, storeId, rating]
    );

    res.json({ message: 'Rating submitted successfully.' });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Failed to submit rating.' });
  }
});

// ----------------------------------------------------
// STORE OWNER ROUTES
// ----------------------------------------------------

// Get Dashboard Data for a Store Owner
app.get('/api/owner/dashboard', verifyToken, requireRole(['store_owner']), async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Get store details
    const [stores] = await db.query('SELECT * FROM stores WHERE owner_id = ?', [userId]);
    if (stores.length === 0) {
      return res.status(404).json({ message: 'Store not found for this account.' });
    }
    const store = stores[0];

    // 2. Get average rating
    const [[{ averageRating }]] = await db.query(
      'SELECT COALESCE(AVG(rating), 0) AS averageRating FROM ratings WHERE store_id = ?',
      [store.id]
    );

    // 3. Get list of reviewers
    const [reviewers] = await db.query(
      `SELECT u.name, u.email, u.address, r.rating, r.created_at 
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.json({
      storeName: store.name,
      storeAddress: store.address,
      storeEmail: store.email,
      averageRating: parseFloat(Number(averageRating).toFixed(1)),
      reviewers
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ message: 'Failed to retrieve store details.' });
  }
});

// ----------------------------------------------------
// START SERVER
// ----------------------------------------------------
const PORT = process.env.PORT || 5000;

db.initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Backend startup failed due to database error:', err);
    process.exit(1);
  });
