/**
 * Module 2: Police FIR & Case Tokenization
 * First Information Report Management System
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

// Create New FIR
router.post('/create', auth, [
  body('complainantName').notEmpty().withMessage('Complainant name is required'),
  body('incidentDate').isISO8601().withMessage('Valid incident date is required'),
  body('incidentDescription').notEmpty().withMessage('Incident description is required'),
  body('crimeType').notEmpty().withMessage('Crime type is required'),
  body('location').notEmpty().withMessage('Location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const firData = {
      ...req.body,
      firId: `FIR-${Date.now()}`,
      officerId: req.user.id,
      officerName: req.user.name,
      stationId: req.user.stationId,
      status: 'PENDING',
      tokenizedAt: new Date()
    };

    // In production, this would save to MongoDB and create blockchain token
    // const fir = new Fir(firData);
    // await fir.save();
    // const blockchainToken = await blockchainService.createFIRToken(firData);

    res.json({
      success: true,
      message: 'FIR created successfully',
      fir: firData,
      // blockchainToken,
      nextSteps: [
        'Case assigned to investigating officer',
        'Evidence collection initiated',
        'Witness statements to be recorded'
      ]
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to create FIR', details: error.message });
  }
});

// Get All FIRs
router.get('/all', auth, async (req, res) => {
  try {
    const { status, crimeType, dateRange, page = 1, limit = 10 } = req.query;
    
    // In production, this would query MongoDB with filters
    const firs = [
      {
        firId: 'FIR-2025001',
        complainantName: 'Rajesh Kumar',
        incidentDate: '2025-11-20',
        crimeType: 'Theft',
        status: 'UNDER_INVESTIGATION',
        location: 'Mumbai Central',
        token: 'EVID_001_TOKEN_HASH'
      },
      {
        firId: 'FIR-2025002',
        complainantName: 'Priya Sharma',
        incidentDate: '2025-11-21',
        crimeType: 'Fraud',
        status: 'PENDING',
        location: 'Delhi North',
        token: 'EVID_002_TOKEN_HASH'
      }
    ];

    res.json({
      success: true,
      total: firs.length,
      page: parseInt(page),
      limit: parseInt(limit),
      firs
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch FIRs', details: error.message });
  }
});

// Get FIR by ID
router.get('/:firId', auth, async (req, res) => {
  try {
    const { firId } = req.params;
    
    // In production, this would query MongoDB
    const fir = {
      firId,
      complainantName: 'Rajesh Kumar',
      incidentDate: '2025-11-20',
      crimeType: 'Theft',
      status: 'UNDER_INVESTIGATION',
      location: 'Mumbai Central',
      tokenizedAt: new Date(),
      // blockchain hash would be retrieved here
    };

    if (!fir) {
      return res.status(404).json({ error: 'FIR not found' });
    }

    res.json({
      success: true,
      fir
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch FIR', details: error.message });
  }
});

// Update FIR Status
router.put('/:firId/status', auth, [
  body('status').isIn(['PENDING', 'UNDER_INVESTIGATION', 'CHARGESHEET_FILED', 'CLOSED']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { firId } = req.params;
    const { status, remarks } = req.body;

    // In production, this would update MongoDB and blockchain
    res.json({
      success: true,
      message: 'FIR status updated successfully',
      firId,
      newStatus: status,
      updatedBy: req.user.name,
      updatedAt: new Date()
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to update FIR status', details: error.message });
  }
});

// Get FIR Statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    // In production, this would aggregate data from MongoDB
    const stats = {
      totalFIRs: 1247,
      pending: 234,
      underInvestigation: 456,
      chargesheetFiled: 389,
      closed: 168,
      today'sFIRs: 12,
      crimeTypes: {
        theft: 234,
        fraud: 189,
        assault: 156,
        robbery: 123,
        other: 545
      }
    };

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch FIR statistics', details: error.message });
  }
});

module.exports = router;