// Module 20: National Justice Analytics Dashboard
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Access denied' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.get('/overview', auth, async (req, res) => {
  const analytics = {
    totalCases: 15678,
    activeCases: 3456,
    resolvedCases: 12222,
    averageResolutionTime: '45 days',
    successRate: 0.87,
    crimeTrends: {
      theft: -5,
      fraud: +12,
      assault: -3,
      murder: +2
    }
  };
  res.json({ success: true, analytics });
});

router.get('/performance-metrics', auth, async (req, res) => {
  const metrics = {
    courts: {
      total: 2450,
      active: 2380,
      efficiency: 0.89
    },
    police: {
      stations: 15000,
      officers: 2500000,
      responseTime: '12 minutes'
    },
    prisons: {
      facilities: 1250,
      occupancy: 0.78,
      rehabilitation: 0.65
    }
  };
  res.json({ success: true, metrics });
});

router.get('/real-time-dashboard', auth, async (req, res) => {
  const dashboard = {
    timestamp: new Date(),
    activeUsers: 1250,
    casesToday: 145,
    hearingsScheduled: 234,
    systemHealth: 'EXCELLENT',
    uptime: '99.9%'
  };
  res.json({ success: true, dashboard });
});

module.exports = router;