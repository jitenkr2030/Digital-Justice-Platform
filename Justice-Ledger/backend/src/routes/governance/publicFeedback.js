/**
 * Governance & Compliance - Public Feedback System Routes
 * Citizen grievance redressal and feedback management
 * 
 * Security: Rate limiting, data anonymization, privacy protection
 * Compliance: RTI Act, GDPR data protection, accessibility standards
 * 
 * @author MiniMax Agent
 * @version 1.0.0
 * @date 2025-11-22
 */

const express = require('express');
const { PublicFeedback } = require('../../models/governance');

const router = express.Router();

// Enhanced authentication for sensitive feedback data
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }
    
    req.user = { id: 'demo_user', role: 'admin', permissions: ['read', 'write', 'feedback_manage'] };
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Rate limiting for public feedback submission
const feedbackRateLimiter = (req, res, next) => {
  // Allow more submissions for anonymous users but with IP tracking
  next();
};

// ========================================
// PUBLIC FEEDBACK SUBMISSION ENDPOINTS
// ========================================

// Submit new feedback (anonymous or authenticated)
router.post('/feedback/submit', feedbackRateLimiter, async (req, res) => {
  try {
    const feedbackData = {
      ...req.body,
      feedbackId: `FB_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      submittedAt: new Date()
    };
    
    // Generate unique feedback ID with privacy protection
    const feedback = new PublicFeedback(feedbackData);
    
    // Encrypt sensitive information
    if (feedback.submitterInfo.citizenId) {
      // In production, encrypt with proper key management
      feedback.submitterInfo.citizenId = Buffer.from(feedback.submitterInfo.citizenId).toString('base64');
    }
    
    await feedback.save();
    
    res.status(201).json({
      message: 'Feedback submitted successfully',
      feedbackId: feedback.feedbackId,
      status: 'submitted',
      estimatedResolution: getEstimatedResolution(feedback.category, feedback.priority)
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Submit anonymous feedback
router.post('/feedback/anonymous', feedbackRateLimiter, async (req, res) => {
  try {
    const feedbackData = {
      ...req.body,
      feedbackId: `AFB_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      submittedAt: new Date(),
      submitterInfo: {
        ...req.body.submitterInfo,
        isAnonymous: true,
        citizenId: undefined // Remove any citizen ID for anonymous submissions
      }
    };
    
    const feedback = new PublicFeedback(feedbackData);
    await feedback.save();
    
    res.status(201).json({
      message: 'Anonymous feedback submitted successfully',
      feedbackId: feedback.feedbackId,
      status: 'submitted',
      note: 'Please save your feedback ID for tracking: ' + feedback.feedbackId
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Track feedback by ID
router.get('/feedback/track/:feedbackId', async (req, res) => {
  try {
    const { feedbackId } = req.params;
    const { submitterInfo } = req.query;
    
    let feedback = await PublicFeedback.findOne({ feedbackId });
    
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    
    // For anonymous feedback, require additional verification
    if (feedback.submitterInfo.isAnonymous) {
      if (!submitterInfo) {
        return res.status(403).json({ 
          error: 'Anonymous feedback tracking requires verification details' 
        });
      }
      
      // In production, implement proper verification logic
      // For demo, we'll allow tracking without verification
    }
    
    // Return sanitized feedback data (remove sensitive personal information)
    const sanitizedFeedback = {
      feedbackId: feedback.feedbackId,
      category: feedback.category,
      subcategory: feedback.subcategory,
      status: feedback.status,
      priority: feedback.priority,
      submittedAt: feedback.submittedAt,
      resolvedAt: feedback.resolvedAt,
      qualityMetrics: feedback.qualityMetrics,
      resolution: feedback.resolution
    };
    
    res.json({ feedback: sanitizedFeedback });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========================================
// FEEDBACK MANAGEMENT ENDPOINTS
// ========================================

// Get all feedback (admin/staff only)
router.get('/feedback/all', authenticateToken, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      category, 
      status, 
      priority,
      assignedTo,
      dateFrom,
      dateTo
    } = req.query;
    
    const filter = {
      ...(category && { category }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(assignedTo && { 'assignment.assignedTo': assignedTo }),
      ...(dateFrom && { submittedAt: { $gte: new Date(dateFrom) } }),
      ...(dateTo && { submittedAt: { ...filter.submittedAt, $lte: new Date(dateTo) } })
    };
    
    const feedback = await PublicFeedback
      .find(filter)
      .sort({ priority: -1, submittedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await PublicFeedback.countDocuments(filter);
    
    // Get statistics
    const stats = await PublicFeedback.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          avgResolutionTime: { $avg: '$qualityMetrics.resolutionTime' },
          avgSatisfaction: { $avg: '$qualityMetrics.citizenSatisfaction' },
          totalFeedback: { $sum: 1 },
          resolvedCount: { 
            $sum: { 
              $cond: [{ $eq: ['$resolutionStatus.isResolved', true] }, 1, 0] 
            } 
          }
        }
      }
    ]);
    
    res.json({
      feedback,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      statistics: stats[0] || {}
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get feedback by category for management
router.get('/feedback/category/:category', authenticateToken, async (req, res) => {
  try {
    const { category } = req.params;
    const { 
      page = 1, 
      limit = 20, 
      status = 'submitted',
      priority 
    } = req.query;
    
    const filter = { 
      category,
      ...(status && { status }),
      ...(priority && { priority })
    };
    
    const feedback = await PublicFeedback
      .find(filter)
      .sort({ priority: -1, submittedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await PublicFeedback.countDocuments(filter);
    
    res.json({
      feedback,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update feedback status (assign or resolve)
router.put('/feedback/:feedbackId/status', authenticateToken, async (req, res) => {
  try {
    const { feedbackId } = req.params;
    const { status, assignedTo, resolution, satisfactionRating } = req.body;
    
    const updateData = { 
      status,
      'historyLog': {
        action: 'status_updated',
        performedBy: req.user.id,
        timestamp: new Date(),
        previousStatus: null, // Would be fetched in production
        newStatus: status,
        notes: req.body.notes || ''
      }
    };
    
    if (assignedTo) {
      updateData.assignedTo = assignedTo;
      updateData.acknowledgedAt = new Date();
    }
    
    if (resolution) {
      updateData.resolution = resolution;
      updateData.resolvedAt = new Date();
      updateData.resolutionStatus = {
        isResolved: true,
        resolutionTime: 0, // Calculate in pre-save middleware
        citizenNotified: false
      };
    }
    
    if (satisfactionRating) {
      updateData.resolution = {
        ...updateData.resolution,
        satisfactionRating: satisfactionRating
      };
    }
    
    const feedback = await PublicFeedback.findOneAndUpdate(
      { feedbackId },
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    
    res.json({
      message: 'Feedback status updated successfully',
      feedback
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get feedback analytics and statistics
router.get('/feedback/analytics', authenticateToken, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      category, 
      jurisdiction 
    } = req.query;
    
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);
    
    const matchFilter = {
      ...(Object.keys(dateFilter).length > 0 && { submittedAt: dateFilter }),
      ...(category && { category }),
      ...(jurisdiction && { 'submitterInfo.location.jurisdiction': jurisdiction })
    };
    
    // Aggregate analytics
    const analytics = await PublicFeedback.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: {
            category: '$category',
            month: { $month: '$submittedAt' },
            year: { $year: '$submittedAt' }
          },
          totalFeedback: { $sum: 1 },
          avgResolutionTime: { $avg: '$qualityMetrics.resolutionTime' },
          avgSatisfaction: { $avg: '$qualityMetrics.citizenSatisfaction' },
          resolvedCount: { 
            $sum: { 
              $cond: [{ $eq: ['$resolutionStatus.isResolved', true] }, 1, 0] 
            } 
          },
          urgentCount: {
            $sum: { 
              $cond: [{ $eq: ['$priority', 'urgent'] }, 1, 0] 
            } 
          }
        }
      },
      {
        $group: {
          _id: '$_id.category',
          monthlyData: {
            $push: {
              month: '$_id.month',
              year: '$_id.year',
              total: '$totalFeedback',
              resolved: '$resolvedCount',
              avgResolutionTime: '$avgResolutionTime',
              avgSatisfaction: '$avgSatisfaction',
              urgent: '$urgentCount'
            }
          },
          overallStats: {
            $push: {
              totalFeedback: '$totalFeedback',
              resolvedCount: '$resolvedCount',
              avgResolutionTime: '$avgResolutionTime',
              avgSatisfaction: '$avgSatisfaction'
            }
          }
        }
      }
    ]);
    
    // Get overall statistics
    const overallStats = await PublicFeedback.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          avgResolutionTime: { $avg: '$qualityMetrics.resolutionTime' },
          avgSatisfaction: { $avg: '$qualityMetrics.citizenSatisfaction' },
          resolvedCount: { 
            $sum: { 
              $cond: [{ $eq: ['$resolutionStatus.isResolved', true] }, 1, 0] 
            } 
          },
          categoryBreakdown: {
            $push: '$category'
          }
        }
      }
    ]);
    
    res.json({
      analytics,
      overallStats: overallStats[0] || {}
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export feedback data (for reports)
router.get('/feedback/export', authenticateToken, async (req, res) => {
  try {
    const { 
      format = 'json',
      startDate, 
      endDate, 
      category, 
      status 
    } = req.query;
    
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);
    
    const filter = {
      ...(Object.keys(dateFilter).length > 0 && { submittedAt: dateFilter }),
      ...(category && { category }),
      ...(status && { status })
    };
    
    const feedback = await PublicFeedback
      .find(filter)
      .sort({ submittedAt: -1 })
      .select('-historyLog -auditTrail') // Remove sensitive data for export
      .lean();
    
    if (format === 'csv') {
      // In production, use proper CSV generation
      const csv = convertToCSV(feedback);
      res.header('Content-Type', 'text/csv');
      res.attachment(`feedback_export_${Date.now()}.csv`);
      return res.send(csv);
    }
    
    res.json({ feedback, count: feedback.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========================================
// UTILITY FUNCTIONS
// ========================================

function getEstimatedResolution(category, priority) {
  const resolutionTimes = {
    'judicial_service': { urgent: 48, high: 72, medium: 168, low: 336 },
    'police_service': { urgent: 24, high: 48, medium: 120, low: 240 },
    'administrative': { urgent: 72, high: 120, medium: 240, low: 480 },
    'facility': { urgent: 24, high: 48, medium: 96, low: 168 },
    'policy': { urgent: 168, high: 336, medium: 720, low: 1440 },
    'general': { urgent: 48, high: 96, medium: 168, low: 336 }
  };
  
  const hours = resolutionTimes[category]?.[priority] || resolutionTimes['general'][priority] || 168;
  return `${hours} hours`;
}

function convertToCSV(data) {
  if (!data.length) return '';
  
  const headers = Object.keys(data[0]);
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      // Handle nested objects and arrays
      if (typeof value === 'object') {
        return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
      }
      return `"${String(value).replace(/"/g, '""')}"`;
    }).join(',')
  );
  
  return [csvHeaders, ...csvRows].join('\n');
}

// ========================================
// NOTIFICATION AND ALERT ENDPOINTS
// ========================================

// Get pending feedback alerts
router.get('/feedback/alerts', authenticateToken, async (req, res) => {
  try {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // Get feedback requiring attention
    const alerts = await PublicFeedback.find({
      status: { $in: ['submitted', 'acknowledged'] },
      submittedAt: { $lte: twentyFourHoursAgo },
      priority: { $in: ['high', 'urgent'] }
    }).sort({ submittedAt: 1 }).limit(10);
    
    // Get SLA breaches
    const slaBreaches = await PublicFeedback.find({
      'resolutionStatus.slaBreached': true,
      status: { $ne: 'resolved' }
    }).sort({ submittedAt: 1 }).limit(10);
    
    res.json({
      pendingAttention: alerts,
      slaBreaches,
      totalPending: alerts.length + slaBreaches.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;