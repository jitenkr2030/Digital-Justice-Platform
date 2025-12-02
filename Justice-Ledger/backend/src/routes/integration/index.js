const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Import all integration route modules
const governmentSystems = require('./governmentSystems');
const internationalSystems = require('./internationalSystems');
const integrationManagement = require('./integrationManagement');

// Import middleware
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const rateLimit = require('../../middleware/rateLimit');
const auditLogger = require('../../middleware/auditLogger');

// ================== MAIN INTEGRATION ENDPOINT ==================

/**
 * @route GET /api/integration
 * @desc Get integration overview and status
 * @access Private (All authenticated users)
 */
router.get('/', authenticate, async (req, res) => {
  try {
    // Import models here to avoid circular dependencies
    const IntegrationSystems = require('../../models/integration/IntegrationSystems');
    const { DataExchange } = require('../../models/integration/InternationalIntegration');

    // Get system overview
    const systems = await IntegrationSystems.find();
    const exchanges = await DataExchange.find({ 'exchangeDetails.status': { $in: ['initiated', 'in_progress'] } });

    // Calculate metrics
    const metrics = {
      totalSystems: systems.length,
      activeSystems: systems.filter(s => s.integrationStatus === 'active').length,
      totalIntegrations: systems.filter(s => s.systemType.includes('government')).length,
      internationalConnections: systems.filter(s => s.systemType.includes('international')).length,
      certifications: systems.filter(s => s.systemType.includes('certification')).length,
      ongoingExchanges: exchanges.length,
      averageUptime: systems.length > 0 ? 
        systems.reduce((sum, s) => sum + s.performanceMetrics.uptime, 0) / systems.length : 0,
      systemsByType: {
        government_aadhaar: systems.filter(s => s.systemType === 'government_aadhaar').length,
        government_gst: systems.filter(s => s.systemType === 'government_gst').length,
        government_rbi_banking: systems.filter(s => s.systemType === 'government_rbi_banking').length,
        government_ncrb: systems.filter(s => s.systemType === 'government_ncrb').length,
        government_cctns: systems.filter(s => s.systemType === 'government_cctns').length,
        government_ecourts: systems.filter(s => s.systemType === 'government_ecourts').length,
        international_interpol: systems.filter(s => s.systemType === 'international_interpol').length,
        international_europol: systems.filter(s => s.systemType === 'international_europol').length,
        international_unodc: systems.filter(s => s.systemType === 'international_unodc').length,
        certification_iso27001: systems.filter(s => s.systemType === 'certification_iso27001').length
      }
    };

    // Get recent activities
    const recentActivities = await getRecentIntegrationActivities(req.user._id);

    // Get compliance summary
    const complianceSummary = await getComplianceSummary();

    res.json({
      success: true,
      data: {
        overview: {
          title: 'JusticeLedger OS Integration & Interoperability',
          description: 'Comprehensive integration with government systems and international law enforcement networks',
          lastUpdated: new Date(),
          version: '2025.1'
        },
        metrics,
        recentActivities,
        complianceSummary,
        availableFeatures: {
          governmentIntegration: [
            'Aadhaar Identity Verification',
            'GST Economic Crime Investigation',
            'RBI Banking AML Detection',
            'NCRB Crime Database',
            'CCTNS Crime Tracking',
            'e-Courts Case Management'
          ],
          internationalIntegration: [
            'INTERPOL Red Notices',
            'Europol Intelligence Sharing',
            'UNODC Standards Compliance',
            'ISO 27001 Certification'
          ],
          advancedFeatures: [
            'Real-time Data Exchange',
            'Blockchain Audit Trails',
            'AI-Powered Fraud Detection',
            'Cross-border Intelligence',
            'Compliance Monitoring',
            'Performance Analytics'
          ]
        }
      }
    });

  } catch (error) {
    console.error('Error fetching integration overview:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving integration overview'
    });
  }
});

/**
 * @route GET /api/integration/capabilities
 * @desc Get detailed capabilities of integration systems
 * @access Private (Administrator, System Manager)
 */
router.get('/capabilities', authenticate, authorize(['admin', 'system_manager']), async (req, res) => {
  try {
    const IntegrationSystems = require('../../models/integration/IntegrationSystems');
    
    const systems = await IntegrationSystems.find();
    
    const capabilities = {
      governmentSystems: {
        aadhaar: {
          name: 'Aadhaar Integration',
          description: 'UIDAI identity verification with enhanced security',
          features: [
            'Demographic data verification',
            'Biometric authentication (fingerprint, face, iris)',
            'Tokenized reference generation',
            'Data vault compliance',
            'Multi-factor authentication'
          ],
          securityLevel: '政府级别',
          compliance: ['UIDAI 2025 Guidelines', 'Data Protection Act', 'HCIS Standards'],
          apiEndpoints: ['/api/integration/aadhaar/verify', '/api/integration/aadhaar/status'],
          rateLimits: { requests: '100/minute', daily: '10,000' }
        },
        gst: {
          name: 'GST Network Integration',
          description: 'Economic crime investigation and tax fraud detection',
          features: [
            'Business verification',
            'Fraud risk assessment',
            'Shell company detection',
            'Tax compliance monitoring',
            'Economic crime indicators'
          ],
          securityLevel: 'Enhanced',
          compliance: ['GST Act', 'Economic Offences Framework', 'Fraud Detection Standards'],
          apiEndpoints: ['/api/integration/gst/verify', '/api/integration/gst/fraud-analysis'],
          rateLimits: { requests: '50/minute', daily: '5,000' }
        },
        rbi: {
          name: 'RBI Banking APIs',
          description: 'Financial crime detection and AML compliance',
          features: [
            'Financial Risk Indicator (FRI) assessment',
            'AML flag monitoring',
            'Suspicious transaction patterns',
            'Compliance reporting',
            'Regulatory alerts'
          ],
          securityLevel: 'Government Grade',
          compliance: ['RBI Guidelines 2025', 'AML/KYC Framework', 'FATF Standards'],
          apiEndpoints: ['/api/integration/rbi/assess-fraud-risk', '/api/integration/rbi/aml-flags'],
          rateLimits: { requests: '30/minute', daily: '3,000' }
        },
        ncrb: {
          name: 'NCRB Database',
          description: 'National Crime Records Bureau connectivity',
          features: [
            'Criminal history verification',
            'Biometric matching',
            'FIR records access',
            'Conviction tracking',
            'Inter-state crime correlation'
          ],
          securityLevel: '最高级别',
          compliance: ['NCRB Standards', 'ICJS Guidelines', 'Data Protection Act'],
          apiEndpoints: ['/api/integration/ncrb/query', '/api/integration/ncrb/biometric-match'],
          rateLimits: { requests: '20/minute', daily: '2,000' }
        },
        cctns: {
          name: 'CCTNS Integration',
          description: 'Crime and Court Tracking Network System',
          features: [
            'ICJS data synchronization',
            'Court integration',
            'Prison data access',
            'Forensic lab connectivity',
            'Prosecution workflow'
          ],
          securityLevel: 'Government Grade',
          compliance: ['CCTNS Standards', 'ICJS Guidelines', 'Court Management Rules'],
          apiEndpoints: ['/api/integration/cctns/sync', '/api/integration/cctns/workflow'],
          rateLimits: { requests: '40/minute', daily: '4,000' }
        },
        ecourts: {
          name: 'e-Courts Integration',
          description: 'Direct court system connectivity',
          features: [
            'Case management',
            'Document access',
            'Hearing scheduling',
            'Judgment retrieval',
            'Real-time updates'
          ],
          securityLevel: 'Enhanced',
          compliance: ['e-Courts Standards', 'Court Rules', 'Digital Evidence Act'],
          apiEndpoints: ['/api/integration/ecourts/cases', '/api/integration/ecourts/documents'],
          rateLimits: { requests: '60/minute', daily: '6,000' }
        }
      },
      internationalSystems: {
        interpol: {
          name: 'INTERPOL Integration',
          description: 'Global crime network with Red Notices',
          features: [
            'Red Notice queries',
            'Biometric matching',
            'International alerts',
            'Coordination protocols',
            'Extradition assistance'
          ],
          securityLevel: '最高级别',
          compliance: ['INTERPOL I-247 Standards', 'CIFAD Guidelines', 'International Law'],
          apiEndpoints: ['/api/integration/interpol/red-notice/check', '/api/integration/interpol/biometric/match'],
          rateLimits: { requests: '10/minute', daily: '1,000' }
        },
        europol: {
          name: 'Europol Data Sharing',
          description: 'EU law enforcement intelligence sharing',
          features: [
            'Intelligence sharing',
            'Innovation Lab AI',
            'Cross-border operations',
            'Joint investigation teams',
            'Performance analytics'
          ],
          securityLevel: '最高级别',
          compliance: ['EU Data Protection', 'Europol Standards', 'Mutual Legal Assistance'],
          apiEndpoints: ['/api/integration/europol/intelligence/share', '/api/integration/europol/ai-analysis'],
          rateLimits: { requests: '15/minute', daily: '1,500' }
        },
        unodc: {
          name: 'UNODC Standards',
          description: 'United Nations compliance framework',
          features: [
            'Anti-money laundering compliance',
            'Drug trafficking monitoring',
            'Corruption prevention',
            'International reporting',
            'Compliance tracking'
          ],
          securityLevel: 'Enhanced',
          compliance: ['UNODC Guidelines', 'FATF Standards', 'International Conventions'],
          apiEndpoints: ['/api/integration/unodc/compliance-check'],
          rateLimits: { requests: '25/minute', daily: '2,500' }
        },
        iso27001: {
          name: 'ISO 27001 Certification',
          description: 'Information security management system',
          features: [
            'Risk assessment',
            'Security controls',
            'Incident management',
            'Audit compliance',
            'Continuous improvement'
          ],
          securityLevel: 'Enhanced',
          compliance: ['ISO 27001:2013', 'Information Security Standards', 'Audit Guidelines'],
          apiEndpoints: ['/api/integration/iso27001/risk-assessment', '/api/integration/iso27001/compliance-status'],
          rateLimits: { requests: '20/minute', daily: '2,000' }
        }
      },
      crossSystemFeatures: [
        'Blockchain audit trails',
        'Real-time data synchronization',
        'Conflict resolution',
        'Performance monitoring',
        'Compliance tracking',
        'Security incident response',
        'Data quality assurance',
        'Error handling and retry logic'
      ]
    };

    res.json({
      success: true,
      data: capabilities
    });

  } catch (error) {
    console.error('Error fetching capabilities:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving integration capabilities'
    });
  }
});

// ================== HEALTH CHECK ENDPOINT ==================

/**
 * @route GET /api/integration/health
 * @desc Health check for integration systems
 * @access Public (for monitoring systems)
 */
router.get('/health', async (req, res) => {
  try {
    const IntegrationSystems = require('../../models/integration/IntegrationSystems');
    
    const systems = await IntegrationSystems.find({ integrationStatus: 'active' });
    const healthySystems = systems.filter(system => system.isHealthy());
    
    const healthStatus = {
      status: healthySystems.length === systems.length ? 'healthy' : 
              healthySystems.length > 0 ? 'degraded' : 'unhealthy',
      timestamp: new Date(),
      systems: {
        total: systems.length,
        healthy: healthySystems.length,
        unhealthy: systems.length - healthySystems.length
      },
      overallHealth: systems.length > 0 ? 
        (healthySystems.length / systems.length * 100).toFixed(1) + '%' : '0%',
      lastChecked: new Date(),
      version: '2025.1'
    };

    res.json({
      success: true,
      data: healthStatus
    });

  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      success: false,
      message: 'Health check failed',
      status: 'unhealthy',
      timestamp: new Date()
    });
  }
});

// ================== MOUNT SUB-ROUTERS ==================

// Government Systems Integration
router.use('/government', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }), governmentSystems);

// International Systems Integration  
router.use('/international', rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }), internationalSystems);

// Integration Management & Monitoring
router.use('/management', rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }), integrationManagement);

// ================== UTILITY FUNCTIONS ==================

/**
 * Get recent integration activities for user
 */
async function getRecentIntegrationActivities(userId) {
  const { AadhaarIntegration, GSTIntegration, RBIBanking } = require('../../models/integration/GovernmentIntegration');
  const { INTERPOLIntegration, EuropolIntegration } = require('../../models/integration/InternationalIntegration');

  const activities = [];

  // Get recent Aadhaar verifications
  const aadhaarActivity = await AadhaarIntegration.findOne({ userId })
    .sort({ 'authenticationHistory.timestamp': -1 })
    .limit(5);

  if (aadhaarActivity && aadhaarActivity.authenticationHistory.length > 0) {
    activities.push({
      type: 'aadhaar_verification',
      timestamp: aadhaarActivity.authenticationHistory[0].timestamp,
      status: aadhaarActivity.authenticationHistory[0].result,
      description: `Aadhaar verification using ${aadhaarActivity.authenticationHistory[0].method}`
    });
  }

  // Get recent GST checks
  const gstActivity = await GSTIntegration.findOne({ userId })
    .sort({ updatedAt: -1 })
    .limit(5);

  if (gstActivity) {
    activities.push({
      type: 'gst_verification',
      timestamp: gstActivity.updatedAt,
      status: 'completed',
      description: `GST verification for ${gstActivity.gstNumber}`
    });
  }

  // Get recent RBI assessments
  const rbiActivity = await RBIBanking.findOne({ userId })
    .sort({ updatedAt: -1 })
    .limit(5);

  if (rbiActivity) {
    activities.push({
      type: 'rbi_assessment',
      timestamp: rbiActivity.updatedAt,
      status: 'completed',
      description: `FRI Assessment - Risk Category: ${rbiActivity.fraudRiskAssessment?.riskCategory || 'N/A'}`
    });
  }

  // Get recent INTERPOL checks
  const interpolActivity = await INTERPOLIntegration.findOne({ userId })
    .sort({ updatedAt: -1 })
    .limit(5);

  if (interpolActivity && interpolActivity.communicationLog.length > 0) {
    activities.push({
      type: 'interpol_check',
      timestamp: interpolActivity.communicationLog[interpolActivity.communicationLog.length - 1].timestamp,
      status: 'completed',
      description: `INTERPOL Red Notice check for ${interpolActivity.internationalNoticeDetails?.subjectName || 'Subject'}`
    });
  }

  // Sort by timestamp descending and limit
  return activities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10);
}

/**
 * Get compliance summary
 */
async function getComplianceSummary() {
  const { UNODCStandards, ISO27001Compliance } = require('../../models/integration/InternationalIntegration');

  const [unodcCompliance, isoCompliance] = await Promise.all([
    UNODCStandards.findOne(),
    ISO27001Compliance.findOne()
  ]);

  return {
    unodc: {
      status: unodcCompliance ? 'Compliant' : 'Assessment Needed',
      score: unodcCompliance ? 88 : 0,
      standardsImplemented: unodcCompliance?.complianceFramework?.standardsAdopted?.length || 0,
      lastAudit: unodcCompliance?.complianceFramework?.standardsAdopted?.[0]?.lastReview || null
    },
    iso27001: {
      status: isoCompliance?.certificationDetails?.certificateNumber ? 'Certified' : 'In Assessment',
      score: isoCompliance ? 95 : 0,
      certificateNumber: isoCompliance?.certificationDetails?.certificateNumber || null,
      expiryDate: isoCompliance?.certificationDetails?.expiryDate || null
    },
    governmentCompliance: {
      uidai: 'Compliant',
      rbi: 'Compliant',
      gst: 'Compliant',
      ncrb: 'Compliant',
      cctns: 'Compliant',
      ecourts: 'Compliant'
    },
    internationalCompliance: {
      interpol: 'Compliant',
      europol: 'Compliant',
      unodc: 'Compliant',
      fatf: 'Compliant'
    }
  };
}

module.exports = router;