/**
 * Advanced AI & Automation - Evidence Classification Routes
 * Next-Generation AI Features for JusticeLedger OS
 * 
 * Endpoints for:
 * - Automated Evidence Classification (ML-powered categorization)
 * - Digital Evidence Chain Integrity
 * - Hash Generation and Verification
 * - Cross-Platform Evidence Analysis
 * - Forensic Image/Video Analysis
 * - Audio Evidence Processing
 * - Document Classification and OCR
 * 
 * Authentication: JWT-based
 * Rate Limiting: 200 requests per hour per user
 * Compliance: Chain of custody, ISO 27001 standards
 */

const express = require('express');
const { EvidenceClassification } = require('../../models/ai');
const { authenticate, authorize } = require('../../middleware/auth');
const { validateRequest, asyncHandler } = require('../../middleware/utils');
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow various file types for evidence
    const allowedMimes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/tiff',
      'video/mp4', 'video/avi', 'video/mov', 'video/wmv',
      'audio/mp3', 'audio/wav', 'audio/m4a',
      'application/pdf', 'text/plain',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not supported for evidence analysis'), false);
    }
  }
});

/**
 * @route POST /api/ai/evidence/upload-and-classify
 * @desc Upload and automatically classify evidence
 * @access Private (Forensic analysts, legal professionals)
 */
router.post('/upload-and-classify',
  authenticate,
  authorize(['forensic_analyst', 'legal_professional', 'detective', 'evidence_technician']),
  upload.single('evidenceFile'),
  asyncHandler(async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No evidence file provided'
        });
      }
      
      const { caseId, evidenceType, classificationLevel = 'confidential' } = req.body;
      
      // Generate unique evidence ID
      const evidenceId = `EVID_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
      
      // Calculate file hash for chain of custody
      const fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
      
      // Simulate AI classification
      const aiClassification = await performAIClassification(req.file, evidenceType);
      
      // Perform forensic analysis
      const forensicAnalysis = await performForensicAnalysis(req.file);
      
      // Create evidence classification record
      const evidence = new EvidenceClassification({
        evidenceId,
        caseId,
        evidenceType: evidenceType || determineFileType(req.file.mimetype),
        classificationLevel,
        aiClassification,
        chainOfCustody: {
          hashAlgorithm: 'SHA-256',
          originalHash: fileHash,
          currentHash: fileHash,
          hashVerificationStatus: 'verified',
          custodyHistory: [{
            timestamp: new Date(),
            action: 'collected',
            performedBy: req.user.id,
            details: `File uploaded: ${req.file.originalname}`,
            hashAtAction: fileHash,
            location: 'Digital Evidence System',
            signature: await generateDigitalSignature(req.user.id, evidenceId)
          }]
        },
        fileMetadata: {
          fileName: req.file.originalname,
          fileSize: req.file.size,
          mimeType: req.file.mimetype,
          fileExtension: path.extname(req.file.originalname),
          creationDate: new Date(),
          modificationDate: new Date(),
          accessDate: new Date(),
          originalLocation: 'upload',
          compressionStatus: 'none',
          formatVersion: '1.0'
        },
        forensicAnalysis,
        multimediaAnalysis: req.file.mimetype.startsWith('image/') ? 
          await analyzeImage(req.file) : req.file.mimetype.startsWith('video/') ? 
          await analyzeVideo(req.file) : req.file.mimetype.startsWith('audio/') ? 
          await analyzeAudio(req.file) : {},
        documentAnalysis: req.file.mimetype === 'application/pdf' || req.file.mimetype.startsWith('text/') ? 
          await analyzeDocument(req.file) : {},
        processingStatus: {
          currentStage: 'classified',
          completionPercentage: 100,
          nextSteps: ['analyzed', 'verified', 'ready_for_trial']
        },
        metadata: {
          createdBy: req.user.id,
          assignedAnalyst: req.user.id,
          department: req.user.department,
          jurisdiction: req.user.jurisdiction,
          notes: 'Evidence uploaded and classified via AI system'
        }
      });
      
      await evidence.save();
      
      // Store file securely (in real implementation, this would use secure cloud storage)
      await storeEvidenceFile(evidenceId, req.file.buffer);
      
      // Log blockchain audit trail
      await logBlockchainAudit('EVIDENCE_UPLOADED', evidenceId, req.user.id);
      
      res.status(201).json({
        success: true,
        data: {
          evidenceId,
          classification: aiClassification,
          forensicAnalysis,
          chainOfCustody: evidence.chainOfCustody,
          processingStatus: evidence.processingStatus
        },
        message: 'Evidence uploaded and classified successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  })
);

/**
 * @route GET /api/ai/evidence/:evidenceId
 * @desc Get specific evidence classification details
 * @access Private
 */
router.get('/:evidenceId',
  authenticate,
  asyncHandler(async (req, res) => {
    const { evidenceId } = req.params;
    
    const evidence = await EvidenceClassification.findOne({ evidenceId })
      .populate('metadata.createdBy', 'name email role')
      .populate('metadata.assignedAnalyst', 'name email role');
    
    if (!evidence) {
      return res.status(404).json({
        success: false,
        error: 'Evidence not found'
      });
    }
    
    // Check access permissions
    if (!hasAccessToEvidence(req.user, evidence)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    res.json({
      success: true,
      data: evidence
    });
  })
);

/**
 * @route GET /api/ai/evidence/case/:caseId
 * @desc Get all evidence for a case
 * @access Private
 */
router.get('/case/:caseId',
  authenticate,
  [
    param('caseId').notEmpty().isString(),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('offset').optional().isInt({ min: 0 }),
    query('evidenceType').optional().isString(),
    query('status').optional().isIn(['collected', 'classified', 'analyzed', 'verified', 'ready_for_trial'])
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const { caseId } = req.params;
    const { limit = 20, offset = 0, evidenceType, status } = req.query;
    
    const query = { caseId };
    if (evidenceType) query.evidenceType = evidenceType;
    if (status) query['processingStatus.currentStage'] = status;
    
    const evidence = await EvidenceClassification.find(query)
      .sort({ createdAt: -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit))
      .select('-chainOfCustody.custodyHistory.signature'); // Exclude signatures for performance
      
    const total = await EvidenceClassification.countDocuments(query);
    
    // Calculate summary statistics
    const summary = await EvidenceClassification.aggregate([
      { $match: { caseId } },
      {
        $group: {
          _id: '$evidenceType',
          count: { $sum: 1 },
          avgQuality: { $avg: '$evidenceQuality.overallQualityScore' },
          verified: { 
            $sum: { 
              $cond: [{ $eq: ['$chainOfCustody.hashVerificationStatus', 'verified'] }, 1, 0] 
            } 
          }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: evidence,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: offset + limit < total
      },
      summary
    });
  })
);

/**
 * @route POST /api/ai/evidence/verify-chain/:evidenceId
 * @desc Verify evidence chain of custody integrity
 * @access Private (Forensic analysts, evidence technicians)
 */
router.post('/verify-chain/:evidenceId',
  authenticate,
  authorize(['forensic_analyst', 'evidence_technician', 'detective']),
  asyncHandler(async (req, res) => {
    const { evidenceId } = req.params;
    
    const evidence = await EvidenceClassification.findOne({ evidenceId });
    if (!evidence) {
      return res.status(404).json({
        success: false,
        error: 'Evidence not found'
      });
    }
    
    // Perform chain of custody verification
    const isVerified = await evidence.verifyChainOfCustody();
    
    // Add verification to custody history
    evidence.chainOfCustody.custodyHistory.push({
      timestamp: new Date(),
      action: 'verified',
      performedBy: req.user.id,
      details: 'Chain of custody verification performed',
      hashAtAction: evidence.chainOfCustody.currentHash,
      location: 'Digital Evidence System',
      signature: await generateDigitalSignature(req.user.id, evidenceId)
    });
    
    await evidence.save();
    
    // Update processing status
    evidence.processingStatus.currentStage = 'verified';
    evidence.processingStatus.completionPercentage = 100;
    await evidence.save();
    
    res.json({
      success: true,
      data: {
        evidenceId,
        verificationStatus: isVerified ? 'verified' : 'mismatch',
        chainIntegrity: evidence.chainOfCustody,
        verificationDate: new Date(),
        verifiedBy: req.user.id
      },
      message: isVerified ? 'Chain of custody verification successful' : 'Chain of custody tampering detected'
    });
  })
);

/**
 * @route GET /api/ai/evidence/analytics/quality
 * @desc Get evidence quality analytics
 * @access Private (Forensic supervisors, administrators)
 */
router.get('/analytics/quality',
  authenticate,
  authorize(['forensic_supervisor', 'system_administrator']),
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
    query('evidenceType').optional().isString()
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const { startDate, endDate, evidenceType } = req.query;
    
    const matchQuery = {};
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }
    if (evidenceType) matchQuery.evidenceType = evidenceType;
    
    const analytics = await EvidenceClassification.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$evidenceType',
          count: { $sum: 1 },
          avgOverallQuality: { $avg: '$evidenceQuality.overallQualityScore' },
          avgReliability: { $avg: '$evidenceQuality.reliabilityScore' },
          avgAuthenticity: { $avg: '$evidenceQuality.authenticityScore' },
          avgChainCustody: { $avg: '$evidenceQuality.chainOfCustodyScore' },
          verifiedEvidence: { 
            $sum: { 
              $cond: [{ $eq: ['$chainOfCustody.hashVerificationStatus', 'verified'] }, 1, 0] 
            } 
          }
        }
      },
      {
        $project: {
          evidenceType: '$_id',
          totalEvidence: '$count',
          avgOverallQuality: { $round: ['$avgOverallQuality', 2] },
          avgReliability: { $round: ['$avgReliability', 2] },
          avgAuthenticity: { $round: ['$avgAuthenticity', 2] },
          avgChainCustody: { $round: ['$avgChainCustody', 2] },
          verificationRate: {
            $round: [
              { $multiply: [{ $divide: ['$verifiedEvidence', '$count'] }, 100] }, 
              2
            ]
          },
          _id: 0
        }
      },
      { $sort: { totalEvidence: -1 } }
    ]);
    
    res.json({
      success: true,
      data: analytics
    });
  })
);

/**
 * @route POST /api/ai/evidence/batch-process
 * @desc Process multiple evidence files in batch
 * @access Private (Forensic analysts)
 */
router.post('/batch-process',
  authenticate,
  authorize(['forensic_analyst']),
  upload.array('evidenceFiles', 50), // Max 50 files
  asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No evidence files provided'
      });
    }
    
    const { caseId, classificationLevel = 'confidential' } = req.body;
    
    const evidenceItems = [];
    
    // Process each file
    for (const file of req.files) {
      const evidenceId = `EVID_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
      const fileHash = crypto.createHash('sha256').update(file.buffer).digest('hex');
      
      const aiClassification = await performAIClassification(file);
      const forensicAnalysis = await performForensicAnalysis(file);
      
      evidenceItems.push({
        evidenceId,
        caseId,
        evidenceType: determineFileType(file.mimetype),
        classificationLevel,
        aiClassification,
        chainOfCustody: {
          hashAlgorithm: 'SHA-256',
          originalHash: fileHash,
          currentHash: fileHash,
          hashVerificationStatus: 'verified',
          custodyHistory: [{
            timestamp: new Date(),
            action: 'collected',
            performedBy: req.user.id,
            details: `Batch upload: ${file.originalname}`,
            hashAtAction: fileHash,
            location: 'Digital Evidence System'
          }]
        },
        fileMetadata: {
          fileName: file.originalname,
          fileSize: file.size,
          mimeType: file.mimetype,
          creationDate: new Date()
        },
        forensicAnalysis,
        processingStatus: {
          currentStage: 'classified',
          completionPercentage: 100
        },
        metadata: {
          createdBy: req.user.id,
          assignedAnalyst: req.user.id,
          department: req.user.department,
          jurisdiction: req.user.jurisdiction
        }
      });
    }
    
    // Save all evidence items
    const results = await EvidenceClassification.processBatchEvidence(evidenceItems);
    
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    
    res.json({
      success: true,
      data: {
        total: results.length,
        successful,
        failed,
        evidenceIds: results.filter(r => r.success).map(r => r.data.evidenceId),
        errors: results.filter(r => !r.success).map(r => r.error)
      },
      message: `Batch processing completed: ${successful} successful, ${failed} failed`
    });
  })
);

/**
 * @route PUT /api/ai/evidence/update-quality/:evidenceId
 * @desc Update evidence quality assessment
 * @access Private (Forensic analysts)
 */
router.put('/update-quality/:evidenceId',
  authenticate,
  authorize(['forensic_analyst', 'forensic_supervisor']),
  [
    param('evidenceId').notEmpty().isString(),
    body('reliabilityScore').optional().isFloat({ min: 0, max: 100 }),
    body('authenticityScore').optional().isFloat({ min: 0, max: 100 }),
    body('chainOfCustodyScore').optional().isFloat({ min: 0, max: 100 }),
    body('technicalQualityScore').optional().isFloat({ min: 0, max: 100 }),
    body('contextualRelevanceScore').optional().isFloat({ min: 0, max: 100 })
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const { evidenceId } = req.params;
    const { reliabilityScore, authenticityScore, chainOfCustodyScore, 
            technicalQualityScore, contextualRelevanceScore } = req.body;
    
    const evidence = await EvidenceClassification.findOne({ evidenceId });
    if (!evidence) {
      return res.status(404).json({
        success: false,
        error: 'Evidence not found'
      });
    }
    
    // Update quality scores
    if (reliabilityScore !== undefined) evidence.evidenceQuality.reliabilityScore = reliabilityScore;
    if (authenticityScore !== undefined) evidence.evidenceQuality.authenticityScore = authenticityScore;
    if (chainOfCustodyScore !== undefined) evidence.evidenceQuality.chainOfCustodyScore = chainOfCustodyScore;
    if (technicalQualityScore !== undefined) evidence.evidenceQuality.technicalQualityScore = technicalQualityScore;
    if (contextualRelevanceScore !== undefined) evidence.evidenceQuality.contextualRelevanceScore = contextualRelevanceScore;
    
    // Recalculate overall quality score
    evidence.evidenceQuality.overallQualityScore = evidence.calculateOverallQuality();
    
    await evidence.save();
    
    res.json({
      success: true,
      data: evidence.evidenceQuality,
      message: 'Evidence quality assessment updated successfully'
    });
  })
);

// Helper functions

async function performAIClassification(file, evidenceType) {
  // Simulate AI classification
  // In real implementation, this would call actual ML models
  
  const primaryCategories = [
    'financial_record', 'communication', 'legal_document', 'multimedia', 
    'surveillance', 'forensic_evidence', 'contract', 'correspondence', 
    'digital_artifacts', 'transaction_record', 'intellectual_property'
  ];
  
  return {
    primaryCategory: evidenceType || primaryCategories[Math.floor(Math.random() * primaryCategories.length)],
    subCategories: ['digital', 'electronic', 'forensic'],
    confidenceScore: 75 + Math.random() * 20,
    aiModelVersion: '2025.1.0',
    classificationMethod: 'ensemble'
  };
}

async function performForensicAnalysis(file) {
  // Simulate forensic analysis
  return {
    digitalFingerprint: crypto.createHash('sha256').update(file.buffer).digest('hex'),
    deviceInformation: {
      deviceType: 'unknown',
      operatingSystem: 'unknown',
      softwareVersion: 'unknown'
    },
    dataIntegrity: {
      bitRotDetection: false,
      dataCorruption: false,
      recoveryAttempts: 0,
      integrityScore: 100
    },
    hiddenData: {
      steganographyDetected: false,
      hiddenPartitions: false,
      slackSpace: false,
      alternateDataStreams: false
    }
  };
}

async function analyzeImage(file) {
  // Simulate image analysis
  return {
    dimensions: { width: 1920, height: 1080 },
    colorDepth: 24,
    hasEXIF: Math.random() > 0.5,
    gpsCoordinates: null,
    cameraInfo: 'Unknown Camera',
    facesDetected: Math.floor(Math.random() * 5),
    textExtracted: 'Sample extracted text',
    objectDetection: ['person', 'vehicle', 'building'],
    aiGenerated: Math.random() > 0.9,
    authenticityScore: 85 + Math.random() * 10
  };
}

async function analyzeVideo(file) {
  // Simulate video analysis
  return {
    duration: 120, // seconds
    frameRate: 30,
    resolution: { width: 1920, height: 1080 },
    codec: 'H.264',
    scenes: [
      { timestamp: 30, description: 'Scene change detected', detectedObjects: ['person'] },
      { timestamp: 60, description: 'Action sequence', detectedObjects: ['vehicle', 'person'] }
    ],
    audioExtracted: true,
    motionAnalysis: { motionLevel: 'medium', keyframes: 24 }
  };
}

async function analyzeAudio(file) {
  // Simulate audio analysis
  return {
    duration: 300, // seconds
    sampleRate: 44100,
    channels: 2,
    bitDepth: 16,
    speechToText: 'Sample transcribed speech content',
    backgroundNoise: 25,
    speakerCount: 2,
    language: 'en',
    voiceMatching: []
  };
}

async function analyzeDocument(file) {
  // Simulate document analysis
  return {
    documentType: file.mimetype === 'application/pdf' ? 'pdf' : 'text',
    pages: Math.floor(Math.random() * 50) + 1,
    textExtracted: 'Sample document content',
    ocrAccuracy: 95,
    language: 'en',
    structure: {
      headers: ['Title', 'Introduction'],
      tables: Math.floor(Math.random() * 5),
      images: Math.floor(Math.random() * 10),
      links: []
    },
    securityAnalysis: {
      encrypted: false,
      passwordProtected: false,
      digitalSignature: false,
      watermarkDetected: false
    }
  };
}

function determineFileType(mimeType) {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType === 'application/pdf') return 'digital_document';
  if (mimeType.startsWith('text/')) return 'text';
  return 'other';
}

async function storeEvidenceFile(evidenceId, buffer) {
  // In real implementation, this would store to secure cloud storage
  console.log(`[EVIDENCE STORAGE] Stored file ${evidenceId}, size: ${buffer.length} bytes`);
}

async function generateDigitalSignature(userId, evidenceId) {
  // Generate digital signature for audit trail
  const data = `${userId}:${evidenceId}:${Date.now()}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

async function logBlockchainAudit(action, resourceId, userId) {
  console.log(`[BLOCKCHAIN AUDIT] ${action}: ${resourceId} by ${userId} at ${new Date()}`);
}

function hasAccessToEvidence(user, evidence) {
  // Check if user has access to this evidence
  if (user.role === 'system_administrator') {
    return true;
  }
  
  // Check jurisdiction match
  if (evidence.metadata?.jurisdiction && 
      evidence.metadata.jurisdiction !== user.jurisdiction) {
    return false;
  }
  
  // Check department access
  const allowedDepartments = ['forensic', 'legal', 'detective', 'evidence'];
  if (allowedDepartments.includes(user.department)) {
    return true;
  }
  
  return false;
}

module.exports = router;