const express = require('express');
const {
  ComplianceReport,
  RegulatoryRequirement,
  ComplianceStatus
} = require('../models/ComplianceReporting');

const router = express.Router();

// GET /api/analytics/compliance/reports - Get compliance reports
router.get('/compliance/reports', async (req, res) => {
  try {
    const { 
      complianceType,
      jurisdiction,
      status = 'scheduled',
      frequency,
      startDate,
      endDate,
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (complianceType) query.complianceType = complianceType;
    if (jurisdiction) query.jurisdiction = jurisdiction;
    if (status) query.status = status;
    if (frequency) query.frequency = frequency;
    
    if (startDate || endDate) {
      query['schedule.dueDate'] = {};
      if (startDate) query['schedule.dueDate'].$gte = new Date(startDate);
      if (endDate) query['schedule.dueDate'].$lte = new Date(endDate);
    }

    const reports = await ComplianceReport
      .find(query)
      .populate('approval.approvers.userId', 'username email')
      .populate('approval.finalApproval.approvedBy', 'username email')
      .populate('workflow.steps.assignedTo', 'username email')
      .sort({ 'schedule.dueDate': 1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await ComplianceReport.countDocuments(query);

    res.json({
      success: true,
      data: reports,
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

// POST /api/analytics/compliance/reports - Create compliance report
router.post('/compliance/reports', async (req, res) => {
  try {
    const {
      reportName,
      complianceType,
      jurisdiction,
      reportingAuthority,
      frequency,
      schedule,
      dataRequirements,
      automation = {},
      workflow = {}
    } = req.body;

    const reportId = `COMP_REP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const report = new ComplianceReport({
      reportId,
      reportName,
      complianceType,
      jurisdiction,
      reportingAuthority,
      frequency,
      schedule,
      dataRequirements,
      automation,
      workflow,
      audit: {
        createdBy: req.user.id
      }
    });

    await report.save();

    res.status(201).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/analytics/compliance/reports/:reportId/generate - Generate compliance report
router.put('/compliance/compliance/reports/:reportId/generate', async (req, res) => {
  try {
    const report = await ComplianceReport.findOne({ reportId: req.params.reportId });
    
    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Compliance report not found'
      });
    }

    // Update status to generating
    report.status = 'generating';
    await report.save();

    // Generate report content (simulated)
    const generatedContent = await generateComplianceReportContent(report);
    
    report.content = generatedContent.content;
    report.automation.generation.lastGenerated = new Date();
    report.status = 'review';
    
    await report.save();

    res.json({
      success: true,
      data: report,
      message: 'Report generated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/compliance/reports/:reportId/submit - Submit compliance report
router.post('/compliance/reports/:reportId/submit', async (req, res) => {
  try {
    const { submission = {} } = req.body;

    const report = await ComplianceReport.findOneAndUpdate(
      { reportId: req.params.reportId },
      {
        status: 'submitted',
        schedule: {
          ...report.schedule,
          submissionDate: new Date()
        },
        submission
      },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Compliance report not found'
      });
    }

    res.json({
      success: true,
      data: report,
      message: 'Report submitted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/compliance/requirements - Get regulatory requirements
router.get('/compliance/requirements', async (req, res) => {
  try {
    const { 
      type,
      authority,
      status = 'active',
      applicability,
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {};
    if (type) query.type = type;
    if (authority) query['authority.acronym'] = authority;
    if (status) query.status = status;
    if (applicability) query['applicability.departments'] = { $in: [applicability] };

    const requirements = await RegulatoryRequirement
      .find(query)
      .populate('stakeholder.owner', 'username email')
      .populate('stakeholder.reviewers', 'username email')
      .populate('stakeholder.approvers', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await RegulatoryRequirement.countDocuments(query);

    res.json({
      success: true,
      data: requirements,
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

// POST /api/analytics/compliance/requirements - Create regulatory requirement
router.post('/compliance/requirements', async (req, res) => {
  try {
    const {
      title,
      description,
      authority,
      regulation,
      type,
      applicability,
      requirements,
      reporting,
      automation = {},
      stakeholder
    } = req.body;

    const requirementId = `REQ_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const requirement = new RegulatoryRequirement({
      requirementId,
      title,
      description,
      authority,
      regulation,
      type,
      applicability,
      requirements,
      reporting,
      automation,
      stakeholder,
      status: 'draft'
    });

    await requirement.save();

    res.status(201).json({
      success: true,
      data: requirement
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/compliance/status - Get compliance status
router.get('/compliance/status', async (req, res) => {
  try {
    const { 
      entityType,
      entityId,
      requirementId,
      complianceStatus,
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {};
    if (entityType) query.entityType = entityType;
    if (entityId) query.entityId = entityId;
    if (requirementId) query.requirementId = requirementId;
    if (complianceStatus) query['compliance.status'] = complianceStatus;

    const statuses = await ComplianceStatus
      .find(query)
      .populate('evidence.verification.verifier', 'username email')
      .populate('corrective.actions.assignedTo', 'username email')
      .populate('violations.resolvedBy', 'username email')
      .sort({ 'compliance.lastAssessment': -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await ComplianceStatus.countDocuments(query);

    res.json({
      success: true,
      data: statuses,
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

// POST /api/analytics/compliance/status - Create compliance status record
router.post('/compliance/status', async (req, res) => {
  try {
    const {
      entityType,
      entityId,
      requirementId,
      compliance,
      evidence = {},
      violations = [],
      corrective = {},
      monitoring = {}
    } = req.body;

    const statusId = `COMP_STATUS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const status = new ComplianceStatus({
      statusId,
      entityType,
      entityId,
      requirementId,
      compliance,
      evidence,
      violations,
      corrective,
      monitoring
    });

    await status.save();

    res.status(201).json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/compliance/dashboard - Get compliance dashboard data
router.get('/compliance/dashboard', async (req, res) => {
  try {
    const { 
      department,
      timeRange = '30d' 
    } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    // Overall compliance metrics
    const overallCompliance = await ComplianceStatus.aggregate([
      {
        $group: {
          _id: '$compliance.status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Recent violations
    const recentViolations = await ComplianceStatus.aggregate([
      {
        $match: {
          'violations.discovered': { $gte: startDate }
        }
      },
      {
        $unwind: '$violations'
      },
      {
        $match: {
          'violations.discovered': { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$violations.severity',
          count: { $sum: 1 },
          totalPenalty: { $sum: '$violations.penalty' }
        }
      }
    ]);

    // Upcoming reports
    const upcomingReports = await ComplianceReport.find({
      'schedule.dueDate': { 
        $gte: new Date(),
        $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // Next 30 days
      },
      status: { $nin: ['submitted', 'accepted'] }
    }).sort({ 'schedule.dueDate': 1 });

    // Compliance trends
    const complianceTrends = await ComplianceStatus.aggregate([
      {
        $match: {
          'compliance.lastAssessment': { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$compliance.lastAssessment' },
            month: { $month: '$compliance.lastAssessment' },
            status: '$compliance.status'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Department compliance breakdown
    const departmentCompliance = await ComplianceStatus.aggregate([
      {
        $group: {
          _id: '$entityType',
          compliant: {
            $sum: {
              $cond: [{ $eq: ['$compliance.status', 'compliant'] }, 1, 0]
            }
          },
          nonCompliant: {
            $sum: {
              $cond: [{ $eq: ['$compliance.status', 'non_compliant'] }, 1, 0]
            }
          },
          partial: {
            $sum: {
              $cond: [{ $eq: ['$compliance.status', 'partial'] }, 1, 0]
            }
          },
          total: { $sum: 1 }
        }
      }
    ]);

    const dashboard = {
      overallCompliance,
      recentViolations,
      upcomingReports: upcomingReports.length,
      reportDetails: upcomingReports,
      complianceTrends,
      departmentCompliance,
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

// GET /api/analytics/compliance/alerts - Get compliance alerts
router.get('/compliance/alerts', async (req, res) => {
  try {
    const { 
      severity,
      resolved = false,
      timeRange = '7d' 
    } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    // Find overdue reports
    const overdueReports = await ComplianceReport.find({
      'schedule.dueDate': { $lt: new Date() },
      status: { $nin: ['submitted', 'accepted', 'overdue'] }
    }).select('reportId reportName schedule.dueDate complianceType jurisdiction');

    // Find critical violations
    const criticalViolations = await ComplianceStatus.find({
      'violations.severity': 'critical',
      'violations.resolved': { $exists: false }
    }).select('statusId entityId entityType violations severity');

    // Find compliance expirations (next 30 days)
    const expiringCompliance = await ComplianceStatus.find({
      'certification.expiry': {
        $gte: new Date(),
        $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      },
      'certification.valid': true
    }).select('statusId entityId entityType certification.expiry');

    const alerts = [
      ...overdueReports.map(report => ({
        type: 'overdue_report',
        severity: 'high',
        message: `Report "${report.reportName}" is overdue`,
        entityId: report.reportId,
        category: 'reporting',
        date: report.schedule.dueDate
      })),
      ...criticalViolations.map(violation => ({
        type: 'critical_violation',
        severity: 'critical',
        message: `Critical compliance violation in ${violation.entityType}`,
        entityId: violation.statusId,
        category: 'violation',
        date: new Date()
      })),
      ...expiringCompliance.map(compliance => ({
        type: 'certification_expiring',
        severity: 'medium',
        message: `Certification expiring soon for ${compliance.entityType}`,
        entityId: compliance.statusId,
        category: 'certification',
        date: compliance.certification.expiry
      }))
    ];

    // Filter by severity if specified
    const filteredAlerts = severity ? 
      alerts.filter(alert => alert.severity === severity) : alerts;

    // Sort by severity and date
    filteredAlerts.sort((a, b) => {
      const severityOrder = { critical: 3, high: 2, medium: 1, low: 0 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });

    res.json({
      success: true,
      data: {
        alerts: filteredAlerts,
        summary: {
          total: filteredAlerts.length,
          critical: filteredAlerts.filter(a => a.severity === 'critical').length,
          high: filteredAlerts.filter(a => a.severity === 'high').length,
          medium: filteredAlerts.filter(a => a.severity === 'medium').length,
          low: filteredAlerts.filter(a => a.severity === 'low').length
        },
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

// POST /api/analytics/compliance/automate/:reportId - Trigger automated report generation
router.post('/compliance/automate/:reportId', async (req, res) => {
  try {
    const report = await ComplianceReport.findOne({ reportId: req.params.reportId });
    
    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Compliance report not found'
      });
    }

    if (!report.automation.isAutomated) {
      return res.status(400).json({
        success: false,
        error: 'Report is not configured for automation'
      });
    }

    // Update automation status
    report.automation.dataCollection.nextCollection = new Date();
    report.status = 'generating';
    await report.save();

    // Simulate data collection and processing
    const automationResult = await processAutomationWorkflow(report);
    
    report.content = automationResult.content;
    report.automation.generation.lastGenerated = new Date();
    report.status = 'review';
    
    await report.save();

    res.json({
      success: true,
      data: report,
      message: 'Automated report generation initiated'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper functions
async function generateComplianceReportContent(report) {
  // This would contain actual logic to gather data and generate report content
  // For now, returning mock content
  
  const sampleData = {
    executiveSummary: `Compliance report for ${report.complianceType} covering the period.`,
    keyFindings: [
      'Overall compliance rate: 95%',
      '2 minor violations identified and resolved',
      'All mandatory reports submitted on time'
    ],
    recommendations: [
      'Continue current compliance procedures',
      'Consider additional training for staff'
    ],
    statistics: {
      totalCases: 150,
      complianceRate: 95,
      violations: 2,
      resolvedViolations: 2
    },
    trends: {
      direction: 'improving',
      confidence: 85
    },
    concerns: []
  };

  return {
    content: sampleData
  };
}

async function processAutomationWorkflow(report) {
  // Simulate data collection
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    content: {
      executiveSummary: 'Automated compliance report generated successfully.',
      keyFindings: ['Data collected from multiple sources', 'Compliance metrics calculated'],
      statistics: {
        totalRecords: 1000,
        complianceRate: 98.5
      }
    },
    processed: true,
    timestamp: new Date()
  };
}

module.exports = router;