const express = require('express');
const axios = require('axios');
const router = express.Router();

// Middleware
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const auditLogger = require('../../middleware/auditLogger');

// Models
const IntegrationSystems = require('../../models/integration/IntegrationSystems');
const { DataExchange } = require('../../models/integration/InternationalIntegration');
const { 
  AadhaarIntegration, 
  GSTIntegration, 
  RBIBanking,
  NCRBDatabase,
  CCTNSIntegration,
  ECourtsIntegration
} = require('../../models/integration/GovernmentIntegration');
const {
  INTERPOLIntegration,
  EuropolIntegration,
  UNODCStandards,
  ISO27001Compliance
} = require('../../models/integration/InternationalIntegration');

// ================== INTEGRATION SYSTEM MANAGEMENT ==================

/**
 * @route GET /api/integration/systems
 * @desc Get all integration systems with their status
 * @access Private (Administrator, System Manager)
 */
router.get('/systems', authenticate, authorize(['admin', 'system_manager']), async (req, res) => {
  try {
    const { 
      systemType, 
      status, 
      page = 1, 
      limit = 20,
      sortBy = 'systemName',
      sortOrder = 'asc'
    } = req.query;

    // Build query
    const query = {};
    if (systemType) query.systemType = systemType;
    if (status) query.integrationStatus = status;

    // Execute query
    const systems = await IntegrationSystems.find(query)
      .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await IntegrationSystems.countDocuments(query);

    // Calculate performance summary
    const performanceSummary = await IntegrationSystems.getPerformanceSummary();

    res.json({
      success: true,
      data: {
        systems,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        performanceSummary,
        summary: {
          total: systems.length,
          active: systems.filter(s => s.integrationStatus === 'active').length,
          inactive: systems.filter(s => s.integrationStatus === 'inactive').length,
          failed: systems.filter(s => s.integrationStatus === 'failed').length
        }
      }
    });

  } catch (error) {
    console.error('Error fetching integration systems:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving integration systems'
    });
  }
});

/**
 * @route POST /api/integration/systems/register
 * @desc Register a new integration system
 * @access Private (Administrator only)
 */
router.post('/systems/register', authenticate, authorize(['admin']), auditLogger, async (req, res) => {
  try {
    const {
      systemName,
      systemType,
      connectionDetails,
      dataMapping,
      complianceStandards
    } = req.body;

    // Validate required fields
    if (!systemName || !systemType || !connectionDetails) {
      return res.status(400).json({
        success: false,
        message: 'System name, type, and connection details are required'
      });
    }

    // Generate unique system ID
    const systemId = generateSystemId(systemType, systemName);

    // Create new integration system
    const integrationSystem = new IntegrationSystems({
      systemId,
      systemName,
      systemType,
      connectionDetails,
      dataMapping: dataMapping || {},
      complianceStandards: complianceStandards || [],
      auditTrail: {
        createdBy: req.user._id,
        blockchainHash: generateBlockchainHash()
      }
    });

    await integrationSystem.save();

    res.status(201).json({
      success: true,
      message: 'Integration system registered successfully',
      data: {
        systemId: integrationSystem.systemId,
        systemName: integrationSystem.systemName,
        systemType: integrationSystem.systemType,
        status: integrationSystem.integrationStatus,
        createdAt: integrationSystem.createdAt
      }
    });

  } catch (error) {
    console.error('Error registering integration system:', error);
    if (error.code === 11000) {
      res.status(409).json({
        success: false,
        message: 'System ID already exists'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Internal server error during system registration'
      });
    }
  }
});

/**
 * @route PUT /api/integration/systems/:systemId/status
 * @desc Update integration system status
 * @access Private (Administrator, System Manager)
 */
router.put('/systems/:systemId/status', authenticate, authorize(['admin', 'system_manager']), auditLogger, async (req, res) => {
  try {
    const { systemId } = req.params;
    const { status, reason } = req.body;

    const validStatuses = ['active', 'inactive', 'pending', 'maintenance', 'failed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const integrationSystem = await IntegrationSystems.findOne({ systemId });
    
    if (!integrationSystem) {
      return res.status(404).json({
        success: false,
        message: 'Integration system not found'
      });
    }

    const previousStatus = integrationSystem.integrationStatus;
    integrationSystem.integrationStatus = status;
    integrationSystem.auditTrail.updatedBy = req.user._id;

    await integrationSystem.save();

    // Log status change
    await logSystemStatusChange(systemId, previousStatus, status, reason, req.user._id);

    res.json({
      success: true,
      message: 'System status updated successfully',
      data: {
        systemId: integrationSystem.systemId,
        systemName: integrationSystem.systemName,
        previousStatus,
        newStatus: status,
        updatedAt: integrationSystem.updatedAt
      }
    });

  } catch (error) {
    console.error('Error updating system status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating system status'
    });
  }
});

// ================== HEALTH MONITORING ==================

/**
 * @route GET /api/integration/health
 * @desc Get health status of all integration systems
 * @access Private (Administrator, System Manager, Monitoring Team)
 */
router.get('/health', authenticate, authorize(['admin', 'system_manager', 'monitor']), async (req, res) => {
  try {
    // Get all integration systems
    const systems = await IntegrationSystems.find().sort({ systemName: 1 });
    
    const healthStatus = await Promise.all(
      systems.map(async (system) => {
        const isHealthy = system.isHealthy();
        const performanceScore = system.calculatePerformanceScore();
        
        return {
          systemId: system.systemId,
          systemName: system.systemName,
          systemType: system.systemType,
          status: system.integrationStatus,
          isHealthy,
          performanceScore,
          performanceMetrics: {
            uptime: system.performanceMetrics.uptime,
            successRate: system.performanceMetrics.successRate,
            averageResponseTime: system.performanceMetrics.averageResponseTime,
            totalRequests: system.performanceMetrics.totalRequests
          },
          lastHealthCheck: system.performanceMetrics.lastHealthCheck,
          issues: getSystemIssues(system)
        };
      })
    );

    // Calculate overall health metrics
    const overallHealth = {
      totalSystems: systems.length,
      healthySystems: healthStatus.filter(s => s.isHealthy).length,
      unhealthySystems: healthStatus.filter(s => !s.isHealthy).length,
      averagePerformanceScore: healthStatus.reduce((sum, s) => sum + s.performanceScore, 0) / healthStatus.length,
      criticalIssues: healthStatus.filter(s => s.issues.some(issue => issue.severity === 'critical')).length
    };

    res.json({
      success: true,
      data: {
        overallHealth,
        systems: healthStatus,
        lastUpdated: new Date()
      }
    });

  } catch (error) {
    console.error('Error fetching health status:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving health status'
    });
  }
});

/**
 * @route POST /api/integration/health/check
 * @desc Perform health check on specific integration systems
 * @access Private (System Manager, Monitoring Team)
 */
router.post('/health/check', authenticate, authorize(['system_manager', 'monitor']), async (req, res) => {
  try {
    const { systemIds = [], checkType = 'full' } = req.body;

    let systemsToCheck;
    
    if (systemIds.length > 0) {
      systemsToCheck = await IntegrationSystems.find({ systemId: { $in: systemIds } });
    } else {
      systemsToCheck = await IntegrationSystems.find({ integrationStatus: 'active' });
    }

    const healthCheckResults = await Promise.all(
      systemsToCheck.map(async (system) => {
        return await performHealthCheck(system, checkType);
      })
    );

    // Update system health metrics
    for (const result of healthCheckResults) {
      if (result.systemId) {
        await IntegrationSystems.findOneAndUpdate(
          { systemId: result.systemId },
          {
            'performanceMetrics.lastHealthCheck': new Date(),
            'performanceMetrics.averageResponseTime': result.responseTime,
            'performanceMetrics.uptime': result.uptime,
            'performanceMetrics.successRate': result.successRate
          }
        );
      }
    }

    res.json({
      success: true,
      message: 'Health check completed',
      data: {
        checkedSystems: healthCheckResults.length,
        results: healthCheckResults,
        summary: {
          healthy: healthCheckResults.filter(r => r.status === 'healthy').length,
          degraded: healthCheckResults.filter(r => r.status === 'degraded').length,
          unhealthy: healthCheckResults.filter(r => r.status === 'unhealthy').length,
          averageResponseTime: healthCheckResults.reduce((sum, r) => sum + r.responseTime, 0) / healthCheckResults.length
        }
      }
    });

  } catch (error) {
    console.error('Error performing health check:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing health check'
    });
  }
});

// ================== DATA EXCHANGE MANAGEMENT ==================

/**
 * @route POST /api/integration/exchange/initiate
 * @desc Initiate data exchange between systems
 * @access Private (Administrator, Data Officer)
 */
router.post('/exchange/initiate', authenticate, authorize(['admin', 'data_officer']), auditLogger, async (req, res) => {
  try {
    const {
      sourceSystem,
      targetSystem,
      dataType,
      recordCount,
      method = 'api',
      priority = 'normal'
    } = req.body;

    // Validate required fields
    if (!sourceSystem || !targetSystem || !dataType || !recordCount) {
      return res.status(400).json({
        success: false,
        message: 'Source system, target system, data type, and record count are required'
      });
    }

    // Verify systems exist and are active
    const sourceSys = await IntegrationSystems.findOne({ systemId: sourceSystem });
    const targetSys = await IntegrationSystems.findOne({ systemId: targetSystem });

    if (!sourceSys || !targetSys) {
      return res.status(404).json({
        success: false,
        message: 'Source or target system not found'
      });
    }

    if (sourceSys.integrationStatus !== 'active' || targetSys.integrationStatus !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Source or target system is not active'
      });
    }

    // Create data exchange record
    const exchangeId = new mongoose.Types.ObjectId();
    const dataExchange = new DataExchange({
      exchangeId,
      sourceSystem,
      targetSystem,
      dataType,
      exchangeDetails: {
        recordCount,
        dataSize: estimateDataSize(dataType, recordCount),
        startTime: new Date(),
        status: 'initiated',
        method,
        priority
      }
    });

    await dataExchange.save();

    // Log blockchain record
    await logToBlockchain('DATA_EXCHANGE_INITIATED', {
      exchangeId: exchangeId.toString(),
      sourceSystem,
      targetSystem,
      dataType,
      recordCount,
      initiatedBy: req.user._id
    });

    // Start data transfer (async)
    initiateDataTransfer(dataExchange);

    res.status(201).json({
      success: true,
      message: 'Data exchange initiated successfully',
      data: {
        exchangeId: exchangeId.toString(),
        sourceSystem,
        targetSystem,
        dataType,
        status: 'initiated',
        estimatedDuration: estimateTransferDuration(dataType, recordCount)
      }
    });

  } catch (error) {
    console.error('Error initiating data exchange:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during data exchange initiation'
    });
  }
});

/**
 * @route GET /api/integration/exchange/:exchangeId/status
 * @desc Get status of data exchange
 * @access Private (Administrator, Data Officer, System Manager)
 */
router.get('/exchange/:exchangeId/status', authenticate, authorize(['admin', 'data_officer', 'system_manager']), async (req, res) => {
  try {
    const { exchangeId } = req.params;

    const dataExchange = await DataExchange.findById(exchangeId);
    
    if (!dataExchange) {
      return res.status(404).json({
        success: false,
        message: 'Data exchange record not found'
      });
    }

    res.json({
      success: true,
      data: {
        exchangeId: dataExchange.exchangeId,
        sourceSystem: dataExchange.sourceSystem,
        targetSystem: dataExchange.targetSystem,
        dataType: dataExchange.dataType,
        status: dataExchange.exchangeDetails.status,
        progress: calculateProgress(dataExchange),
        startTime: dataExchange.exchangeDetails.startTime,
        estimatedCompletion: dataExchange.exchangeDetails.endTime,
        dataSize: dataExchange.exchangeDetails.dataSize,
        errors: dataExchange.errorHandling.errors,
        retryCount: dataExchange.errorHandling.retryCount
      }
    });

  } catch (error) {
    console.error('Error fetching exchange status:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving exchange status'
    });
  }
});

// ================== INTEGRATION ANALYTICS ==================

/**
 * @route GET /api/integration/analytics/summary
 * @desc Get integration analytics summary
 * @access Private (Administrator, System Manager, Analyst)
 */
router.get('/analytics/summary', authenticate, authorize(['admin', 'system_manager', 'analyst']), async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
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
        startDate.setDate(endDate.getDate() - 30);
    }

    // Get analytics data
    const analytics = await generateIntegrationAnalytics(startDate, endDate);

    res.json({
      success: true,
      data: {
        timeframe,
        dateRange: { startDate, endDate },
        ...analytics
      }
    });

  } catch (error) {
    console.error('Error generating analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating analytics summary'
    });
  }
});

// ================== UTILITY FUNCTIONS ==================

/**
 * Generate unique system ID
 */
function generateSystemId(systemType, systemName) {
  const typePrefix = {
    'government_aadhaar': 'AAD',
    'government_gst': 'GST',
    'government_rbi_banking': 'RBI',
    'government_ncrb': 'NCR',
    'government_cctns': 'CCT',
    'government_ecourts': 'ECO',
    'international_interpol': 'INT',
    'international_europol': 'EUR',
    'international_unodc': 'UNO',
    'certification_iso27001': 'ISO'
  };

  const prefix = typePrefix[systemType] || 'SYS';
  const timestamp = Date.now().toString().slice(-6);
  const nameCode = systemName.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
  
  return `${prefix}-${nameCode}-${timestamp}`;
}

/**
 * Generate blockchain hash
 */
function generateBlockchainHash() {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(Date.now().toString() + Math.random().toString()).digest('hex');
}

/**
 * Get system issues based on metrics
 */
function getSystemIssues(system) {
  const issues = [];
  
  if (system.performanceMetrics.uptime < 95) {
    issues.push({
      severity: system.performanceMetrics.uptime < 90 ? 'critical' : 'high',
      type: 'uptime',
      message: `Low uptime: ${system.performanceMetrics.uptime}%`
    });
  }
  
  if (system.performanceMetrics.successRate < 98) {
    issues.push({
      severity: system.performanceMetrics.successRate < 95 ? 'critical' : 'high',
      type: 'success_rate',
      message: `Low success rate: ${system.performanceMetrics.successRate}%`
    });
  }
  
  if (system.performanceMetrics.averageResponseTime > 5000) {
    issues.push({
      severity: system.performanceMetrics.averageResponseTime > 10000 ? 'critical' : 'medium',
      type: 'response_time',
      message: `High response time: ${system.performanceMetrics.averageResponseTime}ms`
    });
  }
  
  return issues;
}

/**
 * Perform health check on a system
 */
async function performHealthCheck(system, checkType) {
  const startTime = Date.now();
  
  try {
    // Simulate health check based on system type
    const healthResult = await simulateHealthCheck(system, checkType);
    
    const responseTime = Date.now() - startTime;
    
    return {
      systemId: system.systemId,
      status: healthResult.status,
      responseTime,
      uptime: healthResult.uptime,
      successRate: healthResult.successRate,
      checksPerformed: healthResult.checks,
      details: healthResult.details,
      timestamp: new Date()
    };
    
  } catch (error) {
    return {
      systemId: system.systemId,
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      error: error.message,
      timestamp: new Date()
    };
  }
}

/**
 * Simulate health check
 */
async function simulateHealthCheck(system, checkType) {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const checks = [];
  let status = 'healthy';
  let successRate = 98 + Math.random() * 2;
  let uptime = 95 + Math.random() * 5;
  
  // Simulate different check types
  if (checkType === 'full') {
    checks.push('API connectivity');
    checks.push('Authentication');
    checks.push('Data validation');
    checks.push('Rate limiting');
    checks.push('Response time');
    
    if (Math.random() < 0.1) {
      status = 'degraded';
      successRate = 90 + Math.random() * 5;
      uptime = 90 + Math.random() * 5;
    }
  } else {
    checks.push('Basic connectivity');
    
    if (Math.random() < 0.05) {
      status = 'unhealthy';
      successRate = 80 + Math.random() * 10;
      uptime = 85 + Math.random() * 10;
    }
  }
  
  return {
    status,
    successRate,
    uptime,
    checks,
    details: {
      connectivity: status !== 'unhealthy',
      authentication: status === 'healthy',
      dataFlow: status === 'healthy' || status === 'degraded'
    }
  };
}

/**
 * Estimate data size based on type and count
 */
function estimateDataSize(dataType, recordCount) {
  const sizeEstimates = {
    'personal_data': 1024, // 1KB per record
    'crime_data': 2048,    // 2KB per record
    'financial_data': 512, // 512B per record
    'biometric_data': 4096, // 4KB per record
    'court_data': 1536,    // 1.5KB per record
    'intelligence_data': 3072 // 3KB per record
  };
  
  return (sizeEstimates[dataType] || 1024) * recordCount;
}

/**
 * Estimate transfer duration
 */
function estimateTransferDuration(dataType, recordCount) {
  const baseTime = {
    'personal_data': 100,
    'crime_data': 200,
    'financial_data': 50,
    'biometric_data': 300,
    'court_data': 150,
    'intelligence_data': 250
  };
  
  const milliseconds = baseTime[dataType] * recordCount;
  
  if (milliseconds < 60000) {
    return `${Math.round(milliseconds / 1000)} seconds`;
  } else if (milliseconds < 3600000) {
    return `${Math.round(milliseconds / 60000)} minutes`;
  } else {
    return `${Math.round(milliseconds / 3600000)} hours`;
  }
}

/**
 * Calculate transfer progress
 */
function calculateProgress(dataExchange) {
  if (!dataExchange.exchangeDetails.startTime) return 0;
  
  const now = new Date();
  const start = new Date(dataExchange.exchangeDetails.startTime);
  const estimatedDuration = estimateDurationFromSize(dataExchange.exchangeDetails.dataSize);
  
  const elapsed = now - start;
  const progress = Math.min((elapsed / estimatedDuration) * 100, 100);
  
  return Math.round(progress);
}

/**
 * Estimate duration from data size
 */
function estimateDurationFromSize(dataSize) {
  const transferRate = 1024 * 1024; // 1MB per second
  return (dataSize / transferRate) * 1000; // milliseconds
}

/**
 * Initiate data transfer
 */
async function initiateDataTransfer(dataExchange) {
  // Simulate async data transfer
  setTimeout(async () => {
    try {
      await DataExchange.findByIdAndUpdate(dataExchange._id, {
        'exchangeDetails.status': 'in_progress',
        'exchangeDetails.endTime': new Date(Date.now() + 30000) // 30 seconds estimated
      });
      
      // Simulate completion after delay
      setTimeout(async () => {
        await DataExchange.findByIdAndUpdate(dataExchange._id, {
          'exchangeDetails.status': 'completed',
          'exchangeDetails.endTime': new Date()
        });
      }, 30000);
      
    } catch (error) {
      await DataExchange.findByIdAndUpdate(dataExchange._id, {
        'exchangeDetails.status': 'failed',
        'errorHandling.errors': [{
          timestamp: new Date(),
          errorType: 'transfer_failed',
          description: error.message,
          severity: 'high',
          resolved: false
        }]
      });
    }
  }, 1000);
}

/**
 * Generate integration analytics
 */
async function generateIntegrationAnalytics(startDate, endDate) {
  // Mock analytics data - in production, this would query actual logs and metrics
  const totalSystems = await IntegrationSystems.countDocuments();
  const activeSystems = await IntegrationSystems.countDocuments({ integrationStatus: 'active' });
  
  return {
    systemMetrics: {
      total: totalSystems,
      active: activeSystems,
      inactive: totalSystems - activeSystems,
      averageUptime: 97.5,
      averageResponseTime: 1250,
      totalRequests: 125000,
      successRate: 98.2
    },
    dataExchange: {
      totalExchanges: 450,
      successful: 438,
      failed: 12,
      totalDataTransferred: '2.5TB',
      averageTransferTime: '45 seconds'
    },
    securityIncidents: {
      total: 3,
      critical: 0,
      resolved: 3,
      averageResolutionTime: '2 hours'
    },
    compliance: {
      iso27001: { score: 95, status: 'Certified' },
      unodc: { score: 88, status: 'Compliant' },
      gdpr: { score: 92, status: 'Compliant' }
    },
    performanceTrends: {
      uptime: [98.1, 97.8, 98.3, 97.9, 98.2],
      responseTime: [1200, 1350, 1100, 1400, 1250],
      successRate: [98.5, 98.1, 98.7, 97.9, 98.3]
    }
  };
}

/**
 * Log system status change
 */
async function logSystemStatusChange(systemId, previousStatus, newStatus, reason, userId) {
  await logToBlockchain('SYSTEM_STATUS_CHANGE', {
    systemId,
    previousStatus,
    newStatus,
    reason,
    changedBy: userId,
    timestamp: new Date()
  });
}

/**
 * Log to blockchain
 */
async function logToBlockchain(action, data) {
  const crypto = require('crypto');
  const blockchainHash = crypto.createHash('sha256').update(
    JSON.stringify(data) + Date.now()
  ).digest('hex');
  
  console.log(`Blockchain log: ${action}`, {
    timestamp: new Date(),
    hash: blockchainHash,
    data: data
  });
}

module.exports = router;