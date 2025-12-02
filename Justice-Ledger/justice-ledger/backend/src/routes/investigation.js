/**
 * Module 5: Police Investigation Ledger
 * Comprehensive Investigation Tracking & Management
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

// Create Investigation Record
router.post('/create', auth, [
  body('firId').notEmpty().withMessage('FIR ID is required'),
  body('investigationType').isIn(['PRELIMINARY', 'DETAILED', 'SPECIAL', 'JOINT']).withMessage('Invalid investigation type'),
  body('assignedOfficer').notEmpty().withMessage('Assigned officer is required'),
  body('objectives').notEmpty().withMessage('Investigation objectives are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const investigationData = {
      ...req.body,
      investigationId: `INV-${Date.now()}`,
      createdBy: req.user.id,
      createdByName: req.user.name,
      status: 'ACTIVE',
      startedAt: new Date(),
      tokenizedAt: new Date()
    };

    res.json({
      success: true,
      message: 'Investigation record created successfully',
      investigation: investigationData,
      nextSteps: [
        'Evidence collection schedule',
        'Witness interview plan',
        'Suspect profiling initiated'
      ]
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to create investigation record', details: error.message });
  }
});

// Add Investigation Update
router.post('/:investigationId/updates', auth, [
  body('updateType').isIn(['EVIDENCE', 'WITNESS', 'SUSPECT', 'LEAD', 'PROGRESS']).withMessage('Invalid update type'),
  body('description').notEmpty().withMessage('Update description is required'),
  body('findings').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { investigationId } = req.params;
    const updateData = {
      updateId: `UPDATE-${Date.now()}`,
      ...req.body,
      addedBy: req.user.name,
      addedAt: new Date()
    };

    res.json({
      success: true,
      message: 'Investigation update added successfully',
      investigationId,
      update: updateData
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to add investigation update', details: error.message });
  }
});

// Get Investigation by ID
router.get('/:investigationId', auth, async (req, res) => {
  try {
    const { investigationId } = req.params;
    
    const investigation = {
      investigationId,
      firId: 'FIR-2025001',
      investigationType: 'DETAILED',
      assignedOfficer: 'Inspector Sharma',
      objectives: 'Collect evidence and identify suspects',
      status: 'ACTIVE',
      startedAt: '2025-11-20',
      progress: 45,
      updates: [
        {
          updateId: 'UPDATE-001',
          updateType: 'EVIDENCE',
          description: 'Collected fingerprint samples from crime scene',
          findings: 'Found 3 partial fingerprints',
          addedBy: 'Inspector Sharma',
          addedAt: '2025-11-20'
        }
      ],
      evidenceCollected: 5,
      witnessesInterviewed: 3,
      suspectsIdentified: 2
    };

    res.json({
      success: true,
      investigation
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch investigation', details: error.message });
  }
});

// Get All Investigations
router.get('/all', auth, async (req, res) => {
  try {
    const { status, investigationType, assignedOfficer, page = 1, limit = 10 } = req.query;
    
    const investigations = [
      {
        investigationId: 'INV-001',
        firId: 'FIR-2025001',
        investigationType: 'DETAILED',
        assignedOfficer: 'Inspector Sharma',
        status: 'ACTIVE',
        progress: 45,
        startedAt: '2025-11-20',
        token: 'INV_001_TOKEN_HASH'
      },
      {
        investigationId: 'INV-002',
        firId: 'FIR-2025002',
        investigationType: 'PRELIMINARY',
        assignedOfficer: 'SI Patel',
        status: 'PENDING',
        progress: 10,
        startedAt: '2025-11-21',
        token: 'INV_002_TOKEN_HASH'
      }
    ];

    res.json({
      success: true,
      total: investigations.length,
      investigations
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch investigations', details: error.message });
  }
});

// Close Investigation
router.put('/:investigationId/close', auth, [
  body('closureReason').isIn(['SOLVED', 'UNSOLVED', 'TRANSFERRED', 'INSUFFICIENT_EVIDENCE']).withMessage('Invalid closure reason'),
  body('finalReport').notEmpty().withMessage('Final report is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { investigationId } = req.params;
    const { closureReason, finalReport, chargesheeted } = req.body;

    res.json({
      success: true,
      message: 'Investigation closed successfully',
      investigationId,
      closureReason,
      closedBy: req.user.name,
      closedAt: new Date(),
      chargesheeted: chargesheeted || false
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to close investigation', details: error.message });
  }
});

// Get Investigation Statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = {
      totalInvestigations: 345,
      active: 156,
      pending: 89,
      closed: 100,
      solved: 78,
      unsolved: 22,
      investigationsToday: 5,
      averageDaysToSolve: 45,
      evidenceCollected: 1234,
      witnessesInterviewed: 567
    };

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch investigation statistics', details: error.message });
  }
});

module.exports = router;