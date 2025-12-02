/**
 * Module 1: Tokenized Court Evidence System (EviChain)
 * Complete API for evidence tokenization and chain-of-custody
 */

const express = require('express');
const router = express.Router();
const { Evidence } = require('../models');
const blockchainService = require('../services/blockchain');
const crypto = require('crypto');
const multer = require('multer');
const Grid = require('gridfs-stream');
const { Readable } = require('stream');

// Configure GridFS for file storage
let gfs;
const conn = require('mongoose').connection;
conn.once('open', () => {
  gfs = Grid(conn.db, mongoose.mongo);
  gfs.collection('evidenceFiles');
});

// Multer configuration for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'video/mp4', 'application/pdf', 'audio/mp3'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, videos, PDFs, and audio files are allowed.'));
    }
  }
});

// Helper function to calculate file hash
const calculateFileHash = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

// Create evidence token
router.post('/create', upload.single('evidenceFile'), async (req, res) => {
  try {
    const {
      caseId,
      evidenceType,
      description,
      location,
      collectedBy
    } = req.body;

    // Validate required fields
    if (!caseId || !evidenceType || !description || !collectedBy) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Evidence file is required' });
    }

    // Calculate file hash
    const originalHash = calculateFileHash(req.file.buffer);

    // Store file in GridFS
    const readable = new Readable();
    readable.push(req.file.buffer);
    readable.push(null);

    const fileId = await new Promise((resolve, reject) => {
      const writestream = gfs.createWriteStream({
        filename: req.file.originalname,
        content_type: req.file.mimetype,
        metadata: {
          caseId,
          evidenceType,
          originalHash,
          uploadedBy: req.user.userId
        }
      });
      
      readable.pipe(writestream);
      writestream.on('close', (file) => resolve(file._id));
      writestream.on('error', reject);
    });

    // Create blockchain token
    const blockchainToken = {
      evidenceId: `EVI-${Date.now()}`,
      caseId,
      evidenceType,
      fileHash: originalHash,
      timestamp: new Date().toISOString(),
      uploadedBy: collectedBy
    };

    const txId = await blockchainService.createEvidenceToken(blockchainToken);

    // Save to database
    const evidence = new Evidence({
      evidenceId: `EVI-${Date.now()}`,
      tokenId: `ETK-${Date.now()}`,
      caseId,
      evidenceType,
      fileName: req.file.originalname,
      originalHash,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      description,
      location: location ? JSON.parse(location) : {},
      collectedBy,
      collectedAt: new Date(),
      chainOfCustody: [{
        holder: collectedBy,
        action: 'CREATED',
        timestamp: new Date(),
        location: location ? JSON.parse(location) : {},
        blockchainTxId: txId,
        digitalSignature: await blockchainService.signData(blockchainToken)
      }],
      accessControl: {
        authorizedUsers: [collectedBy],
        courtAccess: true,
        publicAccess: false
      },
      blockchainTxId: txId,
      gridFsFileId: fileId
    });

    await evidence.save();

    res.status(201).json({
      success: true,
      evidence,
      blockchainTxId: txId,
      message: 'Evidence token created successfully'
    });

  } catch (error) {
    console.error('Create evidence error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get evidence by ID
router.get('/:evidenceId', async (req, res) => {
  try {
    const evidence = await Evidence.findOne({ evidenceId: req.params.evidenceId });
    
    if (!evidence) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    // Verify blockchain integrity
    const isValid = await blockchainService.verifyEvidenceToken(evidence.tokenId);

    res.json({
      evidence,
      blockchainVerified: isValid,
      tamperStatus: evidence.isTampered ? 'TAMPERED' : 'VERIFIED'
    });

  } catch (error) {
    console.error('Get evidence error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get evidence file
router.get('/:evidenceId/file', async (req, res) => {
  try {
    const evidence = await Evidence.findOne({ evidenceId: req.params.evidenceId });
    
    if (!evidence) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    // Check user permissions
    const hasAccess = evidence.accessControl.authorizedUsers.includes(req.user.userId) ||
                     evidence.accessControl.courtAccess ||
                     (req.user.role === 'ADMIN');

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Verify file integrity
    const readable = gfs.createReadStream({ _id: evidence.gridFsFileId });
    
    const hash = crypto.createHash('sha256');
    const chunks = [];

    readable.on('data', chunk => {
      hash.update(chunk);
      chunks.push(chunk);
    });

    readable.on('end', () => {
      const calculatedHash = hash.digest('hex');
      
      if (calculatedHash !== evidence.originalHash) {
        evidence.isTampered = true;
        evidence.save();
        return res.status(409).json({ error: 'File integrity check failed - Evidence may be tampered' });
      }

      // Recreate readable stream for response
      const responseStream = Readable.from(Buffer.concat(chunks));
      res.set({
        'Content-Type': evidence.mimeType,
        'Content-Disposition': `attachment; filename="${evidence.fileName}"`
      });
      
      responseStream.pipe(res);
    });

  } catch (error) {
    console.error('Download evidence error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update chain of custody
router.post('/:evidenceId/custody', async (req, res) => {
  try {
    const { action, holder, location } = req.body;
    
    const evidence = await Evidence.findOne({ evidenceId: req.params.evidenceId });
    
    if (!evidence) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    // Create blockchain transaction
    const custodyData = {
      evidenceId: evidence.evidenceId,
      action,
      holder,
      previousHolder: evidence.chainOfCustody[evidence.chainOfCustody.length - 1].holder,
      timestamp: new Date().toISOString()
    };

    const txId = await blockchainService.updateCustodyChain(custodyData);

    // Update chain of custody
    evidence.chainOfCustody.push({
      holder,
      action,
      timestamp: new Date(),
      location: location || {},
      blockchainTxId: txId,
      digitalSignature: await blockchainService.signData(custodyData)
    });

    await evidence.save();

    res.json({
      success: true,
      evidence,
      custodyTransaction: txId,
      message: 'Chain of custody updated successfully'
    });

  } catch (error) {
    console.error('Update custody error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Verify evidence integrity
router.get('/:evidenceId/verify', async (req, res) => {
  try {
    const evidence = await Evidence.findOne({ evidenceId: req.params.evidenceId });
    
    if (!evidence) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    // Check file integrity
    const readable = gfs.createReadStream({ _id: evidence.gridFsFileId });
    const hash = crypto.createHash('sha256');
    
    readable.on('data', chunk => hash.update(chunk));
    
    readable.on('end', () => {
      const calculatedHash = hash.digest('hex');
      const fileIntact = calculatedHash === evidence.originalHash;

      // Check blockchain verification
      blockchainService.verifyEvidenceToken(evidence.tokenId).then(isValid => {
        evidence.isTampered = !fileIntact;
        evidence.save();

        res.json({
          evidenceId: evidence.evidenceId,
          fileIntact,
          blockchainValid: isValid,
          overallStatus: fileIntact && isValid ? 'VERIFIED' : 'TAMPERED',
          tamperDetails: !fileIntact ? 'File hash mismatch detected' : null,
          verificationTime: new Date().toISOString()
        });
      }).catch(error => {
        res.status(500).json({ error: 'Blockchain verification failed: ' + error.message });
      });
    });

  } catch (error) {
    console.error('Verify evidence error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Grant court access
router.post('/:evidenceId/grant-court-access', async (req, res) => {
  try {
    const { courtId, judgeId, justification } = req.body;
    
    const evidence = await Evidence.findOne({ evidenceId: req.params.evidenceId });
    
    if (!evidence) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    // Create court admission certificate
    const certificateData = {
      evidenceId: evidence.evidenceId,
      courtId,
      judgeId,
      justification,
      timestamp: new Date().toISOString(),
      admittedBy: req.user.userId
    };

    const certificateId = await blockchainService.generateCourtCertificate(certificateData);

    // Update evidence with court admission
    evidence.courtAdmission = {
      admitted: true,
      certifiedBy: judgeId,
      admissionDate: new Date(),
      certificateNumber: certificateId
    };

    evidence.accessControl.courtAccess = true;

    await evidence.save();

    res.json({
      success: true,
      evidence,
      certificateNumber: certificateId,
      message: 'Court access granted and admission certificate generated'
    });

  } catch (error) {
    console.error('Grant court access error:', error);
    res.status(500).json({ error: error.message });
  }
});

// List evidence by case
router.get('/case/:caseId', async (req, res) => {
  try {
    const evidence = await Evidence.find({ caseId: req.params.caseId })
      .sort({ createdAt: -1 });

    res.json({
      caseId: req.params.caseId,
      evidenceCount: evidence.length,
      evidence,
      status: 'success'
    });

  } catch (error) {
    console.error('List case evidence error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Evidence statistics
router.get('/statistics', async (req, res) => {
  try {
    const stats = await Evidence.aggregate([
      {
        $group: {
          _id: '$evidenceType',
          count: { $sum: 1 },
          totalSize: { $sum: '$fileSize' }
        }
      },
      {
        $project: {
          type: '$_id',
          count: 1,
          totalSize: 1,
          averageSize: { $divide: ['$totalSize', '$count'] },
          _id: 0
        }
      }
    ]);

    const overallStats = await Evidence.aggregate([
      {
        $group: {
          _id: null,
          totalEvidence: { $sum: 1 },
          totalSize: { $sum: '$fileSize' },
          tamperingCases: { $sum: { $cond: ['$isTampered', 1, 0] } }
        }
      }
    ]);

    res.json({
      byType: stats,
      overall: overallStats[0] || {},
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error('Evidence stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;