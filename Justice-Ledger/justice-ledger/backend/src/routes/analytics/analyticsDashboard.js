const express = require('express');
const {
  AnalyticsDashboard,
  DashboardData
} = require('../models/AnalyticsDashboard');

const router = express.Router();

// GET /api/analytics/dashboards - Get all dashboards
router.get('/dashboards', async (req, res) => {
  try {
    const { type, isActive, limit = 50, skip = 0 } = req.query;
    
    const query = {};
    if (type) query.type = type;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const dashboards = await AnalyticsDashboard
      .find(query)
      .populate('createdBy', 'username email')
      .populate('updatedBy', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await AnalyticsDashboard.countDocuments(query);
    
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

// POST /api/analytics/dashboards - Create new dashboard
router.post('/dashboards', async (req, res) => {
  try {
    const {
      title,
      description,
      type,
      config,
      tags = []
    } = req.body;

    const dashboardId = `DASH_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const dashboard = new AnalyticsDashboard({
      dashboardId,
      title,
      description,
      type,
      config,
      tags,
      createdBy: req.user.id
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

// GET /api/analytics/dashboards/:dashboardId - Get specific dashboard
router.get('/dashboards/:dashboardId', async (req, res) => {
  try {
    const dashboard = await AnalyticsDashboard
      .findOne({ dashboardId: req.params.dashboardId })
      .populate('createdBy', 'username email')
      .populate('updatedBy', 'username email');

    if (!dashboard) {
      return res.status(404).json({
        success: false,
        error: 'Dashboard not found'
      });
    }

    // Get associated data
    const dashboardData = await DashboardData.find({ 
      dashboardId: req.params.dashboardId 
    }).sort({ lastUpdated: -1 });

    res.json({
      success: true,
      data: {
        dashboard,
        data: dashboardData
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/analytics/dashboards/:dashboardId - Update dashboard
router.put('/dashboards/:dashboardId', async (req, res) => {
  try {
    const updateData = {
      ...req.body,
      updatedBy: req.user.id,
      'metadata.lastModified': new Date()
    };

    const dashboard = await AnalyticsDashboard.findOneAndUpdate(
      { dashboardId: req.params.dashboardId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!dashboard) {
      return res.status(404).json({
        success: false,
        error: 'Dashboard not found'
      });
    }

    res.json({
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

// DELETE /api/analytics/dashboards/:dashboardId - Delete dashboard
router.delete('/dashboards/:dashboardId', async (req, res) => {
  try {
    const dashboard = await AnalyticsDashboard.findOneAndUpdate(
      { dashboardId: req.params.dashboardId },
      { isActive: false, updatedBy: req.user.id },
      { new: true }
    );

    if (!dashboard) {
      return res.status(404).json({
        success: false,
        error: 'Dashboard not found'
      });
    }

    res.json({
      success: true,
      message: 'Dashboard deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/dashboards/:dashboardId/data - Get dashboard data
router.get('/dashboards/:dashboardId/data', async (req, res) => {
  try {
    const { 
      dataType = 'real-time',
      startDate,
      endDate,
      granularity = 'day'
    } = req.query;

    const query = {
      dashboardId: req.params.dashboardId
    };

    if (dataType) query.dataType = dataType;
    if (startDate || endDate) {
      query['timeRange.start'] = startDate ? new Date(startDate) : new Date(0);
      query['timeRange.end'] = endDate ? new Date(endDate) : new Date();
    }

    const data = await DashboardData
      .find(query)
      .sort({ lastUpdated: -1 });

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/dashboards/:dashboardId/data - Add dashboard data
router.post('/dashboards/:dashboardId/data', async (req, res) => {
  try {
    const {
      dataType = 'real-time',
      timeRange,
      metrics = [],
      dataPoints = []
    } = req.body;

    const data = new DashboardData({
      dashboardId: req.params.dashboardId,
      dataType,
      timeRange,
      metrics,
      dataPoints,
      lastUpdated: new Date(),
      nextUpdate: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes from now
    });

    await data.save();

    res.status(201).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/widgets - Get available widgets
router.get('/widgets', async (req, res) => {
  try {
    const widgets = [
      {
        widgetId: 'cases_chart',
        widgetType: 'chart',
        title: 'Cases Overview',
        dataSource: 'cases',
        description: 'Visual representation of case statistics'
      },
      {
        widgetId: 'performance_gauge',
        widgetType: 'gauge',
        title: 'Performance Metrics',
        dataSource: 'performance',
        description: 'Key performance indicators'
      },
      {
        widgetId: 'crime_map',
        widgetType: 'map',
        title: 'Crime Heat Map',
        dataSource: 'crime_data',
        description: 'Geographic crime pattern visualization'
      },
      {
        widgetId: 'budget_table',
        widgetType: 'table',
        title: 'Budget Overview',
        dataSource: 'budget',
        description: 'Financial summary and breakdown'
      },
      {
        widgetId: 'efficiency_metric',
        widgetType: 'metric',
        title: 'Efficiency Score',
        dataSource: 'metrics',
        description: 'Current efficiency measurement'
      }
    ];

    res.json({
      success: true,
      data: widgets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/metrics/summary - Get analytics summary
router.get('/metrics/summary', async (req, res) => {
  try {
    const { timeRange = '7d' } = req.query;

    // Calculate time range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }

    // Aggregate data from different sources
    const dashboardCount = await AnalyticsDashboard.countDocuments({ isActive: true });
    const dataCount = await DashboardData.countDocuments({
      'timeRange.start': { $gte: startDate }
    });

    const summary = {
      timeRange,
      totalDashboards: dashboardCount,
      dataPoints: dataCount,
      lastUpdated: new Date(),
      metrics: {
        activeDashboards: dashboardCount,
        recentUpdates: dataCount,
        systemHealth: 95.5, // This would come from system monitoring
        dataQuality: 98.2
      }
    };

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;