// Authentication Routes
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');

router.post('/login', [
  body('email').isEmail(),
  body('password').isLength({ min: 6 })
], async (req, res) => {
  try {
    // In production, this would verify against MongoDB
    const user = {
      id: 'USR-001',
      email: req.body.email,
      role: 'POLICE_OFFICER',
      name: 'Inspector Sharma',
      stationId: 'STN-001'
    };

    const token = jwt.sign(user, process.env.JWT_SECRET || 'default-secret', { expiresIn: '24h' });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

router.post('/register', [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['POLICE', 'JUDGE', 'LAWYER', 'FORENSIC', 'PRISON', 'CITIZEN'])
], async (req, res) => {
  const userData = {
    id: `USR-${Date.now()}`,
    ...req.body,
    registeredAt: new Date(),
    status: 'ACTIVE'
  };

  res.json({
    success: true,
    message: 'User registered successfully',
    user: userData
  });
});

router.get('/verify-token', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret');
    res.json({ success: true, user: decoded });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;