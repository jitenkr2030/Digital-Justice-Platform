// Module 18: E-Discovery & Document Intelligence
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');

const upload = multer({ dest: 'uploads/documents/' });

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

router.post('/upload', auth, upload.single('document'), async (req, res) => {
  const docData = {
    docId: `DOC-${Date.now()}`,
    filename: req.file.filename,
    originalName: req.file.originalname,
    uploadedBy: req.user.name,
    uploadedAt: new Date(),
    status: 'PROCESSED'
  };
  res.json({ success: true, document: docData });
});

router.post('/analyze', auth, async (req, res) => {
  const analysis = {
    analysisId: `DOC-${Date.now()}`,
    ...req.body,
    keyEntities: ['Names', 'Dates', 'Locations', 'Monetary amounts'],
    sentiment: 'NEUTRAL',
    relevance: 0.89,
    extractedData: {
      parties: ['Plaintiff ABC', 'Defendant XYZ'],
      amounts: ['$10,000'],
      dates: ['2025-11-15']
    }
  };
  res.json({ success: true, analysis });
});

router.get('/search', auth, async (req, res) => {
  const documents = [
    { docId: 'DOC-001', name: 'Charge Sheet', type: 'POLICE', relevance: 0.95 },
    { docId: 'DOC-002', name: 'Evidence Report', type: 'FORENSIC', relevance: 0.87 }
  ];
  res.json({ success: true, documents });
});

module.exports = router;