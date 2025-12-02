// Module 6: Court Proceedings Ledger
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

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
  body('caseId').notEmpty(),
  body('hearingType').isIn(['FIRST', 'INTERIM', 'FINAL', 'MENTIONING']),
  body('hearingDate').isISO8601(),
  body('judgeName').notEmpty()
], async (req, res) => {
  try {
    const proceedingData = {
      ...req.body,
      proceedingId: `PROC-${Date.now()}`,
      createdBy: req.user.name,
      createdAt: new Date(),
      status: 'SCHEDULED'
    };
    
    res.json({ success: true, proceeding: proceedingData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/all', auth, async (req, res) => {
  const proceedings = [
    { proceedingId: 'PROC-001', caseId: 'CASE-001', hearingType: 'FIRST', status: 'COMPLETED' },
    { proceedingId: 'PROC-002', caseId: 'CASE-002', hearingType: 'FINAL', status: 'SCHEDULED' }
  ];
  res.json({ success: true, proceedings });
});

module.exports = router;