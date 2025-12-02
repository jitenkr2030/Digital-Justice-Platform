// Module 9: Digital Warrant System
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

router.post('/create', auth, [
  body('warrantType').isIn(['ARREST', 'SEARCH', 'SEIZURE', 'SURVEILLANCE', 'BANK']),
  body('caseId').notEmpty(),
  body('targetName').notEmpty(),
  body('issuedBy').notEmpty(),
  body('validUntil').isISO8601()
], async (req, res) => {
  const warrantData = {
    ...req.body,
    warrantId: `WARR-${Date.now()}`,
    issuedBy: req.user.name,
    issuedAt: new Date(),
    status: 'ACTIVE'
  };
  res.json({ success: true, warrant: warrantData });
});

router.get('/all', auth, async (req, res) => {
  const warrants = [
    { warrantId: 'WARR-001', warrantType: 'ARREST', targetName: 'John Doe', status: 'ACTIVE' },
    { warrantId: 'WARR-002', warrantType: 'SEARCH', targetName: 'Property ABC', status: 'EXECUTED' }
  ];
  res.json({ success: true, warrants });
});

router.put('/:warrantId/execute', auth, async (req, res) => {
  const { warrantId } = req.params;
  res.json({ success: true, message: 'Warrant executed', warrantId, executedBy: req.user.name });
});

module.exports = router;