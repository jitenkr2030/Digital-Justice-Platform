// Module 16: Judicial AI Copilot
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

router.post('/analyze-case', auth, async (req, res) => {
  const analysis = {
    analysisId: `AI-${Date.now()}`,
    caseId: req.body.caseId,
    legalSuggestions: ['Apply IPC 302', 'Consider witness credibility', 'Evaluate evidence chain'],
    riskAssessment: 'MEDIUM RISK',
    recommendedActions: ['Schedule witness interviews', 'Review forensic reports'],
    confidence: 0.87
  };
  res.json({ success: true, analysis });
});

router.get('/predictions/:caseId', auth, async (req, res) => {
  const predictions = {
    caseId: req.params.caseId,
    convictionProbability: 0.72,
    sentencingRange: '7-10 years',
    keyFactors: ['Strong evidence', 'Witness testimony', 'Confession'],
    similarCases: ['CASE-2023-001', 'CASE-2023-002']
  };
  res.json({ success: true, predictions });
});

router.post('/summarize-case', auth, async (req, res) => {
  const summary = {
    caseId: req.body.caseId,
    summary: 'Murder case with strong forensic evidence and witness testimony.',
    keyPoints: ['DNA match found', 'Witness identified suspect', 'Weapon recovered'],
    nextSteps: ['Final arguments', 'Verdict delivery'],
    estimatedDuration: '2-3 days'
  };
  res.json({ success: true, summary });
});

module.exports = router;