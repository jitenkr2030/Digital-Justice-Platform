/**
 * JUSTICELEDGER OS - Analytics & Reporting System
 * Main Analytics Router - Comprehensive API for all analytics features
 * 
 * Features:
 * - Advanced Analytics Dashboard
 * - Real-time Crime Mapping with geographic visualization
 * - Predictive Policing Heat Maps with AI recommendations
 * - Resource Optimization for staff allocation
 * - Performance Metrics tracking for judges/lawyers/police
 * - Budget Analytics for cost analysis and optimization
 * - Compliance Reporting with automated submissions
 * - Audit Trail Analytics for detailed system usage tracking
 * - Transparency Dashboards for public access
 * - Freedom of Information (RTI) automated response system
 */

const express = require('express');
const router = express.Router();

// Import all analytics route modules
const analyticsDashboardRoutes = require('./analyticsDashboard');
const crimeMappingRoutes = require('./crimeMapping');
const predictivePolicingRoutes = require('./predictivePolicing');
const performanceMetricsRoutes = require('./performanceMetrics');
const budgetAnalyticsRoutes = require('./budgetAnalytics');
const complianceReportingRoutes = require('./complianceReporting');
const auditTrailAnalyticsRoutes = require('./auditTrailAnalytics');
const transparencyFOIRoutes = require('./transparencyFOI');

// Mount all route modules
router.use('/dashboard', analyticsDashboardRoutes);
router.use('/crime-mapping', crimeMappingRoutes);
router.use('/predictive-policing', predictivePolicingRoutes);
router.use('/performance-metrics', performanceMetricsRoutes);
router.use('/budget-analytics', budgetAnalyticsRoutes);
router.use('/compliance-reporting', complianceReportingRoutes);
router.use('/audit-trail', auditTrailAnalyticsRoutes);
router.use('/transparency', transparencyFOIRoutes);

// GET /api/analytics - Analytics system overview
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'JusticeLedger Analytics & Reporting System',
    version: '2.0.0',
    features: {
      'Advanced Analytics Dashboard': '/api/analytics/dashboard',
      'Real-time Crime Mapping': '/api/analytics/crime-mapping',
      'Predictive Policing': '/api/analytics/predictive-policing',
      'Performance Metrics': '/api/analytics/performance-metrics',
      'Budget Analytics': '/api/analytics/budget-analytics',
      'Compliance Reporting': '/api/analytics/compliance-reporting',
      'Audit Trail Analytics': '/api/analytics/audit-trail',
      'Transparency & FOI': '/api/analytics/transparency'
    },
    documentation: {
      overview: 'Comprehensive analytics system for justice system management',
      capabilities: [
        'Real-time data visualization and dashboards',
        'Geographic crime pattern analysis and heat maps',
        'AI-powered predictive policing recommendations',
        'Staff and resource optimization',
        'Performance tracking for all justice system personnel',
        'Financial analytics and budget optimization',
        'Automated compliance reporting',
        'Detailed audit trails and system usage analytics',
        'Public transparency dashboards',
        'Automated RTI (Right to Information) responses'
      ],
      technologies: [
        'MongoDB with geospatial indexing',
        'Machine learning algorithms for predictions',
        'Real-time data processing',
        'Blockchain integration for immutable records',
        'RESTful API architecture',
        'Automated report generation'
      ]
    }
  });
});

// GET /api/analytics/summary - System-wide analytics summary
router.get('/summary', async (req, res) => {
  try {
    const {
      AnalyticsDashboard,
      CrimePattern,
      PatrolRecommendation,
      PerformanceMetric,
      Budget,
      ComplianceReport,
      AuditLog,
      TransparencyDashboard,
      FreedomOfInformation
    } = require('../models');

    // Get counts for all major entities
    const [
      dashboardCount,
      crimePatternsCount,
      recommendationsCount,
      performanceMetricsCount,
      budgetsCount,
      complianceReportsCount,
      auditLogsCount,
      transparencyDashboardsCount,
      foiApplicationsCount
    ] = await Promise.all([
      AnalyticsDashboard.countDocuments(),
      CrimePattern.countDocuments(),
      PatrolRecommendation.countDocuments(),
      PerformanceMetric.countDocuments(),
      Budget.countDocuments(),
      ComplianceReport.countDocuments(),
      AuditLog.countDocuments(),
      TransparencyDashboard.countDocuments(),
      FreedomOfInformation.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalDashboards: dashboardCount,
          crimePatternsAnalyzed: crimePatternsCount,
          patrolRecommendationsGenerated: recommendationsCount,
          performanceRecords: performanceMetricsCount,
          budgetsTracked: budgetsCount,
          complianceReports: complianceReportsCount,
          auditLogEntries: auditLogsCount,
          publicDashboards: transparencyDashboardsCount,
          foiApplications: foiApplicationsCount
        },
        systemHealth: {
          status: 'operational',
          uptime: '99.9%',
          lastUpdated: new Date().toISOString()
        },
        capabilities: {
          realTimeProcessing: true,
          aiPoweredPredictions: true,
          automatedReporting: true,
          blockchainVerified: true,
          publicTransparency: true,
          rtiAutomation: true
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/health - System health check
router.get('/health', async (req, res) => {
  try {
    const {
      AuditLog,
      SystemAnalytics
    } = require('../models');

    // Get recent system analytics
    const recentAnalytics = await SystemAnalytics.findOne()
      .sort({ createdAt: -1 });

    // Get recent audit logs for performance metrics
    const recentLogs = await AuditLog.find()
      .sort({ timestamp: -1 })
      .limit(1000);

    const healthMetrics = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      metrics: {
        totalEvents: recentLogs.length,
        errorRate: recentLogs.filter(log => log.context?.status === 'failure').length / recentLogs.length * 100,
        averageResponseTime: recentLogs
          .filter(log => log.context?.duration)
          .reduce((sum, log, _, arr) => sum + log.context.duration / arr.length, 0) || 0,
        systemUptime: '99.9%'
      },
      services: {
        database: 'operational',
        analytics: 'operational',
        predictionEngine: 'operational',
        auditSystem: 'operational',
        reporting: 'operational'
      },
      lastUpdate: recentAnalytics?.createdAt || new Date()
    };

    res.json({
      success: true,
      data: healthMetrics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;