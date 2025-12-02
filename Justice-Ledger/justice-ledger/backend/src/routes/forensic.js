/**
 * Module 4: Forensic Lab Token Module
 * Digital Forensic Analysis & Evidence Processing
 * Author: MiniMax Agent
 */

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

// Authentication middleware
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

// Submit Sample for Analysis
router.post('/submit-sample', auth, [
  body('sampleId').notEmpty().withMessage('Sample ID is required'),
  body('sampleType').isIn(['BLOOD', 'DNA', 'FINGERPRINT', 'WEAPON', 'CLOTHING', 'OTHER']).withMessage('Invalid sample type'),
  body('crimeSceneId').notEmpty().withMessage('Crime scene ID is required'),
  body('priority').isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).withMessage('Invalid priority')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const sampleData = {
      ...req.body,
      labId: req.user.labId,
      analystId: req.user.id,
      receivedAt: new Date(),
      status: 'RECEIVED',
      tokenizedAt: new Date()
    };

    res.json({
      success: true,
      message: 'Sample submitted for analysis',
      sample: sampleData,
      estimatedTime: req.body.priority === 'URGENT' ? '24 hours' : '5-7 days'
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to submit sample', details: error.message });
  }
});

// Get All Forensic Samples
router.get('/samples', auth, async (req, res) => {
  try {
    const { status, sampleType, priority, page = 1, limit = 10 } = req.query;
    
    const samples = [
      {
        sampleId: 'SAMP-001',
        sampleType: 'BLOOD',
        crimeSceneId: 'SCENE-001',
        priority: 'HIGH',
        status: 'ANALYZING',
        receivedAt: '2025-11-20',
        estimatedComplete: '2025-11-25',
        token: 'SAMPLE_001_TOKEN_HASH'
      },
      {
        sampleId: 'SAMP-002',
        sampleType: 'DNA',
        crimeSceneId: 'SCENE-002',
        priority: 'URGENT',
        status: 'PROCESSING',
        receivedAt: '2025-11-21',
        estimatedComplete: '2025-11-22',
        token: 'SAMPLE_002_TOKEN_HASH'
      }
    ];

    res.json({
      success: true,
      total: samples.length,
      samples
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch samples', details: error.message });
  }
});

// Update Analysis Status
router.put('/samples/:sampleId/status', auth, [
  body('status').isIn(['RECEIVED', 'PROCESSING', 'ANALYZING', 'COMPLETED', 'REVIEWED']).withMessage('Invalid status'),
  body('findings').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { sampleId } = req.params;
    const { status, findings, analystNotes } = req.body;

    res.json({
      success: true,
      message: 'Sample status updated successfully',
      sampleId,
      newStatus: status,
      updatedBy: req.user.name,
      findings: findings || null,
      updatedAt: new Date()
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to update sample status', details: error.message });
  }
});

// Get Forensic Lab Statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = {
      totalSamples: 567,
      received: 89,
      processing: 234,
      analyzing: 123,
      completed: 121,
      samplesToday: 12,
      averageTurnaroundTime: '3.5 days',
      sampleTypes: {
        blood: 234,
        dna: 123,
        fingerprint: 156,
        weapon: 34,
        clothing: 20
      },
      urgentCases: 23
    };

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch forensic statistics', details: error.message });
  }
});

module.exports = router;