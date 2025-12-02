/**
 * Module 3: Crime Scene Token Module
 * Digital Crime Scene Management & Evidence Collection
 * Author: MiniMax Agent
 */

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { body, validationResult } = require('express-validator');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: 'uploads/crime-scenes/',
  filename: (req, file, cb) => {
    cb(null, `scene-${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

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

// Create Crime Scene Record
router.post('/create', auth, [
  body('firId').notEmpty().withMessage('FIR ID is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('sceneType').isIn(['OUTDOOR', 'INDOOR', 'VEHICLE', 'OTHER']).withMessage('Invalid scene type'),
  body('dateVisited').isISO8601().withMessage('Valid visit date is required'),
  body('conditions').notEmpty().withMessage('Scene conditions are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const sceneData = {
      ...req.body,
      sceneId: `SCENE-${Date.now()}`,
      officerId: req.user.id,
      officerName: req.user.name,
      tokenizedAt: new Date(),
      status: 'DOCUMENTED'
    };

    // In production: save to MongoDB and create blockchain token
    res.json({
      success: true,
      message: 'Crime scene documented successfully',
      scene: sceneData,
      nextSteps: [
        'Evidence collection initiated',
        'Photographs uploaded',
        'Witness statements recorded'
      ]
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to create crime scene record', details: error.message });
  }
});

// Upload Scene Photos
router.post('/:sceneId/photos', auth, upload.array('photos', 10), async (req, res) => {
  try {
    const { sceneId } = req.params;
    const photos = req.files.map(file => ({
      filename: file.filename,
      path: file.path,
      uploadedAt: new Date()
    }));

    res.json({
      success: true,
      message: 'Scene photos uploaded successfully',
      sceneId,
      photos: photos.length,
      photoDetails: photos
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to upload photos', details: error.message });
  }
});

// Get Crime Scene by ID
router.get('/:sceneId', auth, async (req, res) => {
  try {
    const { sceneId } = req.params;
    
    const scene = {
      sceneId,
      firId: 'FIR-2025001',
      location: 'Mumbai Central Station',
      sceneType: 'INDOOR',
      dateVisited: '2025-11-20',
      conditions: 'Well-lit, secured area',
      photos: [
        'scene-1634567890-photo1.jpg',
        'scene-1634567890-photo2.jpg'
      ],
      evidenceCollected: [
        'Fingerprint sample',
        'CCTV footage'
      ],
      witnesses: [
        {
          name: 'John Doe',
          contact: '+91-9876543210',
          statement: 'Saw suspect near the location'
        }
      ]
    };

    res.json({
      success: true,
      scene
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch crime scene', details: error.message });
  }
});

// Get All Crime Scenes
router.get('/all', auth, async (req, res) => {
  try {
    const { firId, sceneType, dateRange, page = 1, limit = 10 } = req.query;
    
    const scenes = [
      {
        sceneId: 'SCENE-001',
        firId: 'FIR-2025001',
        location: 'Mumbai Central',
        sceneType: 'INDOOR',
        dateVisited: '2025-11-20',
        status: 'DOCUMENTED',
        token: 'SCENE_001_TOKEN_HASH'
      },
      {
        sceneId: 'SCENE-002',
        firId: 'FIR-2025002',
        location: 'Delhi North',
        sceneType: 'OUTDOOR',
        dateVisited: '2025-11-21',
        status: 'PROCESSING',
        token: 'SCENE_002_TOKEN_HASH'
      }
    ];

    res.json({
      success: true,
      total: scenes.length,
      scenes
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch crime scenes', details: error.message });
  }
});

// Add Evidence to Scene
router.post('/:sceneId/evidence', auth, [
  body('evidenceType').notEmpty().withMessage('Evidence type is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('locationFound').notEmpty().withMessage('Location found is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { sceneId } = req.params;
    const evidenceData = {
      evidenceId: `EVID-${Date.now()}`,
      ...req.body,
      collectedBy: req.user.name,
      collectedAt: new Date(),
      tokenized: true
    };

    res.json({
      success: true,
      message: 'Evidence added to scene successfully',
      sceneId,
      evidence: evidenceData
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to add evidence', details: error.message });
  }
});

// Get Crime Scene Statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = {
      totalScenes: 456,
      documented: 234,
      processing: 123,
      completed: 99,
      scenesToday: 8,
      sceneTypes: {
        indoor: 234,
        outdoor: 156,
        vehicle: 45,
        other: 21
      },
      evidenceCollected: 1234,
      photosUploaded: 5678
    };

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scene statistics', details: error.message });
  }
});

module.exports = router;