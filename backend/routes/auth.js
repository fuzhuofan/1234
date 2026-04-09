const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const memoryStorage = require('../config/memoryStorage');
const { auth } = require('../middleware/auth');

// Initialize with default admin if empty
const initUsers = () => {
  const users = memoryStorage.getAllUsers();
  if (users.length === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    const defaultAdmin = {
      id: "usr_admin",
      username: "admin",
      password: hashedPassword, 
      role: "admin",
      email: "admin@lingxiu.finance",
      created_at: new Date().toISOString()
    };
    memoryStorage.createUser(defaultAdmin);
  }
};

// @route   POST /api/auth/login
// @desc    Authenticate user and get token
// @access  Public
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    initUsers();
    
    // Check if user exists
    let user = memoryStorage.getUserByUsername(username);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Create payload
    const payload = {
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email
      }
    };
    
    // Sign token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user.id,
            username: user.username,
            role: user.role,
            email: user.email,
            created_at: user.created_at
          }
        });
      }
    );
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  const { username, password, email } = req.body;
  
  try {
    initUsers();
    
    // Check if user already exists
    let user = memoryStorage.getUserByUsername(username);
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create new user
    user = {
      id: `usr_${Date.now()}`,
      username,
      password: hashedPassword,
      email,
      role: 'user',
      created_at: new Date().toISOString()
    };
    
    memoryStorage.createUser(user);
    
    // Create payload
    const payload = {
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email
      }
    };
    
    // Sign token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user.id,
            username: user.username,
            role: user.role,
            email: user.email,
            created_at: user.created_at
          }
        });
      }
    );
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = memoryStorage.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // Remove password from response
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', auth, async (req, res) => {
  try {
    const users = memoryStorage.getAllUsers();
    // Remove passwords from response
    const safeUsers = users.map(({ password, ...user }) => user);
    res.json(safeUsers);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/auth/users/:id
// @desc    Delete a user
// @access  Private (Admin only)
router.delete('/users/:id', auth, async (req, res) => {
  try {
    const success = memoryStorage.deleteUser(req.params.id);
    if (success) {
      res.json({ message: 'User deleted successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;