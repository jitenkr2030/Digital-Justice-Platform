/**
 * Governance & Compliance - Routes Index
 * Main router for all governance and compliance endpoints
 * 
 * @author MiniMax Agent
 * @version 1.0.0
 * @date 2025-11-22
 */

const express = require('express');
const democraticOversight = require('./democraticOversight');
const publicFeedback = require('./publicFeedback');
const regulatoryCompliance = require('./regulatoryCompliance');

const router = express.Router();

// Mount all governance and compliance routes
router.use('/oversight', democraticOversight);
router.use('/feedback', publicFeedback);
router.use('/compliance', regulatoryCompliance);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    module: 'Governance & Compliance',
    version: '1.0.0',
    timestamp: new Date(),
    features: [
      'Democratic Oversight',
      'Public Feedback System',
      'Automated Compliance Checking',
      'Regulatory Update Integration',
      'Cross-Jurisdiction Compatibility',
      'International Standard Compliance'
    ]
  });
});

// Get module statistics
router.get('/statistics', async (req, res) => {
  try {
    const {
      CitizenOversight,
      JudicialPerformance,
      PoliceAccountability,
      BudgetTransparency,
      PublicFeedback,
      ComplianceRule,
      RegulatoryUpdate,
      CrossJurisdiction,
      InternationalStandard
    } = require('../../models/governance');
    
    // Get basic statistics for all models
    const stats = await Promise.all([
      CitizenOversight.countDocuments({}),
      JudicialPerformance.countDocuments({}),
      PoliceAccountability.countDocuments({}),
      BudgetTransparency.countDocuments({}),
      PublicFeedback.countDocuments({}),
      ComplianceRule.countDocuments({}),
      RegulatoryUpdate.countDocuments({}),
      CrossJurisdiction.countDocuments({}),
      InternationalStandard.countDocuments({})
    ]);
    
    res.json({
      citizenOversightDashboards: stats[0],
      judicialPerformanceRecords: stats[1],
      policeAccountabilityRecords: stats[2],
      budgetTransparencyRecords: stats[3],
      publicFeedbackEntries: stats[4],
      complianceRules: stats[5],
      regulatoryUpdates: stats[6],
      crossJurisdictionFrameworks: stats[7],
      internationalStandards: stats[8],
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Documentation endpoint
router.get('/docs', (req, res) => {
  res.json({
    module: 'Governance & Compliance',
    version: '1.0.0',
    description: 'Comprehensive democratic oversight and regulatory compliance framework',
    endpoints: {
      oversight: {
        base: '/api/governance/oversight',
        description: 'Democratic oversight endpoints',
        endpoints: [
          'GET /dashboards - Get oversight dashboards',
          'GET /dashboard/:dashboardId - Get specific dashboard',
          'POST /dashboard - Create new dashboard',
          'PUT /dashboard/:dashboardId - Update dashboard',
          'GET /public/:dashboardType - Get public dashboard data'
        ]
      },
      judicial: {
        base: '/api/governance/oversight/judicial',
        description: 'Judicial performance metrics',
        endpoints: [
          'GET /performance - Get judicial performance data',
          'GET /performance/:judgeId - Get specific judge performance',
          'POST /performance - Create performance record',
          'PUT /performance/:judgeId/:year/:quarter - Update performance',
          'GET /analytics - Get performance analytics'
        ]
      },
      police: {
        base: '/api/governance/oversight/police',
        description: 'Police accountability tracking',
        endpoints: [
          'GET /accountability - Get police accountability data',
          'GET /accountability/:officerId - Get specific officer data',
          'POST /accountability - Create accountability record',
          'GET /public-summary - Get public accountability summary'
        ]
      },
      budget: {
        base: '/api/governance/oversight/budget',
        description: 'Budget transparency',
        endpoints: [
          'GET /transparency - Get budget transparency data',
          'GET /transparency/:budgetId - Get specific budget data',
          'POST /transparency - Create budget record',
          'PUT /expenditure/:budgetId - Update budget expenditure',
          'GET /public-summary - Get public budget summary'
        ]
      },
      feedback: {
        base: '/api/governance/feedback',
        description: 'Public feedback system',
        endpoints: [
          'POST /submit - Submit new feedback',
          'POST /anonymous - Submit anonymous feedback',
          'GET /track/:feedbackId - Track feedback status',
          'GET /all - Get all feedback (admin)',
          'GET /category/:category - Get feedback by category',
          'PUT /:feedbackId/status - Update feedback status',
          'GET /analytics - Get feedback analytics',
          'GET /alerts - Get feedback alerts'
        ]
      },
      compliance: {
        base: '/api/governance/compliance',
        description: 'Regulatory compliance',
        endpoints: [
          'GET /rules - Get compliance rules',
          'GET /rule/:ruleId - Get specific rule',
          'POST /rule - Create compliance rule',
          'POST /check/:ruleId - Trigger compliance check',
          'POST /bulk-check - Run bulk compliance check',
          'GET /dashboard - Get compliance dashboard'
        ]
      },
      updates: {
        base: '/api/governance/updates',
        description: 'Regulatory updates',
        endpoints: [
          'GET /all - Get all regulatory updates',
          'POST /submit - Submit new update',
          'PUT /:updateId/review - Review update',
          'GET /:updateId/status - Get update status'
        ]
      },
      jurisdiction: {
        base: '/api/governance/jurisdiction',
        description: 'Cross-jurisdiction compatibility',
        endpoints: [
          'GET /compatibility - Get compatibility matrix',
          'POST /assess - Assess jurisdiction compatibility',
          'GET /data-exchange - Get data exchange protocols'
        ]
      },
      standards: {
        base: '/api/governance/standards',
        description: 'International standards',
        endpoints: [
          'GET /all - Get all international standards',
          'GET /:standardId - Get specific standard',
          'POST /:standardId/assess - Perform compliance assessment',
          'GET /dashboard - Get standards dashboard'
        ]
      }
    },
    security: {
      authentication: 'JWT token required for most endpoints',
      authorization: 'Role-based access control',
      rateLimiting: 'Applied to sensitive operations',
      auditLogging: 'All actions logged with blockchain trails'
    },
    compliance: {
      dataProtection: 'GDPR, RTI Act compliance',
      accessibility: 'WCAG 2.1 AA compliant',
      security: 'AES-256 encryption, blockchain audit trails',
      standards: 'ISO 27001, Basel III, FATF, UNODC'
    }
  });
});

module.exports = router;