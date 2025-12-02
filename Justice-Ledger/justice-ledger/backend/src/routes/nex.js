// Module 15: National Evidence Exchange (NEX)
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

router.post('/share-evidence', auth, async (req, res) => {
  const shareData = {
    shareId: `NEX-${Date.now()}`,
    ...req.body,
    sharedBy: req.user.name,
    sharedAt: new Date(),
    status: 'SHARED'
  };
  res.json({ success: true, share: shareData });
});

router.get('/received', auth, async (req, res) => {
  const evidence = [
    { evidenceId: 'EVID-001', fromAgency: 'Mumbai Police', type: 'DNA Sample', receivedAt: '2025-11-20' },
    { evidenceId: 'EVID-002', fromAgency: 'Delhi Police', type: 'Fingerprint', receivedAt: '2025-11-21' }
  ];
  res.json({ success: true, evidence });
});

router.post('/request-evidence', auth, async (req, res) => {
  const requestData = {
    requestId: `REQ-${Date.now()}`,
    ...req.body,
    requestedBy: req.user.name,
    requestedAt: new Date(),
    status: 'PENDING'
  };
  res.json({ success: true, request: requestData });
});

module.exports = router;