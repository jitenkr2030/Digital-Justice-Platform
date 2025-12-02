// Module 10: Prison Transfer Ledger
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');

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

router.post('/transfer', auth, [
  body('prisonerId').notEmpty(),
  body('fromPrison').notEmpty(),
  body('toPrison').notEmpty(),
  body('transferReason').notEmpty(),
  body('scheduledDate').isISO8601()
], async (req, res) => {
  const transferData = {
    ...req.body,
    transferId: `TRANS-${Date.now()}`,
    requestedBy: req.user.name,
    requestedAt: new Date(),
    status: 'PENDING'
  };
  res.json({ success: true, transfer: transferData });
});

router.get('/all', auth, async (req, res) => {
  const transfers = [
    { transferId: 'TRANS-001', prisonerId: 'PRIS-001', status: 'APPROVED', scheduledDate: '2025-11-25' },
    { transferId: 'TRANS-002', prisonerId: 'PRIS-002', status: 'PENDING', scheduledDate: '2025-11-26' }
  ];
  res.json({ success: true, transfers });
});

router.put('/:transferId/approve', auth, async (req, res) => {
  const { transferId } = req.params;
  res.json({ success: true, message: 'Transfer approved', transferId, approvedBy: req.user.name });
});

module.exports = router;