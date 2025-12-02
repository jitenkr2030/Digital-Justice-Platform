const mongoose = require('mongoose');

const AadhaarIntegrationSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  aadhaarNumber: { type: String, required: true, length: 12 },
  demographicData: {
    name: { type: String, required: true },
    dateOfBirth: Date,
    gender: { type: String, enum: ['M', 'F', 'O'] },
    address: {
      houseNo: String,
      street: String,
      locality: String,
      district: String,
      state: String,
      pincode: String
    },
    mobileNumber: String,
    email: String
  },
  authenticationHistory: [{
    timestamp: { type: Date, default: Date.now },
    method: { 
      type: String, 
      enum: ['otp', 'fingerprint', 'face_recognition', 'iris', 'demographic'] 
    },
    result: { type: String, enum: ['success', 'failure', 'timeout'] },
    deviceId: String,
    location: {
      latitude: Number,
      longitude: Number,
      accuracy: Number
    }
  }],
  verificationStatus: {
    current: { 
      type: String, 
      enum: ['verified', 'pending', 'failed', 'expired'], 
      default: 'pending' 
    },
    lastVerifiedAt: Date,
    verificationLevel: { 
      type: String, 
      enum: ['basic', 'enhanced', 'biometric'], 
      default: 'basic' 
    },
    expiryDate: Date
  },
  securityMeasures: {
    dataVaultHash: String,
    hsmProtected: { type: Boolean, default: true },
    encryptionMethod: { type: String, default: 'AES-256-RSA' },
    tokenized: { type: Boolean, default: true },
    accessLog: [{
      timestamp: Date,
      action: String,
      userId: mongoose.Schema.Types.ObjectId,
      ipAddress: String,
      userAgent: String
    }]
  },
  complianceData: {
    uidaiCompliant: { type: Boolean, default: true },
    consentObtained: { type: Boolean, required: true },
    purposeOfUse: { type: String, required: true },
    dataRetentionPeriod: { type: String, default: '7years' },
    deletionScheduled: Date
  }
}, {
  timestamps: true,
  collection: 'aadhaar_integration'
});

const GSTIntegrationSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gstNumber: { type: String, required: true, unique: true, length: 15 },
  businessDetails: {
    legalName: String,
    tradeName: String,
    businessType: String,
    registrationDate: Date,
    constitution: String,
    status: { type: String, enum: ['Active', 'Cancelled', 'Suspended'] }
  },
  taxDetails: {
    stateCode: String,
    registrationType: String,
    dateOfCancellation: Date,
    reasonForCancellation: String,
    taxPayerType: String
  },
  complianceStatus: {
    filingStatus: { 
      type: String, 
      enum: ['filed', 'pending', 'overdue', 'rejected'], 
      default: 'pending' 
    },
    lastReturnFiled: Date,
    overdueReturns: { type: Number, default: 0 },
    fraudRiskScore: { type: Number, min: 0, max: 100, default: 0 },
    shellCompanyIndicators: [String]
  },
  verificationResults: [{
    verificationType: {
      type: String,
      enum: ['basic', 'enhanced', 'fraud_check', 'business_validation']
    },
    timestamp: { type: Date, default: Date.now },
    result: { type: String, enum: ['verified', 'failed', 'flagged', 'manual_review'] },
    details: mongoose.Schema.Types.Mixed,
    riskFactors: [String]
  }],
  economicCrimeIndicators: {
    suspiciousTransactionPatterns: [mongoose.Schema.Types.Mixed],
    crossBorderTransactions: [mongoose.Schema.Types.Mixed],
    shellCompanyConnections: [mongoose.Schema.Types.ObjectId],
    fraudulentActivities: [mongoose.Schema.Types.ObjectId]
  },
  lastSync: {
    timestamp: Date,
    status: { type: String, enum: ['success', 'failed', 'partial'] },
    dataAge: Number // hours
  }
}, {
  timestamps: true,
  collection: 'gst_integration'
});

const RBIBankingSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bankDetails: {
    bankName: String,
    ifscCode: String,
    accountNumber: String,
    accountType: String,
    branchName: String
  },
  fraudRiskAssessment: {
    friScore: { type: Number, min: 0, max: 100 }, // Financial Risk Indicator
    riskCategory: { 
      type: String, 
      enum: ['low', 'medium', 'high', 'very_high'], 
      default: 'low' 
    },
    riskFactors: [String],
    lastAssessment: Date,
    assessmentVersion: { type: String, default: '2025.1' }
  },
  amlFlags: [{
    flagType: {
      type: String,
      enum: ['suspicious_transaction', 'high_value_transfer', 'multiple_accounts', 'geographical_anomaly']
    },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    description: String,
    flaggedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['open', 'investigating', 'resolved', 'false_positive'], default: 'open' },
    assignedTo: mongoose.Schema.Types.ObjectId,
    resolutionNotes: String
  }],
  transactionMonitoring: {
    monitoredAccounts: [String],
    suspiciousPatterns: [{
      patternType: String,
      detectionDate: { type: Date, default: Date.now },
      severity: String,
      transactionCount: Number,
      totalAmount: Number,
      timeSpan: String
    }],
    complianceAlerts: [{
      alertType: String,
      severity: String,
      message: String,
      createdAt: { type: Date, default: Date.now },
      acknowledged: { type: Boolean, default: false },
      acknowledgedBy: mongoose.Schema.Types.ObjectId
    }]
  },
  regulatoryReporting: {
    strSubmitted: { type: Boolean, default: false }, // Suspicious Transaction Report
    strNumber: String,
    strSubmittedAt: Date,
    ctrSubmitted: { type: Boolean, default: false }, // Cash Transaction Report
    ctrNumber: String,
    ctrSubmittedAt: Date,
    complianceOfficer: mongoose.Schema.Types.ObjectId
  },
  lastSync: {
    timestamp: Date,
    status: String,
    dataQuality: String
  }
}, {
  timestamps: true,
  collection: 'rbi_banking_integration'
});

const NCRBDatabaseSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  nationalCrimeId: { type: String, unique: true },
  personDetails: {
    name: String,
    aliases: [String],
    fatherName: String,
    motherName: String,
    dateOfBirth: Date,
    gender: String,
    nationality: String,
    identificationMarks: [String],
    physicalFeatures: mongoose.Schema.Types.Mixed
  },
  criminalHistory: {
    firCount: { type: Number, default: 0 },
    convictionCount: { type: Number, default: 0 },
    acquittedCount: { type: Number, default: 0 },
    pendingCases: { type: Number, default: 0 },
    firstOffence: Date,
    lastOffence: Date,
    habitualOffender: { type: Boolean, default: false }
  },
  biometricData: {
    fingerprints: [{
      fingerType: String,
      templateHash: String,
      matchQuality: Number,
      dateCreated: Date
    }],
    facialRecognition: {
      templateHash: String,
      matchQuality: Number,
      lastUpdated: Date
    },
    dnaProfile: {
      sampleId: String,
      profileHash: String,
      analysisDate: Date
    }
  },
  communicationLog: [{
    timestamp: { type: Date, default: Date.now },
    type: { 
      type: String, 
      enum: ['query', 'update', 'response', 'error'] 
    },
    description: String,
    ncrbReference: String,
    result: mongoose.Schema.Types.Mixed
  }],
  dataSync: {
    lastSync: Date,
    syncStatus: { type: String, enum: ['pending', 'success', 'failed'] },
    dataVersion: String,
    syncType: { type: String, enum: ['full', 'incremental'] }
  }
}, {
  timestamps: true,
  collection: 'ncrb_database_integration'
});

const CCTNSIntegrationSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cctnsCaseId: String,
  caseDetails: {
    firNumber: String,
    firDate: Date,
    policeStation: String,
    district: String,
    state: String,
    crimeType: String,
    sections: [String],
    status: { type: String, enum: ['registered', 'under_investigation', 'charge_sheeted', 'closed'] }
  },
  icjsSync: {
    icjsId: String,
    courtIntegration: { type: Boolean, default: false },
    prisonIntegration: { type: Boolean, default: false },
    forensicIntegration: { type: Boolean, default: false },
    prosecutionIntegration: { type: Boolean, default: false }
  },
  dataExchange: [{
    sourceSystem: String,
    targetSystem: String,
    dataType: String,
    transferDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'successful', 'failed', 'partial'] },
    dataSize: Number,
    checksum: String
  }],
  workflowStatus: {
    currentStage: String,
    progressPercentage: { type: Number, min: 0, max: 100 },
    milestones: [{
      stage: String,
      completedAt: Date,
      completedBy: mongoose.Schema.Types.ObjectId,
      notes: String
    }]
  }
}, {
  timestamps: true,
  collection: 'cctns_integration'
});

const ECourtsIntegrationSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caseNumber: String,
  courtDetails: {
    courtName: String,
    courtType: String,
    district: String,
    state: String,
    judgeName: String,
    registrarName: String
  },
  caseInformation: {
    caseType: String,
    filingDate: Date,
    hearingDates: [Date],
    nextHearingDate: Date,
    caseStatus: String,
    priority: { type: String, enum: ['normal', 'urgent', 'very_urgent'], default: 'normal' }
  },
  documents: [{
    documentType: String,
    fileName: String,
    fileSize: Number,
    uploadedAt: Date,
    hash: String,
    accessible: { type: Boolean, default: true }
  }],
  proceedings: [{
    date: Date,
    type: String,
    description: String,
    outcome: String,
    nextSteps: String,
    judgeRemarks: String
  }],
  integrationStatus: {
    dataSync: { type: String, enum: ['synced', 'pending', 'failed'], default: 'pending' },
    lastSync: Date,
    syncFrequency: { type: String, default: 'daily' },
    errorLog: [{
      timestamp: Date,
      errorType: String,
      description: String,
      resolved: { type: Boolean, default: false }
    }]
  }
}, {
  timestamps: true,
  collection: 'ecourts_integration'
});

// Indexes for performance
AadhaarIntegrationSchema.index({ aadhaarNumber: 1 });
AadhaarIntegrationSchema.index({ userId: 1 });
AadhaarIntegrationSchema.index({ 'verificationStatus.current': 1 });

GSTIntegrationSchema.index({ gstNumber: 1 });
GSTIntegrationSchema.index({ userId: 1 });
GSTIntegrationSchema.index({ 'complianceStatus.fraudRiskScore': -1 });

RPIBankingSchema.index({ 'bankDetails.accountNumber': 1 });
RPIBankingSchema.index({ userId: 1 });
RPIBankingSchema.index({ 'fraudRiskAssessment.friScore': -1 });

NCRBDatabaseSchema.index({ nationalCrimeId: 1 });
NCRBDatabaseSchema.index({ userId: 1 });
CCTNSIntegrationSchema.index({ cctnsCaseId: 1 });
CCTNSIntegrationSchema.index({ userId: 1 });
ECourtsIntegrationSchema.index({ caseNumber: 1 });
ECourtsIntegrationSchema.index({ userId: 1 });

// Export models
module.exports = {
  AadhaarIntegration: mongoose.model('AadhaarIntegration', AadhaarIntegrationSchema),
  GSTIntegration: mongoose.model('GSTIntegration', GSTIntegrationSchema),
  RBIBanking: mongoose.model('RPIBanking', RBIBankingSchema),
  NCRBDatabase: mongoose.model('NCRBDatabase', NCRBDatabaseSchema),
  CCTNSIntegration: mongoose.model('CCTNSIntegration', CCTNSIntegrationSchema),
  ECourtsIntegration: mongoose.model('ECourtsIntegration', ECourtsIntegrationSchema)
};