const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { UserDevice, OfflineData, SyncQueue } = require('../models/MobileApplications');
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

/**
 * @route   POST /api/mobile/devices/register
 * @desc    Register new mobile device
 * @access  Private (Authenticated User)
 */
router.post('/devices/register', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('deviceType').isIn(['ios', 'android']),
  body('deviceName').isString().notEmpty(),
  body('osVersion').isString().notEmpty(),
  body('appVersion').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, deviceType, deviceName, osVersion, appVersion } = req.body;
    const userId = req.user.id;

    // Check if device already exists
    let device = await UserDevice.findOne({ deviceId });
    
    if (device) {
      // Update existing device
      device.deviceName = deviceName;
      device.osVersion = osVersion;
      device.appVersion = appVersion;
      device.lastSyncAt = new Date();
      await device.save();
    } else {
      // Create new device
      device = new UserDevice({
        userId,
        deviceId,
        deviceType,
        deviceName,
        osVersion,
        appVersion
      });
      await device.save();
    }

    res.json({
      success: true,
      message: 'Device registered successfully',
      data: {
        deviceId: device.deviceId,
        registrationDate: device.registrationDate,
        features: {
          biometricAuth: true,
          voiceRecognition: true,
          locationTracking: true,
          offlineMode: true
        }
      }
    });

  } catch (error) {
    console.error('Device registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during device registration'
    });
  }
});

/**
 * @route   GET /api/mobile/devices
 * @desc    Get user's registered devices
 * @access  Private
 */
router.get('/devices', authenticateToken, async (req, res) => {
  try {
    const devices = await UserDevice.find({ 
      userId: req.user.id, 
      isActive: true 
    }).select('-pushToken');

    res.json({
      success: true,
      data: devices
    });

  } catch (error) {
    console.error('Get devices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching devices'
    });
  }
});

/**
 * @route   DELETE /api/mobile/devices/:deviceId
 * @desc    Remove device registration
 * @access  Private
 */
router.delete('/devices/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    
    const device = await UserDevice.findOneAndUpdate(
      { deviceId, userId: req.user.id },
      { isActive: false },
      { new: true }
    );

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    res.json({
      success: true,
      message: 'Device removed successfully'
    });

  } catch (error) {
    console.error('Remove device error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing device'
    });
  }
});

/**
 * @route   POST /api/mobile/sync/push
 * @desc    Push offline data to server
 * @access  Private (Device Authenticated)
 */
router.post('/sync/push', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('changes').isArray().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, changes } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    const results = [];
    const errors = [];

    // Process each change
    for (const change of changes) {
      try {
        const { tableName, recordId, operation, data } = change;

        // Add to sync queue for processing
        const syncItem = new SyncQueue({
          deviceId,
          userId,
          operation: 'push',
          tableName,
          recordId,
          data,
          priority: 'normal'
        });

        await syncItem.save();
        results.push({ recordId, status: 'queued' });

      } catch (error) {
        console.error('Sync push error for record:', recordId, error);
        errors.push({ recordId, error: error.message });
      }
    }

    // Update device sync timestamp
    device.lastSyncAt = new Date();
    await device.save();

    res.json({
      success: true,
      message: 'Offline data queued for synchronization',
      data: {
        queued: results.length,
        errors: errors.length,
        results,
        errors
      }
    });

  } catch (error) {
    console.error('Sync push error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during sync push'
    });
  }
});

/**
 * @route   POST /api/mobile/sync/pull
 * @desc    Pull updated data from server
 * @access  Private (Device Authenticated)
 */
router.post('/sync/pull', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('lastSyncTime').isISO8601(),
  body('tables').isArray(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, lastSyncTime, tables = [] } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Get model references based on tables
    const modelMap = {
      'cases': require('./CaseManagement'),
      'hearings': require('./HearingManagement'),
      'documents': require('./DocumentManagement'),
      'evidence': require('./EvidenceManagement'),
      'users': require('../UserManagement'),
      // Add more models as needed
    };

    const syncData = {};

    // Pull data for each table
    for (const tableName of tables) {
      if (modelMap[tableName]) {
        try {
          // This would need to be implemented based on the specific model
          // For now, return empty data structure
          syncData[tableName] = {
            updates: [],
            deletions: [],
            lastModified: new Date().toISOString()
          };
        } catch (error) {
          console.error(`Error syncing table ${tableName}:`, error);
          syncData[tableName] = { error: error.message };
        }
      }
    }

    // Update device sync timestamp
    device.lastSyncAt = new Date();
    await device.save();

    res.json({
      success: true,
      message: 'Sync data retrieved successfully',
      data: {
        syncTime: new Date().toISOString(),
        tables: syncData
      }
    });

  } catch (error) {
    console.error('Sync pull error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during sync pull'
    });
  }
});

/**
 * @route   GET /api/mobile/sync/status/:deviceId
 * @desc    Get sync status for device
 * @access  Private
 */
router.get('/sync/status/:deviceId', [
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

    // Get sync queue status
    const pendingSyncs = await SyncQueue.countDocuments({
      deviceId,
      status: 'pending'
    });

    const failedSyncs = await SyncQueue.countDocuments({
      deviceId,
      status: 'failed'
    });

    const lastSyncTime = device.lastSyncAt;

    res.json({
      success: true,
      data: {
        deviceId,
        lastSyncTime,
        pendingSyncs,
        failedSyncs,
        syncHealth: pendingSyncs === 0 && failedSyncs === 0 ? 'healthy' : 'issues_detected'
      }
    });

  } catch (error) {
    console.error('Sync status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching sync status'
    });
  }
});

/**
 * @route   POST /api/mobile/sync/resolve-conflict
 * @desc    Resolve sync conflicts
 * @access  Private (Device Authenticated)
 */
router.post('/sync/resolve-conflict', [
  authenticateToken,
  body('syncId').isString().notEmpty(),
  body('resolution').isIn(['server_wins', 'client_wins', 'manual_merge']),
  body('resolutionData').optional().isObject(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { syncId, resolution, resolutionData } = req.body;
    const userId = req.user.id;

    const syncItem = await SyncQueue.findById(syncId);
    if (!syncItem || syncItem.userId.toString() !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Sync item not found'
      });
    }

    // Update conflict resolution
    syncItem.conflictResolution.strategy = resolution;
    syncItem.conflictResolution.resolved = true;
    syncItem.conflictResolution.resolvedBy = userId;
    syncItem.conflictResolution.resolvedAt = new Date();

    if (resolutionData) {
      syncItem.data = resolutionData;
    }

    await syncItem.save();

    res.json({
      success: true,
      message: 'Conflict resolved successfully',
      data: {
        syncId,
        resolution,
        resolvedAt: syncItem.conflictResolution.resolvedAt
      }
    });

  } catch (error) {
    console.error('Conflict resolution error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error resolving conflict'
    });
  }
});

/**
 * @route   POST /api/mobile/notifications/register-token
 * @desc    Register push notification token
 * @access  Private (Device Authenticated)
 */
router.post('/notifications/register-token', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('pushToken').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, pushToken } = req.body;
    const userId = req.user.id;

    const device = await UserDevice.findOneAndUpdate(
      { deviceId, userId, isActive: true },
      { pushToken },
      { new: true }
    );

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    res.json({
      success: true,
      message: 'Push notification token registered successfully'
    });

  } catch (error) {
    console.error('Push token registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error registering push token'
    });
  }
});

module.exports = router;