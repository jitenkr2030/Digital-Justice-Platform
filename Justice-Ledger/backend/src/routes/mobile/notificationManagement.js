const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { MobileNotification, UserDevice, GeoFence } = require('../models/MobileApplications');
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
 * @route   POST /api/mobile/notifications/send
 * @desc    Send notification to user device
 * @access  Private (System/Admin)
 */
router.post('/notifications/send', [
  authenticateToken,
  body('userId').isString().notEmpty(),
  body('deviceId').isString().notEmpty(),
  body('title').isString().notEmpty(),
  body('body').isString().notEmpty(),
  body('type').isIn(['case_update', 'hearing_reminder', 'urgent', 'system', 'geo_fence']),
  body('priority').optional().isIn(['low', 'normal', 'high', 'urgent']),
  handleValidationErrors
], async (req, res) => {
  try {
    const { 
      userId, 
      deviceId, 
      title, 
      body: notificationBody, 
      type, 
      priority = 'normal',
      data,
      scheduledFor,
      actionButtons,
      imageUrl,
      deepLink 
    } = req.body;

    // Check if user has permission to send notifications
    const senderRole = req.user.role;
    if (!['admin', 'system'].includes(senderRole)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions to send notifications'
      });
    }

    // Verify device exists and is active
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Create notification record
    const notification = new MobileNotification({
      userId,
      deviceId,
      title,
      body: notificationBody,
      type,
      priority,
      data: data || {},
      scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
      actionButtons: actionButtons || [],
      imageUrl,
      deepLink
    });

    await notification.save();

    // Simulate push notification sending (integrate with FCM/APNs in production)
    const pushResult = await simulatePushNotification(device.pushToken, notification);

    if (pushResult.success) {
      notification.sentAt = new Date();
      await notification.save();

      res.json({
        success: true,
        message: 'Notification sent successfully',
        data: {
          notificationId: notification._id,
          sentAt: notification.sentAt,
          deliveryStatus: 'sent'
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send push notification',
        error: pushResult.error
      });
    }

  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sending notification'
    });
  }
});

// Helper function to simulate push notification sending
async function simulatePushNotification(pushToken, notification) {
  // In production, integrate with Firebase Cloud Messaging (FCM) or Apple Push Notification Service (APNs)
  try {
    if (!pushToken) {
      return { success: false, error: 'No push token available' };
    }

    // Simulate successful sending
    return { 
      success: true, 
      messageId: `msg-${Date.now()}`,
      timestamp: new Date()
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * @route   GET /api/mobile/notifications/:deviceId
 * @desc    Get notifications for device
 * @access  Private
 */
router.get('/notifications/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;
    const { 
      limit = 20, 
      offset = 0, 
      unreadOnly = false, 
      type,
      priority 
    } = req.query;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Build query
    let query = { userId, deviceId };
    
    if (unreadOnly === 'true') {
      query.readAt = { $exists: false };
    }
    
    if (type) {
      query.type = type;
    }
    
    if (priority) {
      query.priority = priority;
    }

    const notifications = await MobileNotification.find(query)
      .sort({ sentAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .select('-data'); // Exclude large data object unless needed

    const total = await MobileNotification.countDocuments(query);

    res.json({
      success: true,
      data: {
        notifications,
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: (parseInt(offset) + parseInt(limit)) < total
        },
        unreadCount: await MobileNotification.countDocuments({
          userId,
          deviceId,
          readAt: { $exists: false }
        })
      }
    });

  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching notifications'
    });
  }
});

/**
 * @route   PUT /api/mobile/notifications/:notificationId/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.put('/notifications/:notificationId/read', [
  authenticateToken,
  param('notificationId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;

    const notification = await MobileNotification.findOneAndUpdate(
      { _id: notificationId, userId },
      { readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: {
        notificationId,
        readAt: notification.readAt
      }
    });

  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error marking notification as read'
    });
  }
});

/**
 * @route   PUT /api/mobile/notifications/read-all/:deviceId
 * @desc    Mark all notifications as read for device
 * @access  Private
 */
router.put('/notifications/read-all/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Mark all unread notifications as read
    const result = await MobileNotification.updateMany(
      { userId, deviceId, readAt: { $exists: false } },
      { readAt: new Date() }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read',
      data: {
        updatedCount: result.modifiedCount
      }
    });

  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error marking notifications as read'
    });
  }
});

/**
 * @route   DELETE /api/mobile/notifications/:notificationId
 * @desc    Delete notification
 * @access  Private
 */
router.delete('/notifications/:notificationId', [
  authenticateToken,
  param('notificationId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;

    const notification = await MobileNotification.findOneAndDelete({
      _id: notificationId,
      userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });

  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting notification'
    });
  }
});

/**
 * @route   POST /api/mobile/notifications/geo-fence-alert
 * @desc    Send geo-fence entry/exit alert
 * @access  Private (System)
 */
router.post('/notifications/geo-fence-alert', [
  authenticateToken,
  body('userId').isString().notEmpty(),
  body('deviceId').isString().notEmpty(),
  body('fenceId').isString().notEmpty(),
  body('alertType').isIn(['entry', 'exit', 'dwell']),
  body('coordinates').isObject(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { userId, deviceId, fenceId, alertType, coordinates } = req.body;

    // Check if user has permission to send alerts
    const senderRole = req.user.role;
    if (!['admin', 'system', 'police_officer'].includes(senderRole)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions to send geo-fence alerts'
      });
    }

    // Get geo-fence details
    const geoFence = await GeoFence.findById(fenceId);
    if (!geoFence) {
      return res.status(404).json({
        success: false,
        message: 'Geo-fence not found'
      });
    }

    // Verify device exists
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Create geo-fence alert notification
    const alertMessages = {
      entry: `Entered ${geoFence.name} (${geoFence.purpose})`,
      exit: `Exited ${geoFence.name} (${geoFence.purpose})`,
      dwell: `Dwelling alert at ${geoFence.name}`
    };

    const notification = new MobileNotification({
      userId,
      deviceId,
      title: `Geo-fence Alert: ${geoFence.name}`,
      body: alertMessages[alertType],
      type: 'geo_fence',
      priority: geoFence.purpose === 'crime_scene' ? 'high' : 'normal',
      data: {
        fenceId,
        fenceName: geoFence.name,
        purpose: geoFence.purpose,
        alertType,
        coordinates
      }
    });

    await notification.save();

    // Send push notification if fence has alerts enabled
    if (geoFence.alerts[alertType]) {
      const pushResult = await simulatePushNotification(device.pushToken, notification);
      
      if (pushResult.success) {
        notification.sentAt = new Date();
        await notification.save();
      }
    }

    res.json({
      success: true,
      message: 'Geo-fence alert processed',
      data: {
        alertType,
        fenceName: geoFence.name,
        notificationId: notification._id,
        alertSent: geoFence.alerts[alertType]
      }
    });

  } catch (error) {
    console.error('Geo-fence alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing geo-fence alert'
    });
  }
});

/**
 * @route   GET /api/mobile/notifications/stats/:deviceId
 * @desc    Get notification statistics for device
 * @access  Private
 */
router.get('/notifications/stats/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Get notification statistics
    const totalNotifications = await MobileNotification.countDocuments({ userId, deviceId });
    const unreadNotifications = await MobileNotification.countDocuments({ 
      userId, 
      deviceId, 
      readAt: { $exists: false } 
    });
    
    const notificationsByType = await MobileNotification.aggregate([
      { $match: { userId: userId, deviceId: deviceId } },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const notificationsByPriority = await MobileNotification.aggregate([
      { $match: { userId: userId, deviceId: deviceId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const recentActivity = await MobileNotification.find({
      userId,
      deviceId
    })
    .sort({ sentAt: -1 })
    .limit(5)
    .select('title type priority sentAt readAt');

    res.json({
      success: true,
      data: {
        summary: {
          total: totalNotifications,
          unread: unreadNotifications,
          read: totalNotifications - unreadNotifications
        },
        byType: notificationsByType,
        byPriority: notificationsByPriority,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Notification stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching notification statistics'
    });
  }
});

/**
 * @route   POST /api/mobile/notifications/urgent-broadcast
 * @desc    Send urgent broadcast to multiple users
 * @access  Private (Admin only)
 */
router.post('/notifications/urgent-broadcast', [
  authenticateToken,
  body('userIds').isArray().notEmpty(),
  body('title').isString().notEmpty(),
  body('body').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { userIds, title, body: notificationBody } = req.body;

    // Check admin permissions
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions for urgent broadcast'
      });
    }

    const results = [];
    const errors = [];

    // Send to all specified users
    for (const userId of userIds) {
      try {
        // Get user's active devices
        const devices = await UserDevice.find({ userId, isActive: true, pushToken: { $exists: true, $ne: null } });

        for (const device of devices) {
          const notification = new MobileNotification({
            userId,
            deviceId: device.deviceId,
            title,
            body: notificationBody,
            type: 'urgent',
            priority: 'urgent',
            data: { broadcast: true, broadcastTime: new Date() }
          });

          await notification.save();

          // Send push notification
          const pushResult = await simulatePushNotification(device.pushToken, notification);
          
          if (pushResult.success) {
            notification.sentAt = new Date();
            await notification.save();
            results.push({ userId, deviceId: device.deviceId, status: 'sent' });
          } else {
            errors.push({ userId, deviceId: device.deviceId, error: pushResult.error });
          }
        }

      } catch (error) {
        console.error(`Error sending broadcast to user ${userId}:`, error);
        errors.push({ userId, error: error.message });
      }
    }

    res.json({
      success: true,
      message: 'Urgent broadcast processed',
      data: {
        totalRecipients: userIds.length,
        successful: results.length,
        failed: errors.length,
        results,
        errors
      }
    });

  } catch (error) {
    console.error('Urgent broadcast error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing urgent broadcast'
    });
  }
});

module.exports = router;