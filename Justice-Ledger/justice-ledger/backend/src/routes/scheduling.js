// Module 17: Court Scheduling & AI Traffic System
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

router.post('/schedule-hearing', auth, async (req, res) => {
  const scheduleData = {
    hearingId: `HEAR-${Date.now()}`,
    ...req.body,
    scheduledBy: req.user.name,
    scheduledAt: new Date(),
    status: 'CONFIRMED',
    aiOptimized: true
  };
  res.json({ success: true, schedule: scheduleData });
});

router.get('/calendar/:courtId', auth, async (req, res) => {
  const calendar = [
    { hearingId: 'HEAR-001', caseId: 'CASE-001', time: '10:00 AM', judge: 'Justice Sharma', status: 'CONFIRMED' },
    { hearingId: 'HEAR-002', caseId: 'CASE-002', time: '11:30 AM', judge: 'Justice Patel', status: 'PENDING' }
  ];
  res.json({ success: true, calendar });
});

router.get('/ai-optimization/:date', auth, async (req, res) => {
  const optimization = {
    date: req.params.date,
    totalCases: 25,
    optimizedSchedule: true,
    aiRecommendations: ['Merge similar cases', 'Allocate extra time for complex matters'],
    efficiency: 0.85
  };
  res.json({ success: true, optimization });
});

module.exports = router;