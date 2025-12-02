const express = require('express');
const {
  PerformanceMetric,
  TeamPerformance,
  Benchmark
} = require('../models/PerformanceMetrics');

const router = express.Router();

// GET /api/analytics/performance - Get performance metrics
router.get('/performance', async (req, res) => {
  try {
    const { 
      userType,
      userId,
      timePeriod = 'monthly',
      startDate,
      endDate,
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {};
    if (userType) query.userType = userType;
    if (userId) query.userId = userId;
    if (timePeriod) query.timePeriod = timePeriod;
    
    if (startDate || endDate) {
      query.periodStart = startDate ? { $gte: new Date(startDate) } : new Date(0);
      query.periodEnd = endDate ? { $lte: new Date(endDate) } : new Date();
    }

    const metrics = await PerformanceMetric
      .find(query)
      .populate('userId', 'username email role department')
      .sort({ periodStart: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await PerformanceMetric.countDocuments(query);

    res.json({
      success: true,
      data: metrics,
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

// POST /api/analytics/performance - Create performance metric record
router.post('/performance', async (req, res) => {
  try {
    const {
      userId,
      userType,
      timePeriod,
      periodStart,
      periodEnd,
      metrics,
      categorySpecificMetrics,
      goals = {}
    } = req.body;

    const metricId = `METRIC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Generate comparative analysis
    const comparativeAnalysis = await generateComparativeAnalysis(userId, userType, metrics);

    const performanceMetric = new PerformanceMetric({
      metricId,
      userId,
      userType,
      timePeriod,
      periodStart,
      periodEnd,
      metrics,
      categorySpecificMetrics,
      comparativeAnalysis,
      goals
    });

    await performanceMetric.save();

    res.status(201).json({
      success: true,
      data: performanceMetric
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/performance/:userId - Get performance for specific user
router.get('/performance/:userId', async (req, res) => {
  try {
    const { 
      timePeriod = 'monthly',
      limit = 12,
      includeComparisons = true 
    } = req.query;

    const metrics = await PerformanceMetric
      .find({ 
        userId: req.params.userId,
        timePeriod 
      })
      .sort({ periodStart: -1 })
      .limit(parseInt(limit));

    if (metrics.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No performance metrics found for this user'
      });
    }

    let comparisons = {};
    if (includeComparisons === 'true') {
      comparisons = await getUserComparisons(req.params.userId);
    }

    const trendAnalysis = calculateTrendAnalysis(metrics);

    res.json({
      success: true,
      data: {
        metrics,
        trendAnalysis,
        comparisons
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/analytics/performance/:metricId - Update performance metric
router.put('/performance/:metricId', async (req, res) => {
  try {
    const metric = await PerformanceMetric.findOneAndUpdate(
      { metricId: req.params.metricId },
      req.body,
      { new: true, runValidators: true }
    ).populate('userId', 'username email');

    if (!metric) {
      return res.status(404).json({
        success: false,
        error: 'Performance metric not found'
      });
    }

    res.json({
      success: true,
      data: metric
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/performance/team/:teamId - Get team performance
router.get('/performance/team/:teamId', async (req, res) => {
  try {
    const { 
      timePeriod = 'monthly',
      includeMembers = true 
    } = req.query;

    const team = await TeamPerformance
      .findOne({ teamId: req.params.teamId })
      .populate('manager', 'username email');

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team performance data not found'
      });
    }

    let memberMetrics = {};
    if (includeMembers === 'true') {
      memberMetrics = await PerformanceMetric.find({
        userId: { $in: team.teamComposition.members.map(m => m.userId) },
        timePeriod
      }).populate('userId', 'username email role').sort({ periodStart: -1 });
    }

    res.json({
      success: true,
      data: {
        team,
        memberMetrics
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/performance/team - Create team performance record
router.post('/performance/team', async (req, res) => {
  try {
    const {
      teamName,
      teamType,
      department,
      location,
      teamComposition,
      collectiveMetrics,
      manager
    } = req.body;

    const teamId = `TEAM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const teamPerformance = new TeamPerformance({
      teamId,
      teamName,
      teamType,
      department,
      location,
      teamComposition,
      collectiveMetrics,
      manager
    });

    await teamPerformance.save();

    res.status(201).json({
      success: true,
      data: teamPerformance
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/benchmarks - Get benchmarks
router.get('/benchmarks', async (req, res) => {
  try {
    const { 
      category,
      userType,
      scope = 'national',
      status = 'active',
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (category) query.category = category;
    if (userType) query.userType = userType;
    if (scope) query.scope = scope;
    if (status) query.status = status;

    const benchmarks = await Benchmark
      .find(query)
      .populate('creator', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Benchmark.countDocuments(query);

    res.json({
      success: true,
      data: benchmarks,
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

// POST /api/analytics/benchmarks - Create benchmark
router.post('/benchmarks', async (req, res) => {
  try {
    const {
      benchmarkName,
      category,
      scope,
      userType,
      metric,
      standards,
      data,
      comparators = {},
      factors,
      applicability,
      recommendations = {}
    } = req.body;

    const benchmarkId = `BENCHMARK_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const benchmark = new Benchmark({
      benchmarkId,
      benchmarkName,
      category,
      scope,
      userType,
      metric,
      standards,
      data,
      comparisons: comparators,
      factors,
      applicability,
      recommendations,
      creator: req.user.id,
      status: 'active'
    });

    await benchmark.save();

    res.status(201).json({
      success: true,
      data: benchmark
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/performance/summary - Get performance summary
router.get('/performance/summary', async (req, res) => {
  try {
    const { 
      userType,
      timeRange = '30d',
      department 
    } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    const matchQuery = {
      periodStart: { $gte: startDate, $lte: endDate }
    };

    if (userType) matchQuery.userType = userType;

    // Get performance statistics
    const performanceStats = await PerformanceMetric.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$userType',
          avgEfficiency: { $avg: '$metrics.efficiency.productivity' },
          avgQuality: { $avg: '$metrics.quality.accuracyScore' },
          totalUsers: { $sum: 1 },
          avgTasksCompleted: { $avg: '$metrics.productivity.tasksCompleted' }
        }
      }
    ]);

    // Get top performers
    const topPerformers = await PerformanceMetric
      .find(matchQuery)
      .populate('userId', 'username email role department')
      .sort({ 'metrics.quality.accuracyScore': -1 })
      .limit(10)
      .select('userId userType metrics categorySpecificMetrics');

    res.json({
      success: true,
      data: {
        statistics: performanceStats,
        topPerformers,
        timeRange: { startDate, endDate },
        criteria: { userType, department }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/performance/rankings - Get performance rankings
router.get('/performance/rankings', async (req, res) => {
  try {
    const { 
      userType,
      timePeriod = 'monthly',
      rankingType = 'overall',
      limit = 50 
    } = req.query;

    const query = { userType, timePeriod };
    
    // Get latest period data
    const latestPeriod = await PerformanceMetric.findOne(query)
      .sort({ periodEnd: -1 })
      .select('periodStart periodEnd');

    if (!latestPeriod) {
      return res.status(404).json({
        success: false,
        error: 'No performance data found for specified criteria'
      });
    }

    query.periodStart = latestPeriod.periodStart;
    query.periodEnd = latestPeriod.periodEnd;

    let sortField = 'metrics.efficiency.productivity';
    switch (rankingType) {
      case 'efficiency':
        sortField = 'metrics.efficiency.productivity';
        break;
      case 'quality':
        sortField = 'metrics.quality.accuracyScore';
        break;
      case 'workload':
        sortField = 'metrics.workload.totalCases';
        break;
      default:
        sortField = 'metrics.efficiency.productivity';
    }

    const rankings = await PerformanceMetric
      .find(query)
      .populate('userId', 'username email role department')
      .sort({ [sortField]: -1 })
      .limit(parseInt(limit))
      .select('userId userType metrics categorySpecificMetrics comparativeAnalysis');

    // Add ranking positions
    rankings.forEach((metric, index) => {
      metric.ranking = index + 1;
    });

    res.json({
      success: true,
      data: {
        rankings,
        period: {
          startDate: latestPeriod.periodStart,
          endDate: latestPeriod.periodEnd
        },
        rankingType
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/performance/trends - Get performance trends
router.get('/performance/trends', async (req, res) => {
  try {
    const { 
      userId,
      userType,
      metric = 'overall',
      periods = 12 
    } = req.query;

    const query = {};
    if (userId) query.userId = userId;
    if (userType) query.userType = userType;

    const trends = await PerformanceMetric
      .find(query)
      .populate('userId', 'username email role')
      .sort({ periodStart: -1 })
      .limit(parseInt(periods));

    // Calculate trend analysis
    const trendAnalysis = calculateTrendAnalysis(trends);

    res.json({
      success: true,
      data: {
        trends,
        analysis: trendAnalysis,
        periods: parseInt(periods)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper functions
async function generateComparativeAnalysis(userId, userType, metrics) {
  // Get department average
  const departmentAvg = await PerformanceMetric.aggregate([
    { $match: { userType } },
    { 
      $group: { 
        _id: null, 
        avgProductivity: { $avg: '$metrics.efficiency.productivity' },
        avgQuality: { $avg: '$metrics.quality.accuracyScore' }
      }
    }
  ]);

  // Get system average
  const systemAvg = await PerformanceMetric.aggregate([
    { 
      $group: { 
        _id: null, 
        avgProductivity: { $avg: '$metrics.efficiency.productivity' },
        avgQuality: { $avg: '$metrics.quality.accuracyScore' }
      }
    }
  ]);

  return {
    peerAverage: departmentAvg[0] || { avgProductivity: 0, avgQuality: 0 },
    departmentAverage: departmentAvg[0] || { avgProductivity: 0, avgQuality: 0 },
    systemAverage: systemAvg[0] || { avgProductivity: 0, avgQuality: 0 },
    ranking: { department: 0, system: 0 },
    percentile: 0
  };
}

async function getUserComparisons(userId) {
  // Get user's latest performance
  const userPerformance = await PerformanceMetric
    .findOne({ userId })
    .sort({ periodEnd: -1 });

  if (!userPerformance) return {};

  // Get peer performance
  const peerPerformance = await PerformanceMetric.find({
    userType: userPerformance.userType,
    periodEnd: userPerformance.periodEnd,
    userId: { $ne: userId }
  });

  return {
    userScore: userPerformance.metrics?.efficiency?.productivity || 0,
    peerAverage: peerPerformance.length > 0 ? 
      peerPerformance.reduce((sum, p) => sum + (p.metrics?.efficiency?.productivity || 0), 0) / peerPerformance.length : 0,
    peerCount: peerPerformance.length
  };
}

function calculateTrendAnalysis(metrics) {
  if (metrics.length < 2) {
    return {
      direction: 'insufficient_data',
      confidence: 0,
      volatility: 0
    };
  }

  const sortedMetrics = metrics.sort((a, b) => new Date(a.periodStart) - new Date(b.periodStart));
  
  // Calculate trend using linear regression
  const n = sortedMetrics.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  
  sortedMetrics.forEach((metric, index) => {
    const value = metric.metrics?.efficiency?.productivity || 0;
    sumX += index;
    sumY += value;
    sumXY += index * value;
    sumXX += index * index;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  
  let direction = 'stable';
  if (slope > 0.1) direction = 'improving';
  else if (slope < -0.1) direction = 'declining';
  
  // Calculate volatility (standard deviation)
  const mean = sumY / n;
  const variance = sortedMetrics.reduce((sum, metric) => {
    const value = metric.metrics?.efficiency?.productivity || 0;
    return sum + Math.pow(value - mean, 2);
  }, 0) / n;
  const volatility = Math.sqrt(variance);

  return {
    direction,
    momentum: slope,
    volatility,
    seasonality: false, // Would need more sophisticated analysis
    forecast: {
      nextPeriod: mean + slope,
      confidence: Math.min(95, Math.max(5, (1 - volatility / mean) * 100)),
      factors: ['historical_trend', 'seasonal_pattern']
    }
  };
}

module.exports = router;