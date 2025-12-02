const express = require('express');
const { authenticateToken } = require('../middleware/auth');

// Import all mobile route modules
const deviceManagement = require('./deviceManagement');
const biometricAuth = require('./biometricAuth');
const voiceRecognition = require('./voiceRecognition');
const locationTracking = require('./locationTracking');
const accessibility = require('./accessibility');
const notificationManagement = require('./notificationManagement');

const router = express.Router();

// Device Management Routes
router.use('/devices', deviceManagement);
router.use('/sync', deviceManagement);

// Biometric Authentication Routes
router.use('/biometric', biometricAuth);

// Voice Recognition & Text-to-Speech Routes
router.use('/voice', voiceRecognition);

// Location Tracking & GPS Routes
router.use('/location', locationTracking);
router.use('/geofence', locationTracking);

// Accessibility & Multi-language Routes
router.use('/accessibility', accessibility);

// Notification Management Routes
router.use('/notifications', notificationManagement);

/**
 * @route   GET /api/mobile/health
 * @desc    Mobile API health check
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Mobile API is running',
    timestamp: new Date(),
    version: '1.0.0',
    features: {
      deviceManagement: true,
      biometricAuth: true,
      voiceRecognition: true,
      locationTracking: true,
      accessibility: true,
      notificationManagement: true
    }
  });
});

/**
 * @route   GET /api/mobile/capabilities/:deviceId
 * @desc    Get device capabilities and supported features
 * @access  Private
 */
router.get('/capabilities/:deviceId', authenticateToken, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;

    const { UserDevice } = require('../models/MobileApplications');

    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    const capabilities = {
      device: {
        type: device.deviceType,
        osVersion: device.osVersion,
        appVersion: device.appVersion
      },
      features: {
        biometricAuth: device.biometricEnabled,
        offlineMode: true,
        voiceRecognition: true,
        textToSpeech: true,
        locationTracking: true,
        pushNotifications: !!device.pushToken,
        accessibility: device.accessibility
      },
      security: {
        biometricMethods: ['fingerprint', 'face', 'iris'],
        encryption: true,
        secureStorage: true
      },
      limits: {
        voiceRecognition: {
          maxDuration: 300, // seconds
          supportedFormats: ['audio/wav', 'audio/mp3', 'audio/aac']
        },
        locationTracking: {
          minAccuracy: 1, // meters
          maxAccuracy: 100,
          updateInterval: 1 // seconds minimum
        },
        offlineStorage: {
          maxSize: 100 * 1024 * 1024, // 100MB
          syncInterval: 300 // seconds
        }
      }
    };

    res.json({
      success: true,
      data: capabilities
    });

  } catch (error) {
    console.error('Device capabilities error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching device capabilities'
    });
  }
});

/**
 * @route   GET /api/mobile/app-config/:deviceId
 * @desc    Get mobile app configuration for device
 * @access  Private
 */
router.get('/app-config/:deviceId', authenticateToken, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;

    const { UserDevice } = require('../models/MobileApplications');

    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    const config = {
      api: {
        baseUrl: process.env.API_BASE_URL || 'https://api.justiceledger.com',
        timeout: 30000,
        retryAttempts: 3
      },
      sync: {
        interval: 300000, // 5 minutes
        maxRetries: 3,
        conflictResolution: 'server_wins'
      },
      storage: {
        maxOfflineSize: 100 * 1024 * 1024, // 100MB
        cacheExpiry: 86400, // 24 hours
        cleanupInterval: 3600 // 1 hour
      },
      security: {
        sessionTimeout: 7200, // 2 hours
        biometricTimeout: 300, // 5 minutes
        autoLock: true
      },
      accessibility: {
        fontSizes: ['small', 'normal', 'large', 'extra_large'],
        supportedLanguages: ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu'],
        wcagLevel: 'AA'
      },
      features: {
        offlineFirst: true,
        voiceCommands: true,
        locationVerification: true,
        geoFencing: true,
        pushNotifications: true
      },
      ui: {
        theme: 'auto',
        animations: true,
        hapticFeedback: true
      }
    };

    res.json({
      success: true,
      data: config
    });

  } catch (error) {
    console.error('App config error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching app configuration'
    });
  }
});

/**
 * @route   POST /api/mobile/log
 * @desc    Submit app logs for debugging
 * @access  Private
 */
router.post('/log', authenticateToken, async (req, res) => {
  try {
    const { deviceId, level, message, data, timestamp } = req.body;
    const userId = req.user.id;

    // Basic validation
    if (!deviceId || !level || !message) {
      return res.status(400).json({
        success: false,
        message: 'Missing required log fields'
      });
    }

    // In production, you would store logs in a logging service like CloudWatch, DataDog, or similar
    const logEntry = {
      userId,
      deviceId,
      level, // error, warn, info, debug
      message,
      data: data || {},
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      receivedAt: new Date()
    };

    console.log('Mobile App Log:', JSON.stringify(logEntry, null, 2));

    res.json({
      success: true,
      message: 'Log submitted successfully',
      data: {
        logId: `log-${Date.now()}-${userId}`,
        receivedAt: logEntry.receivedAt
      }
    });

  } catch (error) {
    console.error('Log submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error submitting log'
    });
  }
});

/**
 * @route   GET /api/mobile/help/:deviceId
 * @desc    Get help information and user guide
 * @access  Private
 */
router.get('/help/:deviceId', authenticateToken, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;

    const { UserDevice } = require('../models/MobileApplications');

    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    const helpData = {
      gettingStarted: {
        title: 'Getting Started with JusticeLedger Mobile',
        steps: [
          'Register your device for first time access',
          'Set up biometric authentication for security',
          'Configure accessibility settings if needed',
          'Test offline functionality',
          'Enable location tracking for case work'
        ]
      },
      features: {
        deviceManagement: {
          title: 'Device Management',
          description: 'Manage your registered devices and sync settings',
          helpUrl: '/help/device-management'
        },
        biometricAuth: {
          title: 'Biometric Authentication',
          description: 'Secure your app with fingerprint, face, or iris recognition',
          helpUrl: '/help/biometric-auth'
        },
        voiceRecognition: {
          title: 'Voice Recognition',
          description: 'Use voice commands for hands-free operation',
          helpUrl: '/help/voice-recognition'
        },
        locationTracking: {
          title: 'Location Tracking',
          description: 'Track locations for case evidence and verification',
          helpUrl: '/help/location-tracking'
        },
        accessibility: {
          title: 'Accessibility Features',
          description: 'Customize the app for your accessibility needs',
          helpUrl: '/help/accessibility'
        }
      },
      troubleshooting: {
        commonIssues: [
          {
            issue: 'App not syncing data',
            solution: 'Check internet connection and try manual sync'
          },
          {
            issue: 'Biometric authentication failing',
            solution: 'Ensure your biometric data is enrolled in device settings'
          },
          {
            issue: 'Voice commands not working',
            solution: 'Check microphone permissions and try in quiet environment'
          },
          {
            issue: 'Location not accurate',
            solution: 'Enable GPS and ensure clear view of sky'
          }
        ]
      },
      support: {
        contactEmail: 'support@justiceledger.com',
        phone: '+91-1800-123-4567',
        helpCenter: 'https://help.justiceledger.com',
        documentation: 'https://docs.justiceledger.com'
      }
    };

    res.json({
      success: true,
      data: helpData
    });

  } catch (error) {
    console.error('Help data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching help data'
    });
  }
});

module.exports = router;