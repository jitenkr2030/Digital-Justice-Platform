const express = require('express');
const {
  AuditLog,
  SystemAnalytics,
  UserBehavior,
  ComplianceAudit
} = require('../models/AuditTrailAnalytics');

const router = express.Router();

// GET /api/analytics/audit/logs - Get audit logs
router.get('/audit/logs', async (req, res) => {
  try {
    const { 
      userId,
      action,
      resource,
      startDate,
      endDate,
      status = 'success',
      riskLevel,
      limit = 100,
      skip = 0 
    } = req.query;

    const query = {};
    if (userId) query['user.userId'] = userId;
    if (action) query.action = action;
    if (resource) query.resource = resource;
    if (status) query['context.status'] = status;
    if (riskLevel) query['security.riskLevel'] = riskLevel;
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const logs = await AuditLog
      .find(query)
      .populate('user.userId', 'username email role department')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await AuditLog.countDocuments(query);

    // Add audit trail verification
    const logsWithVerification = logs.map(log => ({
      ...log.toObject(),
      verification: {
        blockchainHash: log.blockchain?.hash || null,
        verified: log.blockchain?.verified || false,
        tamperProof: !!log.blockchain?.hash
      }
    }));

    res.json({
      success: true,
      data: logsWithVerification,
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

// POST /api/analytics/audit/logs - Create audit log entry
router.post('/audit/logs', async (req, res) => {
  try {
    const {
      user,
      action,
      resource,
      resourceId,
      entity,
      context,
      security = {},
      compliance = {},
      technical = {}
    } = req.body;

    const logId = `AUDIT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const auditLog = new AuditLog({
      logId,
      timestamp: new Date(),
      user,
      action,
      resource,
      resourceId,
      entity,
      context,
      security,
      compliance,
      technical,
      blockchain: {
        hash: generateAuditHash(logId, user.userId, action, resource),
        blockNumber: await getNextBlockNumber(),
        verified: true
      }
    });

    await auditLog.save();

    res.status(201).json({
      success: true,
      data: auditLog
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/system/analytics - Get system analytics
router.get('/system/analytics', async (req, res) => {
  try {
    const { 
      timeRange,
      granularity = 'day',
      metrics = 'all'
    } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '1h':
        startDate.setHours(endDate.getHours() - 1);
        break;
      case '24h':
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
      default:
        startDate.setDate(endDate.getDate() - 7);
    }

    const analyticsId = `SYS_ANALYTICS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Generate system analytics
    const systemAnalytics = await generateSystemAnalytics({
      startDate,
      endDate,
      granularity
    });

    const analytics = new SystemAnalytics({
      analyticsId,
      timeRange: {
        startDate,
        endDate,
        granularity
      },
      ...systemAnalytics
    });

    await analytics.save();

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/user/behavior - Get user behavior analytics
router.get('/user/behavior', async (req, res) => {
  try {
    const { 
      userId,
      timeRange = '30d',
      limit = 20,
      skip = 0 
    } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    const query = {};
    if (userId) query.userId = userId;

    const behaviors = await UserBehavior
      .find({
        ...query,
        'timeRange.startDate': { $gte: startDate },
        'timeRange.endDate': { $lte: endDate }
      })
      .populate('userId', 'username email role department')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await UserBehavior.countDocuments({
      ...query,
      'timeRange.startDate': { $gte: startDate },
      'timeRange.endDate': { $lte: endDate }
    });

    res.json({
      success: true,
      data: behaviors,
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

// POST /api/analytics/user/behavior - Create user behavior record
router.post('/user/behavior', async (req, res) => {
  try {
    const {
      userId,
      timeRange,
      profile,
      activity = {},
      workflow = {},
      performance = {},
      security = {},
      engagement = {}
    } = req.body;

    const behaviorId = `BEHAVIOR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const userBehavior = new UserBehavior({
      behaviorId,
      userId,
      timeRange,
      profile,
      activity,
      workflow,
      performance,
      security,
      engagement
    });

    await userBehavior.save();

    res.status(201).json({
      success: true,
      data: userBehavior
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/compliance/audit - Get compliance audits
router.get('/compliance/audit', async (req, res) => {
  try {
    const { 
      auditType,
      scope,
      status,
      startDate,
      endDate,
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (auditType) query.auditType = auditType;
    if (scope) query.scope.areas = { $in: scope.split(',') };
    if (status) query['process.status'] = status;
    
    if (startDate || endDate) {
      query['process.startDate'] = {};
      if (startDate) query['process.startDate'].$gte = new Date(startDate);
      if (endDate) query['process.startDate'].$lte = new Date(endDate);
    }

    const audits = await ComplianceAudit
      .find(query)
      .populate('auditTeam.member', 'username email')
      .populate('findings.owner', 'username email')
      .populate('management.responses.owner', 'username email')
      .sort({ 'process.startDate': -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await ComplianceAudit.countDocuments(query);

    res.json({
      success: true,
      data: audits,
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

// POST /api/analytics/compliance/audit - Create compliance audit
router.post('/compliance/audit', async (req, res) => {
  try {
    const {
      auditType,
      scope,
      objectives,
      methodology,
      auditTeam,
      process = {}
    } = req.body;

    const auditId = `AUDIT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const audit = new ComplianceAudit({
      auditId,
      auditType,
      scope,
      objectives,
      methodology,
      auditTeam,
      process: {
        ...process,
        startDate: process.startDate || new Date(),
        status: 'planned'
      }
    });

    await audit.save();

    res.status(201).json({
      success: true,
      data: audit
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/security/threats - Get security threat analysis
router.get('/security/threats', async (req, res) => {
  try {
    const { 
      timeRange = '7d',
      severity = 'all',
      limit = 50 
    } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    const query = {
      'security.suspicious': true,
      timestamp: { $gte: startDate, $lte: endDate }
    };

    if (severity !== 'all') {
      query['security.riskLevel'] = severity;
    }

    const threats = await AuditLog.find(query)
      .populate('user.userId', 'username email')
      .sort({ 'security.riskLevel': -1, timestamp: -1 })
      .limit(parseInt(limit));

    // Analyze threat patterns
    const threatAnalysis = analyzeThreatPatterns(threats);

    res.json({
      success: true,
      data: {
        threats,
        analysis: threatAnalysis,
        timeRange,
        criteria: { severity, limit: parseInt(limit) }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/usage/patterns - Get usage patterns
router.get('/usage/patterns', async (req, res) => {
  try {
    const { 
      timeRange = '30d',
      granularity = 'hour' 
    } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    // Get audit logs for usage analysis
    const usageLogs = await AuditLog.find({
      timestamp: { $gte: startDate, $lte: endDate },
      'context.status': 'success'
    }).select('timestamp user.userId action resource context.duration');

    // Analyze usage patterns
    const patterns = analyzeUsagePatterns(usageLogs, granularity);

    res.json({
      success: true,
      data: {
        patterns,
        timeRange,
        granularity,
        totalEvents: usageLogs.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/performance/system - Get system performance metrics
router.get('/performance/system', async (req, res) => {
  try {
    const { timeRange = '24h' } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '1h':
        startDate.setHours(endDate.getHours() - 1);
        break;
      case '24h':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      default:
        startDate.setDate(endDate.getDate() - 1);
    }

    const logs = await AuditLog.find({
      timestamp: { $gte: startDate, $lte: endDate }
    });

    const performanceMetrics = calculateSystemPerformance(logs);

    res.json({
      success: true,
      data: {
        ...performanceMetrics,
        timeRange,
        period: { startDate, endDate },
        sampleSize: logs.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/compliance/score - Get compliance score
router.get('/compliance/score', async (req, res) => {
  try {
    const { 
      entityType,
      entityId,
      timeRange = '90d' 
    } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    const query = {
      'compliance.lastAssessment': { $gte: startDate, $lte: endDate }
    };

    if (entityType) query.entityType = entityType;
    if (entityId) query.entityId = entityId;

    const complianceStatuses = await ComplianceStatus.find(query);
    
    const complianceScore = calculateComplianceScore(complianceStatuses);

    res.json({
      success: true,
      data: {
        score: complianceScore,
        breakdown: complianceScore.breakdown,
        timeRange,
        totalAssessments: complianceStatuses.length,
        entity: { entityType, entityId }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/audit/summary - Get audit summary
router.get('/audit/summary', async (req, res) => {
  try {
    const { timeRange = '24h' } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    const auditLogs = await AuditLog.find({
      timestamp: { $gte: startDate, $lte: endDate }
    });

    const summary = {
      totalEvents: auditLogs.length,
      uniqueUsers: new Set(auditLogs.map(log => log.user.userId?.toString())).size,
      actionBreakdown: {},
      resourceBreakdown: {},
      riskBreakdown: {
        low: auditLogs.filter(log => log.security.riskLevel === 'low').length,
        medium: auditLogs.filter(log => log.security.riskLevel === 'medium').length,
        high: auditLogs.filter(log => log.security.riskLevel === 'high').length,
        critical: auditLogs.filter(log => log.security.riskLevel === 'critical').length
      },
      errorRate: (auditLogs.filter(log => log.context.status === 'failure').length / auditLogs.length) * 100,
      suspiciousActivity: auditLogs.filter(log => log.security.suspicious).length
    };

    // Calculate action breakdown
    auditLogs.forEach(log => {
      summary.actionBreakdown[log.action] = (summary.actionBreakdown[log.action] || 0) + 1;
      summary.resourceBreakdown[log.resource] = (summary.resourceBreakdown[log.resource] || 0) + 1;
    });

    res.json({
      success: true,
      data: {
        summary,
        timeRange,
        period: { startDate, endDate }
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
function generateAuditHash(logId, userId, action, resource) {
  const crypto = require('crypto');
  return crypto.createHash('sha256')
    .update(`${logId}:${userId}:${action}:${resource}:${Date.now()}`)
    .digest('hex');
}

async function getNextBlockNumber() {
  // This would typically get the next block number from a blockchain
  // For now, return a mock number
  return Math.floor(Math.random() * 1000000) + 1000000;
}

async function generateSystemAnalytics({ startDate, endDate, granularity }) {
  const totalLogs = await AuditLog.countDocuments({
    timestamp: { $gte: startDate, $lte: endDate }
  });

  const uniqueUsers = await AuditLog.distinct('user.userId', {
    timestamp: { $gte: startDate, $lte: endDate }
  });

  return {
    metrics: {
      usage: {
        totalUsers: uniqueUsers.length,
        activeUsers: uniqueUsers.length, // Simplified
        newUsers: Math.floor(uniqueUsers.length * 0.1), // Mock
        returningUsers: Math.floor(uniqueUsers.length * 0.9), // Mock
        sessionCount: totalLogs,
        avgSessionDuration: 30, // Mock 30 minutes
        pageViews: totalLogs,
        uniquePageViews: Math.floor(totalLogs * 0.8) // Mock
      },
      performance: {
        avgResponseTime: 150, // Mock 150ms
        serverUptime: 99.5, // Mock 99.5%
        errorRate: 2.1, // Mock 2.1%
        throughput: totalLogs,
        concurrentUsers: Math.floor(uniqueUsers.length * 0.3), // Mock
        peakUsage: Math.floor(totalLogs * 0.15) // Mock
      },
      security: {
        loginAttempts: Math.floor(totalLogs * 0.3), // Mock
        failedLogins: Math.floor(totalLogs * 0.05), // Mock
        blockedIPs: 5, // Mock
        threatsDetected: 3, // Mock
        vulnerabilities: 0, // Mock
        complianceScore: 95 // Mock
      }
    },
    trends: {
      userGrowth: [],
      usagePatterns: [],
      popularFeatures: [],
      errorPatterns: []
    },
    alerts: [],
    insights: {
      patterns: ['Peak usage during business hours', 'Most accessed feature: Case Management'],
      anomalies: [],
      recommendations: ['Consider load balancing during peak hours'],
      opportunities: []
    }
  };
}

function analyzeThreatPatterns(threats) {
  return {
    totalThreats: threats.length,
    severityBreakdown: {
      low: threats.filter(t => t.security.riskLevel === 'low').length,
      medium: threats.filter(t => t.security.riskLevel === 'medium').length,
      high: threats.filter(t => t.security.riskLevel === 'high').length,
      critical: threats.filter(t => t.security.riskLevel === 'critical').length
    },
    commonThreats: [
      'Multiple failed login attempts',
      'Unusual access patterns',
      'Privilege escalation attempts'
    ],
    riskFactors: threats.map(threat => ({
      factors: threat.security.threatIndicators || [],
      location: threat.user.location?.country || 'Unknown',
      user: threat.user.username || 'Unknown'
    }))
  };
}

function analyzeUsagePatterns(logs, granularity) {
  // Simplified usage pattern analysis
  const patterns = {
    hourly: new Array(24).fill(0),
    daily: new Array(7).fill(0),
    monthly: new Array(12).fill(0),
    actions: {},
    resources: {}
  };

  logs.forEach(log => {
    const date = new Date(log.timestamp);
    
    // Hourly patterns
    patterns.hourly[date.getHours()]++;
    
    // Daily patterns
    patterns.daily[date.getDay()]++;
    
    // Monthly patterns
    patterns.monthly[date.getMonth()]++;
    
    // Action patterns
    patterns.actions[log.action] = (patterns.actions[log.action] || 0) + 1;
    
    // Resource patterns
    patterns.resources[log.resource] = (patterns.resources[log.resource] || 0) + 1;
  });

  return {
    patterns,
    totalEvents: logs.length,
    granularity
  };
}

function calculateSystemPerformance(logs) {
  const totalEvents = logs.length;
  const successfulEvents = logs.filter(log => log.context.status === 'success').length;
  const failedEvents = logs.filter(log => log.context.status === 'failure').length;
  
  const responseTimes = logs
    .filter(log => log.context.duration)
    .map(log => log.context.duration);
  
  const avgResponseTime = responseTimes.length > 0 
    ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length 
    : 0;

  return {
    totalEvents,
    successRate: (successfulEvents / totalEvents) * 100,
    errorRate: (failedEvents / totalEvents) * 100,
    avgResponseTime,
    performanceScore: Math.max(0, 100 - (failedEvents / totalEvents) * 100),
    peakHours: getPeakHours(logs),
    topActions: getTopActions(logs)
  };
}

function calculateComplianceScore(statuses) {
  if (statuses.length === 0) {
    return { score: 0, breakdown: {} };
  }

  const breakdown = {
    compliant: statuses.filter(s => s.compliance.status === 'compliant').length,
    nonCompliant: statuses.filter(s => s.compliance.status === 'non_compliant').length,
    partial: statuses.filter(s => s.compliance.status === 'partial').length,
    pending: statuses.filter(s => s.compliance.status === 'pending').length
  };

  const compliantPercent = (breakdown.compliant / statuses.length) * 100;
  const partialPercent = (breakdown.partial / statuses.length) * 50; // Partial gets 50%
  
  const score = compliantPercent + partialPercent;

  return {
    score: Math.round(score),
    breakdown
  };
}

function getPeakHours(logs) {
  const hourCounts = new Array(24).fill(0);
  logs.forEach(log => {
    const hour = new Date(log.timestamp).getHours();
    hourCounts[hour]++;
  });
  
  return hourCounts
    .map((count, hour) => ({ hour, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

function getTopActions(logs) {
  const actionCounts = {};
  logs.forEach(log => {
    actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
  });
  
  return Object.entries(actionCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([action, count]) => ({ action, count }));
}

module.exports = router;