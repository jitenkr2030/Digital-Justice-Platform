const express = require('express');
const { body, param, validationResult } = require('express-validator');
const crypto = require('crypto');
const { BiometricAuth, UserDevice } = require('../models/MobileApplications');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      message: 'Validation failed',
      errors: errors.array() 
    });
  }
  next();
};

// Simulate biometric template encryption (in production, use proper cryptographic libraries)
const encryptBiometricData = (data) => {
  const algorithm = 'aes-256-gcm';
  const secret = process.env.BIOMETRIC_SECRET || 'default-secret-key-change-in-production';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(algorithm, secret);
  cipher.setAAD(Buffer.from('biometric-auth', 'utf8'));
  
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
};

/**
 * @route   POST /api/mobile/biometric/register
 * @desc    Register biometric authentication for device
 * @access  Private (Authenticated User with Device)
 */
router.post('/biometric/register', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('authType').isIn(['fingerprint', 'face', 'iris']),
  body('biometricId').isString().notEmpty(),
  body('securityLevel').optional().isIn(['basic', 'enhanced']),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, authType, biometricId, securityLevel = 'basic' } = req.body;
    const userId = req.user.id;

    // Verify device ownership and activity
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Check if biometric already registered
    let biometric = await BiometricAuth.findOne({
      userId,
      deviceId,
      authType
    });

    if (biometric) {
      // Update existing biometric registration
      biometric.biometricId = biometricId;
      biometric.isEnabled = true;
      biometric.lastUsed = new Date();
      biometric.securityLevel = securityLevel;
    } else {
      // Create new biometric registration
      biometric = new BiometricAuth({
        userId,
        deviceId,
        authType,
        biometricId,
        securityLevel
      });
    }

    // Encrypt biometric template (in production, receive encrypted template from client)
    const encryptedTemplate = encryptBiometricData(JSON.stringify({
      biometricId,
      authType,
      registeredAt: new Date(),
      userId
    }));

    biometric.encryptedTemplate = JSON.stringify(encryptedTemplate);
    await biometric.save();

    // Update device biometric status
    device.biometricEnabled = true;
    await device.save();

    res.json({
      success: true,
      message: 'Biometric authentication registered successfully',
      data: {
        authType,
        deviceId,
        registeredAt: biometric.lastUsed,
        securityLevel
      }
    });

  } catch (error) {
    console.error('Biometric registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during biometric registration'
    });
  }
});

/**
 * @route   POST /api/mobile/biometric/authenticate
 * @desc    Authenticate using biometric data
 * @access  Private (Device Authenticated)
 */
router.post('/biometric/authenticate', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('authType').isIn(['fingerprint', 'face', 'iris']),
  body('biometricId').isString().notEmpty(),
  body('confidence').isFloat({ min: 0, max: 1 }),
  body('context').optional().isObject(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, authType, biometricId, confidence, context } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Find biometric record
    const biometric = await BiometricAuth.findOne({
      userId,
      deviceId,
      authType,
      isEnabled: true
    });

    if (!biometric) {
      return res.status(404).json({
        success: false,
        message: 'Biometric authentication not registered'
      });
    }

    // Verify biometric ID (in production, use proper biometric matching algorithms)
    const isValid = biometric.biometricId === biometricId && confidence >= 0.8;

    if (isValid) {
      // Successful authentication
      biometric.successCount += 1;
      biometric.lastUsed = new Date();
      await biometric.save();

      // Generate session token (in production, use proper JWT with biometric claims)
      const sessionToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours

      res.json({
        success: true,
        message: 'Biometric authentication successful',
        data: {
          authType,
          confidence,
          sessionToken,
          expiresAt,
          permissions: {
            canAccessSensitiveData: biometric.securityLevel === 'enhanced',
            maxSessionDuration: biometric.securityLevel === 'enhanced' ? 4 : 2 // hours
          }
        }
      });

    } else {
      // Failed authentication
      biometric.failureCount += 1;
      biometric.lastFailure = new Date();
      await biometric.save();

      res.status(401).json({
        success: false,
        message: 'Biometric authentication failed',
        data: {
          attempts: biometric.failureCount,
          lockedOut: biometric.failureCount >= 5,
          lockoutDuration: biometric.failureCount >= 5 ? 30 : 0 // minutes
        }
      });
    }

  } catch (error) {
    console.error('Biometric authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during biometric authentication'
    });
  }
});

/**
 * @route   GET /api/mobile/biometric/status/:deviceId
 * @desc    Get biometric authentication status for device
 * @access  Private
 */
router.get('/biometric/status/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;

    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    const biometrics = await BiometricAuth.find({
      userId,
      deviceId,
      isEnabled: true
    });

    const status = {
      deviceId,
      biometricEnabled: device.biometricEnabled,
      availableMethods: biometrics.map(b => ({
        type: b.authType,
        lastUsed: b.lastUsed,
        successRate: b.successCount + b.failureCount > 0 
          ? (b.successCount / (b.successCount + b.failureCount) * 100).toFixed(1)
          : 0,
        securityLevel: b.securityLevel
      })),
      security: {
        hasEnhancedSecurity: biometrics.some(b => b.securityLevel === 'enhanced'),
        recentFailures: biometrics.reduce((sum, b) => sum + b.failureCount, 0),
        lastFailure: biometrics
          .filter(b => b.lastFailure)
          .sort((a, b) => new Date(b.lastFailure) - new Date(a.lastFailure))[0]?.lastFailure
      }
    };

    res.json({
      success: true,
      data: status
    });

  } catch (error) {
    console.error('Biometric status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching biometric status'
    });
  }
});

/**
 * @route   PUT /api/mobile/biometric/update
 * @desc    Update biometric authentication settings
 * @access  Private (Authenticated User)
 */
router.put('/biometric/update', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('authType').isIn(['fingerprint', 'face', 'iris']),
  body('updates').isObject(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, authType, updates } = req.body;
    const userId = req.user.id;

    const biometric = await BiometricAuth.findOne({
      userId,
      deviceId,
      authType
    });

    if (!biometric) {
      return res.status(404).json({
        success: false,
        message: 'Biometric record not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = ['isEnabled', 'securityLevel'];
    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key)) {
        biometric[key] = value;
      }
    }

    await biometric.save();

    // Update device biometric status if all methods are disabled
    if (!biometric.isEnabled) {
      const otherBiometrics = await BiometricAuth.countDocuments({
        userId,
        deviceId,
        isEnabled: true,
        _id: { $ne: biometric._id }
      });

      if (otherBiometrics === 0) {
        await UserDevice.findOneAndUpdate(
          { deviceId, userId },
          { biometricEnabled: false }
        );
      }
    }

    res.json({
      success: true,
      message: 'Biometric settings updated successfully',
      data: {
        authType,
        updates: Object.keys(updates),
        newStatus: {
          isEnabled: biometric.isEnabled,
          securityLevel: biometric.securityLevel
        }
      }
    });

  } catch (error) {
    console.error('Biometric update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating biometric settings'
    });
  }
});

/**
 * @route   DELETE /api/mobile/biometric/:authType
 * @desc    Remove biometric authentication method
 * @access  Private (Authenticated User)
 */
router.delete('/biometric/:authType', [
  authenticateToken,
  param('authType').isIn(['fingerprint', 'face', 'iris']),
  body('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { authType } = req.params;
    const { deviceId } = req.body;
    const userId = req.user.id;

    const biometric = await BiometricAuth.findOneAndUpdate(
      { userId, deviceId, authType },
      { isEnabled: false },
      { new: true }
    );

    if (!biometric) {
      return res.status(404).json({
        success: false,
        message: 'Biometric record not found'
      });
    }

    // Update device biometric status if no other methods enabled
    const otherBiometrics = await BiometricAuth.countDocuments({
      userId,
      deviceId,
      isEnabled: true,
      authType: { $ne: authType }
    });

    if (otherBiometrics === 0) {
      await UserDevice.findOneAndUpdate(
        { deviceId, userId },
        { biometricEnabled: false }
      );
    }

    res.json({
      success: true,
      message: 'Biometric authentication method removed successfully'
    });

  } catch (error) {
    console.error('Biometric removal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing biometric method'
    });
  }
});

/**
 * @route   POST /api/mobile/biometric/verify-capability
 * @desc    Verify device biometric capabilities
 * @access  Private (Device Authenticated)
 */
router.post('/biometric/verify-capability', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('capabilities').isObject(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, capabilities } = req.body;
    const userId = req.user.id;

    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Analyze device capabilities
    const deviceType = device.deviceType;
    const availableAuthMethods = [];

    // Check capabilities based on device type
    if (deviceType === 'ios') {
      if (capabilities.touchID) availableAuthMethods.push('fingerprint');
      if (capabilities.faceID) availableAuthMethods.push('face');
    } else if (deviceType === 'android') {
      if (capabilities.fingerprint) availableAuthMethods.push('fingerprint');
      if (capabilities.face) availableAuthMethods.push('face');
      if (capabilities.iris) availableAuthMethods.push('iris');
    }

    const securityAssessment = {
      deviceId,
      availableMethods: availableAuthMethods,
      recommendedSecurityLevel: availableAuthMethods.includes('face') ? 'enhanced' : 'basic',
      complianceStatus: {
        hasSecureEnclave: capabilities.secureEnclave || false,
        hardwareBackedStorage: capabilities.hardwareBackedStorage || false,
        livenessDetection: capabilities.livenessDetection || false
      },
      recommendations: []
    };

    // Add recommendations
    if (!availableAuthMethods.includes('fingerprint')) {
      securityAssessment.recommendations.push('Enable fingerprint authentication for basic security');
    }
    if (!availableAuthMethods.includes('face') && deviceType === 'ios') {
      securityAssessment.recommendations.push('Face ID provides enhanced security for sensitive data');
    }
    if (!capabilities.secureEnclave) {
      securityAssessment.recommendations.push('Consider devices with secure enclaves for enhanced biometric security');
    }

    res.json({
      success: true,
      message: 'Device biometric capability verification completed',
      data: securityAssessment
    });

  } catch (error) {
    console.error('Biometric capability verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error verifying biometric capabilities'
    });
  }
});

module.exports = router;