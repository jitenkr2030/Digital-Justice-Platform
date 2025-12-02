const express = require('express');
const {
  TransparencyDashboard,
  PublicStatistics,
  FreedomOfInformation,
  PublicData
} = require('../models/TransparencyFOI');

const router = express.Router();

// GET /api/analytics/transparency/dashboards - Get transparency dashboards
router.get('/transparency/dashboards', async (req, res) => {
  try {
    const { 
      category,
      visibility = 'public',
      status = 'active',
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (category) query.category = category;
    if (visibility) query.visibility = visibility;
    if (status) query.status = status;

    const dashboards = await TransparencyDashboard
      .find(query)
      .populate('creator', 'username email')
      .populate('approval.approvedBy', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await TransparencyDashboard.countDocuments(query);

    res.json({
      success: true,
      data: dashboards,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/transparency/dashboards - Create transparency dashboard
router.post('/transparency/dashboards', async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      data,
      filters = {},
      aggregation,
      sharing = {}
    } = req.body;

    const dashboardId = `TRANS_DASH_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const dashboard = new TransparencyDashboard({
      dashboardId,
      title,
      description,
      category,
      data,
      filters,
      aggregation,
      sharing,
      creator: req.user.id,
      visibility: 'public',
      status: 'active'
    });

    await dashboard.save();

    res.status(201).json({
      success: true,
      data: dashboard
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/transparency/public - Get public transparency dashboards
router.get('/transparency/public', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const publicDashboards = await TransparencyDashboard
      .find({ 
        visibility: 'public',
        status: 'active',
        'approval.approved': true
      })
      .select('dashboardId title description category data analytics')
      .populate('creator', 'username')
      .sort({ 'analytics.views.total': -1, createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: publicDashboards
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/transparency/dashboards/:dashboardId - Get specific dashboard
router.get('/transparency/dashboards/:dashboardId', async (req, res) => {
  try {
    const dashboard = await TransparencyDashboard
      .findOne({ dashboardId: req.params.dashboardId })
      .populate('creator', 'username email')
      .populate('approval.approvedBy', 'username email');

    if (!dashboard) {
      return res.status(404).json({
        success: false,
        error: 'Dashboard not found'
      });
    }

    // Increment view count
    dashboard.analytics.views.total += 1;
    dashboard.analytics.views.trends.push({
      date: new Date(),
      views: 1
    });
    
    await dashboard.save();

    res.json({
      success: true,
      data: dashboard
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/public-statistics - Get public statistics
router.get('/public-statistics', async (req, res) => {
  try {
    const { 
      category,
      subcategory,
      scope = 'national',
      timeRange = 'monthly',
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {
      category,
      subcategory,
      'geographic.scope': scope
    };

    const statistics = await PublicStatistics
      .find(query)
      .sort({ lastUpdated: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await PublicStatistics.countDocuments(query);

    // Group by category for summary
    const categorySummary = await PublicStatistics.aggregate([
      { $match: { 'geographic.scope': scope } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgValue: { $avg: '$data.value' },
          latest: { $max: '$lastUpdated' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        statistics,
        summary: categorySummary
      },
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/public-statistics - Create public statistic
router.post('/public-statistics', async (req, res) => {
  try {
    const {
      category,
      subcategory,
      title,
      description,
      data,
      metadata,
      temporal,
      geographic,
      aggregation,
      trends = {},
      comparison = {},
      visualization = {}
    } = req.body;

    const statsId = `STATS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const statistic = new PublicStatistics({
      statsId,
      category,
      subcategory,
      title,
      description,
      data,
      metadata,
      temporal,
      geographic,
      aggregation,
      trends,
      comparison,
      visualization
    });

    await statistic.save();

    res.status(201).json({
      success: true,
      data: statistic
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/public-data - Get public datasets
router.get('/public-data', async (req, res) => {
  try {
    const { 
      category,
      format,
      tags,
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {
      'accessibility.download.allowed': true
    };
    
    if (category) query.category = category;
    if (format) query.format = format;
    if (tags) query['metadata.tags'] = { $in: tags.split(',') };

    const datasets = await PublicData
      .find(query)
      .populate('maintenance.owner', 'username email')
      .sort({ lastUpdated: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await PublicData.countDocuments(query);

    res.json({
      success: true,
      data: datasets,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/public-data - Create public dataset
router.post('/public-data', async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      format,
      content,
      metadata,
      accessibility,
      data,
      licensing,
      privacy,
      maintenance
    } = req.body;

    const dataId = `PUB_DATA_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const dataset = new PublicData({
      dataId,
      title,
      description,
      category,
      format,
      content,
      metadata,
      accessibility,
      data,
      licensing,
      privacy,
      maintenance
    });

    await dataset.save();

    res.status(201).json({
      success: true,
      data: dataset
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/foi/applications - Get FOI/RTI applications
router.get('/foi/applications', async (req, res) => {
  try {
    const { 
      status,
      category,
      urgency,
      applicantIdentity,
      startDate,
      endDate,
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (status) query['processing.status'] = status;
    if (category) query['request.category'] = category;
    if (urgency) query['request.urgency'] = urgency;
    if (applicantIdentity) query['applicant.identity'] = applicantIdentity;
    
    if (startDate || endDate) {
      query['processing.timeline.received'] = {};
      if (startDate) query['processing.timeline.received'].$gte = new Date(startDate);
      if (endDate) query['processing.timeline.received'].$lte = new Date(endDate);
    }

    const applications = await FreedomOfInformation
      .find(query)
      .populate('applicant.verification.verifiedBy', 'username email')
      .populate('processing.assigned.officer', 'username email')
      .populate('approval.approvers', 'username email')
      .populate('communication.from', 'username email')
      .sort({ 'processing.timeline.received': -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await FreedomOfInformation.countDocuments(query);

    res.json({
      success: true,
      data: applications,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/foi/applications - Create FOI/RTI application
router.post('/foi/applications', async (req, res) => {
  try {
    const {
      applicant,
      request,
      processing = {},
      automation = {}
    } = req.body;

    const rtiId = `RTI_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const applicationNumber = `RTI/${new Date().getFullYear()}/${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;

    const foiApplication = new FreedomOfInformation({
      rtiId,
      applicationNumber,
      applicant,
      request,
      processing: {
        ...processing,
        status: 'received',
        timeline: {
          received: new Date()
        }
      },
      automation
    });

    await foiApplication.save();

    // Auto-acknowledge if configured
    if (automation.aiClassification) {
      foiApplication.processing.status = 'acknowledged';
      foiApplication.processing.timeline.acknowledged = new Date();
      await foiApplication.save();
    }

    res.status(201).json({
      success: true,
      data: foiApplication
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/foi/applications/:rtiId/acknowledge - Acknowledge FOI application
router.post('/foi/applications/:rtiId/acknowledge', async (req, res) => {
  try {
    const { query = '' } = req.body;

    const application = await FreedomOfInformation.findOneAndUpdate(
      { rtiId: req.params.rtiId },
      {
        'processing.status': 'acknowledged',
        'processing.timeline.acknowledged': new Date(),
        'communication': {
          type: 'ack',
          date: new Date(),
          from: req.user.id,
          to: 'applicant',
          subject: 'Application Acknowledged',
          content: `Your RTI application ${application.applicationNumber} has been acknowledged.`,
          read: false
        }
      },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'FOI application not found'
      });
    }

    res.json({
      success: true,
      data: application,
      message: 'Application acknowledged successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/foi/applications/:rtiId/decision - Make decision on FOI application
router.post('/foi/applications/:rtiId/decision', async (req, res) => {
  try {
    const {
      outcome,
      reasoning,
      conditions = [],
      fees,
      format,
      delivery,
      extensions = {}
    } = req.body;

    const application = await FreedomOfInformation.findOneAndUpdate(
      { rtiId: req.params.rtiId },
      {
        'processing.status': 'decision_pending',
        'processing.timeline.decision': new Date(),
        decision: {
          outcome,
          reasoning,
          conditions,
          fees,
          format,
          delivery
        },
        communication: {
          type: 'decision',
          date: new Date(),
          from: req.user.id,
          to: 'applicant',
          subject: 'Decision on Your RTI Application',
          content: `Decision: ${outcome}\nReasoning: ${reasoning}`,
          read: false
        }
      },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'FOI application not found'
      });
    }

    res.json({
      success: true,
      data: application,
      message: 'Decision recorded successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/foi/dashboard - Get FOI dashboard statistics
router.get('/foi/dashboard', async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    // Application statistics
    const appStats = await FreedomOfInformation.aggregate([
      {
        $match: {
          'processing.timeline.received': { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$processing.status',
          count: { $sum: 1 },
          avgProcessingTime: {
            $avg: {
              $divide: [
                { $subtract: ['$processing.timeline.decision', '$processing.timeline.received'] },
                1000 * 60 * 60 * 24 // Convert to days
              ]
            }
          }
        }
      }
    ]);

    // Category breakdown
    const categoryBreakdown = await FreedomOfInformation.aggregate([
      {
        $match: {
          'processing.timeline.received': { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$request.category',
          count: { $sum: 1 }
        }
      }
    ]);

    // Timeline statistics
    const timelineStats = await FreedomOfInformation.aggregate([
      {
        $match: {
          'processing.timeline.received': { $gte: startDate },
          'processing.timeline.decision': { $ne: null }
        }
      },
      {
        $addFields: {
          processingDays: {
            $divide: [
              { $subtract: ['$processing.timeline.decision', '$processing.timeline.received'] },
              1000 * 60 * 60 * 24
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgProcessingDays: { $avg: '$processingDays' },
          minProcessingDays: { $min: '$processingDays' },
          maxProcessingDays: { $max: '$processingDays' }
        }
      }
    ]);

    // Upcoming deadlines
    const upcomingDeadlines = await FreedomOfInformation.find({
      'processing.deadline.initial': {
        $gte: new Date(),
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next 7 days
      },
      'processing.status': { $nin: ['closed', 'information_provided'] }
    }).select('applicationNumber request.subject processing.deadline');

    const dashboard = {
      applicationStats: appStats,
      categoryBreakdown,
      timelineStats: timelineStats[0] || {},
      upcomingDeadlines,
      compliance: {
        onTimeRate: calculateOnTimeRate(appStats),
        avgProcessingDays: timelineStats[0]?.avgProcessingDays || 0
      },
      timeRange,
      lastUpdated: new Date()
    };

    res.json({
      success: true,
      data: dashboard
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/transparency/metrics - Get transparency metrics
router.get('/transparency/metrics', async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    // Dashboard metrics
    const dashboardMetrics = await TransparencyDashboard.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalDashboards: { $sum: 1 },
          totalViews: { $sum: '$analytics.views.total' },
          avgEngagement: { $avg: '$analytics.engagement.avgTime' }
        }
      }
    ]);

    // Public data metrics
    const dataMetrics = await PublicData.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalDatasets: { $sum: 1 },
          totalDownloads: { $sum: '$usage.downloads' },
          totalAPIcalls: { $sum: '$usage.apiCalls' }
        }
      }
    ]);

    // FOI metrics
    const foiMetrics = await FreedomOfInformation.aggregate([
      {
        $match: {
          'processing.timeline.received': { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalApplications: { $sum: 1 },
          avgProcessingDays: {
            $avg: {
              $divide: [
                { $subtract: ['$processing.timeline.decision', '$processing.timeline.received'] },
                1000 * 60 * 60 * 24
              ]
            }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        dashboards: dashboardMetrics[0] || {},
        publicData: dataMetrics[0] || {},
        foi: foiMetrics[0] || {},
        timeRange
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/public/overview - Get public transparency overview
router.get('/public/overview', async (req, res) => {
  try {
    // Public statistics overview
    const publicStats = await PublicStatistics.countDocuments({
      'geographic.scope': 'national'
    });

    // Public datasets
    const publicDatasets = await PublicData.countDocuments({
      'accessibility.download.allowed': true
    });

    // Active dashboards
    const activeDashboards = await TransparencyDashboard.countDocuments({
      visibility: 'public',
      status: 'active'
    });

    // FOI statistics
    const foiStats = await FreedomOfInformation.aggregate([
      {
        $group: {
          _id: '$processing.status',
          count: { $sum: 1 }
        }
      }
    ]);

    const overview = {
      statistics: publicStats,
      datasets: publicDatasets,
      dashboards: activeDashboards,
      foiApplications: {
        total: foiStats.reduce((sum, stat) => sum + stat.count, 0),
        byStatus: foiStats
      },
      lastUpdated: new Date()
    };

    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper functions
function calculateOnTimeRate(appStats) {
  const total = appStats.reduce((sum, stat) => sum + stat.count, 0);
  const onTime = appStats.filter(stat => stat._id === 'decision_pending' || stat._id === 'information_provided').reduce((sum, stat) => sum + stat.count, 0);
  return total > 0 ? (onTime / total) * 100 : 0;
}

module.exports = router;