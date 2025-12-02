const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const router = express.Router();

// Middleware
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const auditLogger = require('../../middleware/auditLogger');

// Models
const { AadhaarIntegration, GSTIntegration, RBIBanking } = require('../../models/integration/GovernmentIntegration');
const IntegrationSystems = require('../../models/integration/IntegrationSystems');

// ================== AADHAAR INTEGRATION ==================

/**
 * @route POST /api/integration/aadhaar/verify
 * @desc Verify Aadhaar identity and fetch demographic data
 * @access Private (Police Officer, Lawyer, Citizen with consent)
 */
router.post('/aadhaar/verify', authenticate, authorize(['police_officer', 'lawyer', 'citizen']), auditLogger, async (req, res) => {
  try {
    const { aadhaarNumber, otp, authenticationMethod = 'otp' } = req.body;
    const userId = req.user._id;

    // Validate Aadhaar number format
    if (!/^\d{12}$/.test(aadhaarNumber)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid Aadhaar number format' 
      });
    }

    // Find or create integration record
    let integration = await AadhaarIntegration.findOne({ aadhaarNumber, userId });
    
    if (!integration) {
      integration = new AadhaarIntegration({
        userId,
        aadhaarNumber,
        authenticationHistory: [],
        verificationStatus: { current: 'pending' }
      });
    }

    // Get Aadhaar integration system
    const aadhaarSystem = await IntegrationSystems.findOne({ systemType: 'government_aadhaar' });
    
    // Simulate UIDAI verification (in production, use actual UIDAI API)
    const verificationResult = await simulateAadhaarVerification(aadhaarNumber, otp, authenticationMethod);

    if (verificationResult.success) {
      // Update integration record
      integration.demographicData = verificationResult.demographicData;
      integration.authenticationHistory.push({
        method: authenticationMethod,
        result: 'success',
        deviceId: req.body.deviceId,
        location: req.body.location
      });
      integration.verificationStatus = {
        current: 'verified',
        lastVerifiedAt: new Date(),
        verificationLevel: verificationResult.verificationLevel,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      };

      // Generate secure tokenized Aadhaar reference
      const tokenizedRef = generateTokenizedReference(aadhaarNumber);
      
      await integration.save();

      // Log blockchain record for audit
      await logToBlockchain('AADHAAR_VERIFICATION', {
        userId,
        aadhaarReference: tokenizedRef,
        verificationResult: 'SUCCESS'
      });

      res.json({
        success: true,
        message: 'Aadhaar verification successful',
        data: {
          tokenizedReference: tokenizedRef,
          demographicData: {
            name: verificationResult.demographicData.name,
            dateOfBirth: verificationResult.demographicData.dateOfBirth,
            gender: verificationResult.demographicData.gender,
            state: verificationResult.demographicData.address?.state
          },
          verificationLevel: verificationResult.verificationLevel,
          validUntil: integration.verificationStatus.expiryDate
        }
      });
    } else {
      integration.authenticationHistory.push({
        method: authenticationMethod,
        result: 'failure'
      });
      await integration.save();

      res.status(401).json({
        success: false,
        message: 'Aadhaar verification failed',
        error: verificationResult.error
      });
    }

  } catch (error) {
    console.error('Aadhaar verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during Aadhaar verification'
    });
  }
});

/**
 * @route GET /api/integration/aadhaar/status/:aadhaarNumber
 * @desc Get Aadhaar verification status
 * @access Private
 */
router.get('/aadhaar/status/:aadhaarNumber', authenticate, async (req, res) => {
  try {
    const { aadhaarNumber } = req.params;
    const userId = req.user._id;

    const integration = await AadhaarIntegration.findOne({ aadhaarNumber, userId });
    
    if (!integration) {
      return res.status(404).json({
        success: false,
        message: 'Aadhaar integration record not found'
      });
    }

    res.json({
      success: true,
      data: {
        status: integration.verificationStatus.current,
        lastVerified: integration.verificationStatus.lastVerifiedAt,
        verificationLevel: integration.verificationStatus.verificationLevel,
        expiryDate: integration.verificationStatus.expiryDate,
        authenticationCount: integration.authenticationHistory.length,
        securityMeasures: integration.securityMeasures
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving Aadhaar status'
    });
  }
});

// ================== GST INTEGRATION ==================

/**
 * @route POST /api/integration/gst/verify
 * @desc Verify GST number and check compliance status
 * @access Private (Police Officer, Tax Officer, Investigator)
 */
router.post('/gst/verify', authenticate, authorize(['police_officer', 'tax_officer', 'investigator']), auditLogger, async (req, res) => {
  try {
    const { gstNumber, verificationType = 'basic' } = req.body;
    const userId = req.user._id;

    // Validate GST number format
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstNumber)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid GST number format' 
      });
    }

    // Find or create integration record
    let integration = await GSTIntegration.findOne({ gstNumber, userId });
    
    if (!integration) {
      integration = new GSTIntegration({
        userId,
        gstNumber,
        verificationResults: [],
        economicCrimeIndicators: {}
      });
    }

    // Get GST integration system
    const gstSystem = await IntegrationSystems.findOne({ systemType: 'government_gst' });

    // Simulate GST verification
    const verificationResult = await simulateGSTVerification(gstNumber, verificationType);

    // Update integration record
    const verificationRecord = {
      verificationType,
      result: verificationResult.status,
      details: verificationResult.details,
      riskFactors: verificationResult.riskFactors || []
    };

    integration.verificationResults.push(verificationRecord);
    
    if (verificationResult.status === 'verified') {
      integration.businessDetails = verificationResult.businessDetails;
      integration.taxDetails = verificationResult.taxDetails;
      integration.complianceStatus = {
        ...integration.complianceStatus,
        fraudRiskScore: verificationResult.fraudRiskScore || 0,
        shellCompanyIndicators: verificationResult.shellCompanyIndicators || []
      };
    }

    integration.lastSync = {
      timestamp: new Date(),
      status: verificationResult.status,
      dataAge: verificationResult.dataAge
    };

    await integration.save();

    // Log blockchain record
    await logToBlockchain('GST_VERIFICATION', {
      userId,
      gstNumber: maskGSTNumber(gstNumber),
      verificationType,
      result: verificationResult.status,
      fraudRiskScore: verificationResult.fraudRiskScore
    });

    res.json({
      success: true,
      message: 'GST verification completed',
      data: {
        status: verificationResult.status,
        businessDetails: verificationResult.businessDetails ? {
          legalName: verificationResult.businessDetails.legalName,
          tradeName: verificationResult.businessDetails.tradeName,
          status: verificationResult.businessDetails.status,
          registrationDate: verificationResult.businessDetails.registrationDate
        } : null,
        complianceStatus: integration.complianceStatus,
        fraudRiskScore: verificationResult.fraudRiskScore,
        riskFactors: verificationResult.riskFactors || [],
        economicCrimeFlags: verificationResult.economicCrimeFlags || []
      }
    });

  } catch (error) {
    console.error('GST verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during GST verification'
    });
  }
});

/**
 * @route GET /api/integration/gst/fraud-analysis/:gstNumber
 * @desc Analyze GST number for potential fraud indicators
 * @access Private (Police Officer, Investigator, Tax Officer)
 */
router.get('/gst/fraud-analysis/:gstNumber', authenticate, authorize(['police_officer', 'investigator', 'tax_officer']), async (req, res) => {
  try {
    const { gstNumber } = req.params;

    const integration = await GSTIntegration.findOne({ gstNumber });
    
    if (!integration) {
      return res.status(404).json({
        success: false,
        message: 'GST integration record not found'
      });
    }

    // Perform fraud analysis
    const fraudAnalysis = await analyzeGSTFraudIndicators(integration);

    res.json({
      success: true,
      data: {
        fraudRiskScore: fraudAnalysis.riskScore,
        riskCategory: fraudAnalysis.riskCategory,
        indicators: fraudAnalysis.indicators,
        recommendations: fraudAnalysis.recommendations,
        shellCompanyScore: fraudAnalysis.shellCompanyScore,
        suspiciousPatterns: fraudAnalysis.suspiciousPatterns
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error performing fraud analysis'
    });
  }
});

// ================== RBI BANKING INTEGRATION ==================

/**
 * @route POST /api/integration/rbi/assess-fraud-risk
 * @desc Assess fraud risk using RBI's Financial Risk Indicator (FRI)
 * @access Private (Police Officer, Financial Investigator, RBI Officer)
 */
router.post('/rbi/assess-fraud-risk', authenticate, authorize(['police_officer', 'financial_investigator', 'rbi_officer']), auditLogger, async (req, res) => {
  try {
    const { accountNumber, ifscCode, mobileNumber } = req.body;
    const userId = req.user._id;

    // Validate required fields
    if (!accountNumber || !ifscCode) {
      return res.status(400).json({
        success: false,
        message: 'Account number and IFSC code are required'
      });
    }

    // Find or create RBI integration record
    let rbiIntegration = await RBIBanking.findOne({ 
      'bankDetails.accountNumber': accountNumber,
      userId 
    });

    if (!rbiIntegration) {
      rbiIntegration = new RBIBanking({
        userId,
        bankDetails: { accountNumber, ifscCode },
        fraudRiskAssessment: {},
        amlFlags: [],
        transactionMonitoring: {}
      });
    }

    // Simulate RBI FRI assessment (2025 mandate)
    const friAssessment = await simulateRBIFRIAssessment(accountNumber, ifscCode, mobileNumber);

    // Update fraud risk assessment
    rbiIntegration.fraudRiskAssessment = {
      friScore: friAssessment.friScore,
      riskCategory: friAssessment.riskCategory,
      riskFactors: friAssessment.riskFactors,
      lastAssessment: new Date(),
      assessmentVersion: '2025.1' // 2025 RBI mandate
    };

    // Add any new AML flags
    if (friAssessment.newFlags && friAssessment.newFlags.length > 0) {
      friAssessment.newFlags.forEach(flag => {
        rbiIntegration.amlFlags.push({
          ...flag,
          flaggedAt: new Date()
        });
      });
    }

    // Update transaction monitoring
    if (friAssessment.suspiciousPatterns) {
      rbiIntegration.transactionMonitoring.suspiciousPatterns.push(...friAssessment.suspiciousPatterns);
    }

    await rbiIntegration.save();

    // Log blockchain record
    await logToBlockchain('RBI_FRI_ASSESSMENT', {
      userId,
      accountReference: maskAccountNumber(accountNumber),
      friScore: friAssessment.friScore,
      riskCategory: friAssessment.riskCategory,
      riskFactors: friAssessment.riskFactors
    });

    res.json({
      success: true,
      message: 'Fraud Risk Assessment completed',
      data: {
        friScore: friAssessment.friScore,
        riskCategory: friAssessment.riskCategory,
        riskFactors: friAssessment.riskFactors,
        amlFlags: friAssessment.newFlags || [],
        complianceAlerts: friAssessment.complianceAlerts || [],
        recommendations: friAssessment.recommendations,
        assessmentVersion: '2025.1'
      }
    });

  } catch (error) {
    console.error('RBI fraud risk assessment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during fraud risk assessment'
    });
  }
});

/**
 * @route GET /api/integration/rbi/aml-flags/:accountNumber
 * @desc Get AML flags for a bank account
 * @access Private (Police Officer, Financial Investigator, Compliance Officer)
 */
router.get('/rbi/aml-flags/:accountNumber', authenticate, authorize(['police_officer', 'financial_investigator', 'compliance_officer']), async (req, res) => {
  try {
    const { accountNumber } = req.params;

    const rbiIntegration = await RBIBanking.findOne({ 
      'bankDetails.accountNumber': accountNumber 
    });

    if (!rbiIntegration) {
      return res.status(404).json({
        success: false,
        message: 'RBI integration record not found'
      });
    }

    res.json({
      success: true,
      data: {
        friScore: rbiIntegration.fraudRiskAssessment.friScore,
        riskCategory: rbiIntegration.fraudRiskAssessment.riskCategory,
        amlFlags: rbiIntegration.amlFlags.filter(flag => flag.status === 'open'),
        suspiciousPatterns: rbiIntegration.transactionMonitoring.suspiciousPatterns,
        complianceAlerts: rbiIntegration.transactionMonitoring.complianceAlerts
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving AML flags'
    });
  }
});

// ================== UTILITY FUNCTIONS ==================

/**
 * Simulate Aadhaar verification (replace with actual UIDAI API)
 */
async function simulateAadhaarVerification(aadhaarNumber, otp, method) {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Mock verification logic
  if (otp === '123456' || method === 'demographic') {
    return {
      success: true,
      demographicData: {
        name: 'DEMO USER',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'M',
        address: {
          state: 'DELHI',
          district: 'CENTRAL',
          pincode: '110001'
        }
      },
      verificationLevel: method === 'biometric' ? 'biometric' : 'enhanced'
    };
  }

  return {
    success: false,
    error: 'Invalid OTP or verification failed'
  };
}

/**
 * Simulate GST verification
 */
async function simulateGSTVerification(gstNumber, verificationType) {
  await new Promise(resolve => setTimeout(resolve, 800));

  const mockData = {
    '29ABCDE1234F1Z5': {
      status: 'verified',
      businessDetails: {
        legalName: 'DEMO TRADING PRIVATE LIMITED',
        tradeName: 'DEMO TRADING',
        status: 'Active',
        registrationDate: new Date('2020-01-15')
      },
      taxDetails: {
        stateCode: '29',
        registrationType: 'Regular',
        taxPayerType: 'Regular'
      },
      fraudRiskScore: 25,
      riskFactors: ['High value transactions'],
      shellCompanyIndicators: [],
      dataAge: 2
    }
  };

  const result = mockData[gstNumber];
  
  if (result) {
    return result;
  }

  return {
    status: 'failed',
    details: 'GST number not found in records',
    riskFactors: ['Unverified entity'],
    dataAge: 0
  };
}

/**
 * Simulate RBI FRI assessment
 */
async function simulateRBIFRIAssessment(accountNumber, ifscCode, mobileNumber) {
  await new Promise(resolve => setTimeout(resolve, 1200));

  // Mock FRI calculation based on account pattern
  const lastDigit = accountNumber.slice(-1);
  let friScore = Math.floor(Math.random() * 30) + 10; // 10-40 for demo

  if (lastDigit === '0' || lastDigit === '1') {
    friScore += 30; // Higher risk indicator
  }

  const riskCategory = friScore >= 70 ? 'very_high' : 
                      friScore >= 50 ? 'high' : 
                      friScore >= 30 ? 'medium' : 'low';

  const riskFactors = [];
  if (friScore >= 70) riskFactors.push('Mobile number associated with high fraud risk');
  if (friScore >= 60) riskFactors.push('Multiple transaction patterns detected');
  if (friScore >= 50) riskFactors.push('Geographic anomalies identified');

  return {
    friScore: Math.min(friScore, 100),
    riskCategory,
    riskFactors,
    newFlags: riskFactors.length > 0 ? [{
      flagType: friScore >= 70 ? 'high_value_transfer' : 'suspicious_transaction',
      severity: friScore >= 70 ? 'critical' : 'medium',
      description: `FRI Score: ${friScore} - ${riskFactors.join(', ')}`
    }] : [],
    suspiciousPatterns: riskFactors.length > 0 ? [{
      patternType: 'multiple_geo_locations',
      detectionDate: new Date(),
      severity: 'medium',
      transactionCount: Math.floor(Math.random() * 50) + 10,
      totalAmount: Math.floor(Math.random() * 1000000) + 100000,
      timeSpan: '24 hours'
    }] : [],
    recommendations: [
      'Monitor transactions above threshold',
      'Verify customer identity',
      'Review transaction patterns'
    ]
  };
}

/**
 * Analyze GST fraud indicators
 */
async function analyzeGSTFraudIndicators(integration) {
  const indicators = [];
  let riskScore = 0;

  // Analyze compliance status
  if (integration.complianceStatus.filingStatus === 'overdue') {
    indicators.push({
      type: 'compliance',
      severity: 'high',
      description: 'Multiple overdue GST returns'
    });
    riskScore += 25;
  }

  // Analyze fraud risk score
  if (integration.complianceStatus.fraudRiskScore > 70) {
    indicators.push({
      type: 'fraud_risk',
      severity: 'critical',
      description: 'High fraud risk score from GSTN'
    });
    riskScore += 40;
  }

  // Analyze shell company indicators
  if (integration.complianceStatus.shellCompanyIndicators.length > 0) {
    indicators.push({
      type: 'shell_company',
      severity: 'critical',
      description: 'Multiple shell company connections detected'
    });
    riskScore += 35;
  }

  return {
    riskScore: Math.min(riskScore, 100),
    riskCategory: riskScore >= 80 ? 'very_high' : 
                 riskScore >= 60 ? 'high' : 
                 riskScore >= 40 ? 'medium' : 'low',
    indicators,
    recommendations: [
      'Conduct detailed financial investigation',
      'Verify business entity legitimacy',
      'Cross-reference with other databases'
    ],
    shellCompanyScore: integration.complianceStatus.shellCompanyIndicators.length * 20,
    suspiciousPatterns: [
      'Unusual transaction volumes',
      'Inconsistent business activity',
      'Geographic inconsistencies'
    ]
  };
}

/**
 * Generate tokenized Aadhaar reference
 */
function generateTokenizedReference(aadhaarNumber) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(aadhaarNumber + salt).digest('hex');
  return 'AAD' + hash.substring(0, 16).toUpperCase();
}

/**
 * Mask GST number for security
 */
function maskGSTNumber(gstNumber) {
  if (gstNumber.length < 8) return gstNumber;
  return gstNumber.substring(0, 4) + 'X'.repeat(gstNumber.length - 8) + gstNumber.substring(gstNumber.length - 4);
}

/**
 * Mask account number for security
 */
function maskAccountNumber(accountNumber) {
  if (accountNumber.length <= 4) return accountNumber;
  const start = accountNumber.substring(0, 4);
  const end = accountNumber.substring(accountNumber.length - 4);
  const mask = 'X'.repeat(accountNumber.length - 8);
  return start + mask + end;
}

/**
 * Log to blockchain (mock implementation)
 */
async function logToBlockchain(action, data) {
  // In production, integrate with actual blockchain (Hyperledger, Ethereum, etc.)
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