const mongoose = require('mongoose');

const INTERPOLIntegrationSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  redNoticeId: String,
  internationalNoticeDetails: {
    noticeType: { 
      type: String, 
      enum: ['red_notice', 'yellow_notice', 'blue_notice', 'green_notice', 'black_notice', 'orange_notice', 'un_notice'] 
    },
    subjectName: String,
    dateOfBirth: Date,
    placeOfBirth: String,
    nationality: String,
    languages: [String],
    physicalDescription: mongoose.Schema.Types.Mixed,
    aliases: [String],
    charges: [String]
  },
  coordinationData: {
    requestingCountry: String,
    requestingAuthority: String,
    referenceNumber: String,
    contactInformation: mongoose.Schema.Types.Mixed,
    extraditionStatus: String,
    legalFramework: String
  },
  biometricMatching: {
    fingerprints: [{
      impressionType: String,
      fingerPosition: String,
      templateHash: String,
      matchingScore: Number,
      matchDate: Date
    }],
    dna: {
      profileId: String,
      geneticMarkers: [String],
      matchConfidence: Number,
      analysisDate: Date
    },
    facialRecognition: {
      photoId: String,
      templateHash: String,
      matchingAlgorithm: String,
      confidenceScore: Number,
      matchDate: Date
    }
  },
  communicationLog: [{
    timestamp: { type: Date, default: Date.now },
    type: { 
      type: String, 
      enum: ['query', 'response', 'alert', 'update', 'confirmation'] 
    },
    from: String,
    to: String,
    subject: String,
    encrypted: { type: Boolean, default: true },
    priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' }
  }],
  dataExchange: {
    encryptionMethod: { type: String, default: 'AES-256-GCM' },
    digitalSignature: String,
    ipsecTunnel: { type: Boolean, default: true },
    mutualAuthentication: { type: Boolean, default: true },
    dataClassification: { type: String, enum: ['restricted', 'confidential', 'secret', 'top_secret'] },
    retentionPeriod: { type: String, default: '10years' }
  },
  complianceStatus: {
    i247Standards: { type: Boolean, default: true },
    cifadCompliant: { type: Boolean, default: true },
    gdprCompliant: { type: Boolean, default: true },
    dataProtectionLevel: { type: String, enum: ['basic', 'enhanced', 'maximum'], default: 'maximum' }
  }
}, {
  timestamps: true,
  collection: 'interpol_integration'
});

const EuropolIntegrationSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sienaReference: String, // Schengen Information System
  europolIntelligence: {
    intelligenceCategory: {
      type: String,
      enum: ['terrorism', 'organised_crime', 'cybercrime', 'drug_trafficking', 'money_laundering', 'human_trafficking', 'other']
    },
    intelligencePriority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    sourceReliability: { type: String, enum: ['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'd1', 'd2'], required: true },
    informationContent: { type: String, enum: ['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'd1', 'd2'], required: true },
    crossBorderElements: Boolean,
    euWideRelevance: Boolean
  },
  dataSharing: {
    recipientCountries: [String],
    sharingDate: Date,
    dataClassification: { 
      type: String, 
      enum: ['eu_confidential', 'eu_secret', 'eu_top_secret', 'restricted'], 
      default: 'eu_confidential' 
    },
    legalBasis: String,
    purposeLimitation: String,
    retentionDate: Date
  },
  operationalSupport: {
    taskForce: String,
    jointInvestigationTeam: String,
    operationalCenter: String,
    coordinationMeetings: [{
      date: Date,
      location: String,
      participants: [String],
      agenda: String,
      outcomes: String
    }]
  },
  innovationLabIntegration: {
    aiAnalysis: { type: Boolean, default: false },
    patternRecognition: { type: Boolean, default: false },
    predictiveAnalytics: { type: Boolean, default: false },
    mlAlgorithm: String,
    analysisResults: mongoose.Schema.Types.Mixed
  },
  performanceMetrics: {
    responseTime: Number, // milliseconds
    successRate: Number, // percentage
    dataQualityScore: Number,
    partnerSatisfaction: Number
  }
}, {
  timestamps: true,
  collection: 'europol_integration'
});

const UNODCStandardsSchema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  complianceFramework: {
    standardsAdopted: [{
      standardCode: String,
      standardName: String,
      adoptionDate: Date,
      implementationLevel: { type: String, enum: ['full', 'partial', 'in_progress'] },
      lastReview: Date,
      nextReview: Date
    }],
    protocolsImplemented: [{
      protocolName: String,
      protocolVersion: String,
      complianceStatus: { type: String, enum: ['compliant', 'non_compliant', 'partially_compliant'] },
      implementationNotes: String
    }]
  },
  antiMoneyLaundering: {
    fatfRecommendations: [{
      recommendationNumber: Number,
      description: String,
      implemented: { type: Boolean, default: false },
      implementationDate: Date,
      complianceEvidence: [String]
    }],
    suspiciousTransactionReporting: {
      strThreshold: Number,
      reportingMechanism: String,
      complianceOfficer: mongoose.Schema.Types.ObjectId,
      lastAudit: Date,
      auditResults: String
    }
  },
  drugTrafficking: {
    psychotropicSubstances: {
      conventionsFollowed: [String],
      scheduleCompliance: Boolean,
      reportingFrequency: String
    },
    precursorControl: {
      chemicalsMonitored: [String],
      exportImportControls: Boolean,
      licensingSystem: Boolean
    }
  },
  corruptionPrevention: {
    conventionCompliance: {
      uncacImplementation: { type: Boolean, default: false },
      preventionMeasures: [String],
      enforcementActions: [String],
      internationalCooperation: Boolean
    }
  },
  dataReporting: {
    quarterlyReports: [{
      period: String,
      submittedDate: Date,
      reportType: String,
      status: { type: String, enum: ['submitted', 'under_review', 'approved', 'rejected'] }
    }],
    annualReports: [{
      year: Number,
      submittedDate: Date,
      comprehensiveData: Boolean,
      recommendationsImplemented: Number
    }]
  }
}, {
  timestamps: true,
  collection: 'unodc_standards'
});

const ISO27001Schema = new mongoose.Schema({
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  certificationDetails: {
    certificateNumber: String,
    certificationBody: String,
    certificationDate: Date,
    expiryDate: Date,
    scope: String,
    version: { type: String, default: '2013' }
  },
  informationSecurityManagement: {
    riskAssessment: {
      riskRegister: [{
        riskId: String,
        description: String,
        likelihood: { type: String, enum: ['very_low', 'low', 'medium', 'high', 'very_high'] },
        impact: { type: String, enum: ['very_low', 'low', 'medium', 'high', 'very_high'] },
        riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
        mitigationMeasures: [String],
        owner: mongoose.Schema.Types.ObjectId,
        reviewDate: Date
      }],
      lastAssessment: Date,
      nextAssessment: Date
    },
    securityControls: [{
      controlId: String,
      controlName: String,
      implementationStatus: { type: String, enum: ['implemented', 'partially_implemented', 'not_implemented'] },
      evidence: [String],
      effectiveness: { type: String, enum: ['effective', 'needs_improvement', 'not_effective'] }
    }],
    incidentManagement: {
      incidentsReported: { type: Number, default: 0 },
      incidentsResolved: { type: Number, default: 0 },
      averageResolutionTime: Number,
      securityBreaches: [{
        incidentId: String,
        severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
        description: String,
        detectionDate: Date,
        resolutionDate: Date,
        rootCause: String,
        correctiveActions: [String]
      }]
    }
  },
  complianceMonitoring: {
    internalAudits: [{
      auditDate: Date,
      auditor: String,
      scope: String,
      findings: [String],
      recommendations: [String],
      status: { type: String, enum: ['open', 'closed', 'in_progress'] }
    }],
    externalAudits: [{
      auditDate: Date,
      certificationBody: String,
      auditType: { type: String, enum: ['surveillance', 'recertification', 'special'] },
      result: { type: String, enum: ['satisfactory', 'areas_for_improvement', 'non_conformity'] },
      nextAuditDate: Date
    }],
    correctiveActions: [{
      actionId: String,
      description: String,
      assignedTo: mongoose.Schema.Types.ObjectId,
      dueDate: Date,
      status: { type: String, enum: ['open', 'in_progress', 'completed', 'closed'] },
      effectivenessReview: String
    }]
  },
  continuousImprovement: {
    improvementInitiatives: [{
      initiativeId: String,
      description: String,
      objectives: [String],
      timeline: String,
      responsiblePerson: mongoose.Schema.Types.ObjectId,
      successMetrics: [String]
    }],
    kpis: [{
      metricName: String,
      currentValue: Number,
      targetValue: Number,
      measurementFrequency: String,
      trend: { type: String, enum: ['improving', 'stable', 'declining'] }
    }],
    managementReview: {
      lastReview: Date,
      participants: [mongoose.Schema.Types.ObjectId],
      decisions: [String],
      nextReview: Date
    }
  }
}, {
  timestamps: true,
  collection: 'iso27001_compliance'
});

// Additional schemas for interoperability and data exchange
const DataExchangeSchema = new mongoose.Schema({
  exchangeId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true },
  sourceSystem: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  targetSystem: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationSystems', required: true },
  dataType: { 
    type: String, 
    enum: ['personal_data', 'crime_data', 'financial_data', 'biometric_data', 'court_data', 'intelligence_data'] 
  },
  exchangeDetails: {
    recordCount: { type: Number, required: true },
    dataSize: Number, // bytes
    startTime: { type: Date, required: true },
    endTime: Date,
    status: { type: String, enum: ['initiated', 'in_progress', 'completed', 'failed', 'partial'], default: 'initiated' },
    method: { type: String, enum: ['api', 'batch_transfer', 'real_time_stream', 'secure_file_transfer'] },
    encryptionMethod: String,
    compressionMethod: String,
    checksum: String
  },
  complianceChecks: {
    dataProtection: Boolean,
    legalCompliance: Boolean,
    securityClearance: Boolean,
    consentVerification: Boolean,
    auditTrail: Boolean
  },
  errorHandling: {
    errors: [{
      timestamp: Date,
      errorType: String,
      description: String,
      severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
      resolved: { type: Boolean, default: false }
    }],
    retryCount: { type: Number, default: 0 },
    maxRetries: { type: Number, default: 3 }
  }
}, {
  timestamps: true,
  collection: 'data_exchange'
});

// Indexes for performance
INTERPOLIntegrationSchema.index({ redNoticeId: 1 });
INTERPOLIntegrationSchema.index({ userId: 1 });
INTERPOLIntegrationSchema.index({ 'internationalNoticeDetails.noticeType': 1 });

EuropolIntegrationSchema.index({ sienaReference: 1 });
EuropolIntegrationSchema.index({ userId: 1 });
EuropolIntegrationSchema.index({ 'europolIntelligence.intelligencePriority': -1 });

UNODCStandardsSchema.index({ userId: 1 });
UNODCStandardsSchema.index({ 'complianceFramework.standardsAdopted.standardCode': 1 });

ISO27001Schema.index({ userId: 1 });
ISO27001Schema.index({ 'certificationDetails.certificateNumber': 1 });
ISO27001Schema.index({ 'certificationDetails.expiryDate': 1 });

DataExchangeSchema.index({ sourceSystem: 1 });
DataExchangeSchema.index({ targetSystem: 1 });
DataExchangeSchema.index({ 'exchangeDetails.status': 1 });
DataExchangeSchema.index({ 'exchangeDetails.startTime': -1 });

// Export models
module.exports = {
  INTERPOLIntegration: mongoose.model('INTERPOLIntegration', INTERPOLIntegrationSchema),
  EuropolIntegration: mongoose.model('EuropolIntegration', EuropolIntegrationSchema),
  UNODCStandards: mongoose.model('UNODCStandards', UNODCStandardsSchema),
  ISO27001Compliance: mongoose.model('ISO27001Compliance', ISO27001Schema),
  DataExchange: mongoose.model('DataExchange', DataExchangeSchema)
};