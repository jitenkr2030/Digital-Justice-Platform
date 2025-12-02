// Module 7: Lawyer Access Portal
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

router.get('/cases', auth, async (req, res) => {
  const cases = [
    { caseId: 'CASE-001', clientName: 'Rajesh Kumar', status: 'ACTIVE', nextHearing: '2025-11-25' },
    { caseId: 'CASE-002', clientName: 'Priya Sharma', status: 'PENDING', nextHearing: '2025-11-26' }
  ];
  res.json({ success: true, cases });
});

router.get('/cases/:caseId/documents', auth, async (req, res) => {
  const documents = [
    { docId: 'DOC-001', name: 'Charge Sheet', type: 'POLICE', uploadedAt: '2025-11-20' },
    { docId: 'DOC-002', name: 'Evidence List', type: 'FORENSIC', uploadedAt: '2025-11-21' }
  ];
  res.json({ success: true, documents });
});

router.post('/cases/:caseId/notes', auth, [
  body('note').notEmpty(),
  body('visibility').isIn(['PRIVATE', 'TEAM', 'CLIENT'])
], async (req, res) => {
  const noteData = {
    noteId: `NOTE-${Date.now()}`,
    ...req.body,
    addedBy: req.user.name,
    addedAt: new Date()
  };
  res.json({ success: true, note: noteData });
});

module.exports = router;