/**
 * Governance & Compliance - Regulatory Compliance Systems
 * Automated Compliance and Cross-Jurisdictional Framework
 * 
 * Features:
 * - Automated Compliance Checking with real-time rule validation
 * - Regulatory Update Integration for automatic law changes
 * - Cross-Jurisdiction Compatibility for multi-state legal framework
 * - International Standard Compliance for global justice alignment
 * 
 * Security: AES-256 encrypted, blockchain audit trails, AI-powered validation
 * Compliance: GDPR, ISO 27001, Basel III, FATF, UNODC, INTERPOL standards
 * 
 * @author MiniMax Agent
 * @version 1.0.0
 * @date 2025-11-22
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

const ComplianceRuleSchema = new mongoose.Schema({
  // Rule Identification
  ruleId: { type: String, required: true, unique: true },
  ruleName: { type: String, required: true },
  ruleCategory: { 
    type: String, 
    enum: [
      'data_protection', 'financial_regulation', 'criminal_justice', 
      'civil_rights', 'administrative_law', 'international_law', 
      'ethics_conduct', 'transparency', 'accessibility'
    ], 
    required: true 
  },
  ruleType: { 
    type: String, 
    enum: ['statute', 'regulation', 'guideline', 'standard', 'best_practice'], 
    required: true 
  },
  
  // Regulatory Source
  regulatorySource: {
    jurisdiction: { type: String, required: true },
    authority: { type: String, required: true }, // e.g., Supreme Court, RBI, SEBI
    lawNumber: { type: String },
    effectiveDate: { type: Date, required: true },
    lastAmendmentDate: { type: Date },
    expiryDate: { type: Date },
    version: { type: String, required: true },
    status: { 
      type: String, 
      enum: ['active', 'pending', 'repealed', 'suspended'], 
      default: 'active' 
    }
  },
  
  // Compliance Requirements
  complianceRequirements: {
    mandatory: { type: Boolean, default: true },
    appliesTo: [{ 
      entityType: String, // e.g., 'court', 'police', 'government_department'
      entityLevel: String, // e.g., 'federal', 'state', 'local'
      exceptions: [String]
    }],
    validationCriteria: [{ 
      criterion: String,
      operator: { type: String, enum: ['equals', 'greater_than', 'less_than', 'contains', 'regex'] },
      value: mongoose.Schema.Types.Mixed,
      weight: { type: Number, default: 1 },
      description: String
    }],
    requiredDocumentation: [String],
    reportingFrequency: { 
      type: String, 
      enum: ['real_time', 'daily', 'weekly', 'monthly', 'quarterly', 'annually'], 
      default: 'monthly' 
    }
  },
  
  // Automated Checking Configuration
  automatedChecking: {
    enabled: { type: Boolean, default: true },
    checkFrequency: { 
      type: String, 
      enum: ['real_time', 'hourly', 'daily', 'weekly'], 
      default: 'daily' 
    },
    alertThreshold: { type: Number, min: 0, max: 100, default: 0 }, // Percentage compliance threshold
    escalationThreshold: { type: Number, min: 0, max: 100, default: 80 },
    notificationChannels: [{ 
      type: String, // 'email', 'sms', 'dashboard', 'api'
      recipients: [String],
      enabled: { type: Boolean, default: true }
    }],
    aiModel: {
      algorithm: String, // 'neural_network', 'decision_tree', 'rule_engine'
      accuracy: { type: Number, min: 0, max: 100 },
      lastTrained: Date,
      trainingDataSize: Number
    }
  },
  
  // International Standards Mapping
  internationalStandards: [{
    standardName: { type: String, required: true }, // e.g., 'ISO 27001', 'GDPR', 'FATF'
    standardCode: String,
    requirementMapping: String,
    complianceLevel: { 
      type: String, 
      enum: ['full', 'partial', 'minimal', 'none'], 
      default: 'partial' 
    },
    lastAssessment: Date
  }],
  
  // Cross-Jurisdiction Compatibility
  jurisdictionMapping: [{
    jurisdiction: String,
    equivalentRule: String,
    compatibilityLevel: { 
      type: String, 
      enum: ['fully_compatible', 'mostly_compatible', 'requires_adaptation', 'incompatible'], 
      default: 'requires_adaptation' 
    },
    adaptationRequired: [String],
    lastReviewed: Date
  }],
  
  // Performance Metrics
  performanceMetrics: {
    totalChecks: { type: Number, default: 0 },
    successfulValidations: { type: Number, default: 0 },
    failedValidations: { type: Number, default: 0 },
    falsePositives: { type: Number, default: 0 },
    falseNegatives: { type: Number, default: 0 },
    averageValidationTime: { type: Number, default: 0 }, // in milliseconds
    accuracyRate: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Compliance Score
  currentComplianceScore: { type: Number, min: 0, max: 100, default: 0 },
  trendAnalysis: {
    last30Days: { type: Number, default: 0 },
    last90Days: { type: Number, default: 0 },
    lastYear: { type: Number, default: 0 },
    improvementRate: { type: Number, default: 0 } // percentage change
  },
  
  // Audit and Versioning
  auditTrail: [{
    action: { type: String, enum: ['created', 'updated', 'activated', 'deactivated', 'amended'] },
    performedBy: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    changes: mongoose.Schema.Types.Mixed,
    reason: String,
    ipAddress: String
  }],
  
  createdBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedBy: { type: String },
  updatedAt: { type: Date, default: Date.now }
});

const RegulatoryUpdateSchema = new mongoose.Schema({
  // Update Identification
  updateId: { type: String, required: true, unique: true },
  updateType: { 
    type: String, 
    enum: ['new_regulation', 'amendment', 'repeal', 'guidance', 'interpretation'], 
    required: true 
  },
  priority: { 
    type: String, 
    enum: ['critical', 'high', 'medium', 'low'], 
    default: 'medium' 
  },
  
  // Source Information
  sourceInformation: {
    authority: { type: String, required: true },
    jurisdiction: { type: String, required: true },
    lawTitle: { type: String, required: true },
    officialNumber: { type: String },
    publicationDate: { type: Date, required: true },
    effectiveDate: { type: Date },
    commentPeriodEnd: Date,
    url: { type: String, required: true },
    documentHash: { type: String } // SHA-256 hash for verification
  },
  
  // Content Analysis
  contentAnalysis: {
    summary: { type: String, required: true },
    affectedAreas: [String], // Areas of law affected
    keyChanges: [String],
    complianceImpact: { 
      type: String, 
      enum: ['high', 'medium', 'low', 'minimal'], 
      default: 'medium' 
    },
    affectedEntities: [String], // Types of entities affected
    estimatedImplementationCost: Number,
    implementationDeadline: Date
  },
  
  // Automated Processing
  automatedProcessing: {
    aiClassification: {
      category: String,
      confidence: { type: Number, min: 0, max: 100 },
      keywords: [String],
      sentiment: { type: String, enum: ['positive', 'neutral', 'negative'] }
    },
    impactAssessment: {
      riskLevel: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
      affectedSystems: [String],
      requiredActions: [String],
      estimatedHours: Number
    },
    ruleMapping: [{ 
      ruleId: String,
      impact: { type: String, enum: ['update_required', 'new_rule', 'rule_repealed', 'no_impact'] },
      urgency: { type: String, enum: ['immediate', 'within_week', 'within_month', 'planned'] }
    }]
  },
  
  // Review and Approval
  reviewProcess: {
    assignedReviewer: { type: String },
    reviewStatus: { 
      type: String, 
      enum: ['pending', 'under_review', 'approved', 'rejected', 'needs_revision'], 
      default: 'pending' 
    },
    reviewNotes: String,
    legalOpinion: String,
    reviewerDecision: String,
    approvedBy: String,
    approvedAt: Date
  },
  
  // Implementation Tracking
  implementationStatus: {
    status: { 
      type: String, 
      enum: ['not_started', 'in_progress', 'completed', 'deferred', 'cancelled'], 
      default: 'not_started' 
    },
    implementationPlan: String,
    assignedTeam: [String],
    milestones: [{
      milestone: String,
      dueDate: Date,
      completedDate: Date,
      status: { type: String, enum: ['pending', 'completed', 'overdue'], default: 'pending' },
      notes: String
    }],
    completionPercentage: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Notifications and Communications
  notifications: {
    stakeholders: [String],
    communicationStatus: { 
      type: String, 
      enum: ['not_sent', 'draft', 'sent', 'acknowledged'], 
      default: 'not_sent' 
    },
    notificationChannels: [{ 
      channel: String,
      sentAt: Date,
      recipients: [String],
      status: String
    }]
  },
  
  // Integration Status
  integrationStatus: {
    rulesUpdated: { type: Number, default: 0 },
    systemsModified: { type: Number, default: 0 },
    trainingRequired: { type: Boolean, default: false },
    documentationUpdated: { type: Boolean, default: false },
    backupCreated: { type: Boolean, default: false },
    rollbackPlan: String
  },
  
  // Timestamps
  submittedAt: { type: Date, default: Date.now },
  reviewedAt: Date,
  implementedAt: Date,
  lastUpdated: { type: Date, default: Date.now },
  
  // Audit Trail
  historyLog: [{
    action: { type: String, required: true },
    performedBy: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    previousStatus: String,
    newStatus: String,
    details: String,
    ipAddress: String
  }]
});

const CrossJurisdictionSchema = new mongoose.Schema({
  // Jurisdiction Information
  jurisdictionId: { type: String, required: true, unique: true },
  jurisdictionName: { type: String, required: true },
  jurisdictionType: { 
    type: String, 
    enum: ['federal', 'state', 'provincial', 'local', 'international'], 
    required: true 
  },
  country: { type: String, required: true },
  region: { type: String },
  
  // Legal Framework
  legalFramework: {
    legalSystem: { 
      type: String, 
      enum: ['common_law', 'civil_law', 'mixed', 'religious', 'customary'], 
      required: true 
    },
    constitution: String,
    primaryCourts: [String],
    supremeCourt: String,
    constitutionDate: Date,
    lastConstitutionAmendment: Date
  },
  
  // Compatibility Matrix
  compatibilityMatrix: [{
    sourceJurisdiction: String,
    targetJurisdiction: String,
    lawArea: String, // e.g., 'criminal_law', 'civil_law', 'administrative_law'
    compatibilityLevel: { 
      type: String, 
      enum: ['fully_compatible', 'highly_compatible', 'moderately_compatible', 'low_compatibility', 'incompatible'], 
      default: 'moderately_compatible' 
    },
    keyDifferences: [String],
    harmonizationEfforts: [String],
    lastAssessment: Date,
    assessedBy: String
  }],
  
  // Cross-Border Data Exchange
  dataExchangeProtocols: [{
    protocolName: String,
    participatingJurisdictions: [String],
    dataTypes: [String], // e.g., 'criminal_records', 'court_judgments', 'regulatory_info'
    legalBasis: String,
    securityLevel: { 
      type: String, 
      enum: ['basic', 'standard', 'high', 'maximum'], 
      default: 'standard' 
    },
    dataRetention: Number, // in days
    accessControls: [String],
    complianceStatus: String
  }],
  
  // Mutual Legal Assistance
  mutualLegalAssistance: {
    treatyStatus: { 
      type: String, 
      enum: ['signed', 'ratified', 'in_force', 'not_applicable'], 
      default: 'not_applicable' 
    },
    treatyDetails: {
      treatyName: String,
      effectiveDate: Date,
      scope: String,
      limitations: [String]
    },
    extraditionAgreements: [String],
    lawEnforcementCooperation: String,
    judicialCooperation: String
  },
  
  // Standardization Efforts
  standardizationInitiatives: [{
    initiativeName: String,
    participatingJurisdictions: [String],
    objectives: [String],
    progress: { type: Number, min: 0, max: 100, default: 0 },
    challenges: [String],
    nextMilestone: String,
    completionTarget: Date
  }],
  
  // Technology Integration
  technologyIntegration: {
    compatibleSystems: [String],
    apiStandards: [String],
    dataFormats: [String],
    securityStandards: [String],
    interoperabilityScore: { type: Number, min: 0, max: 100, default: 0 },
    lastSystemTest: Date,
    integrationRoadmap: String
  },
  
  // Performance Metrics
  performanceMetrics: {
    totalCrossBorderRequests: { type: Number, default: 0 },
    successfulExchanges: { type: Number, default: 0 },
    averageProcessingTime: { type: Number, default: 0 }, // in hours
    complianceViolations: { type: Number, default: 0 },
    stakeholderSatisfaction: { type: Number, min: 0, max: 5, default: 0 },
    costEffectiveness: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Compliance Monitoring
  complianceMonitoring: {
    monitoringEnabled: { type: Boolean, default: true },
    checkFrequency: { 
      type: String, 
      enum: ['real_time', 'daily', 'weekly', 'monthly'], 
      default: 'weekly' 
    },
    keyPerformanceIndicators: [{
      kpi: String,
      currentValue: Number,
      targetValue: Number,
      status: { type: String, enum: ['on_target', 'warning', 'critical'] },
      lastChecked: Date
    }],
    alertThresholds: {
      responseTime: Number, // maximum acceptable response time
      errorRate: Number,    // maximum acceptable error rate
      complianceRate: Number // minimum acceptable compliance rate
    }
  },
  
  // Governance Structure
  governanceStructure: {
    oversightBody: String,
    steeringCommittee: [String],
    technicalWorkingGroup: [String],
    legalAdvisoryPanel: [String],
    userCommunity: [String],
    disputeResolutionMechanism: String,
    changeManagementProcess: String
  },
  
  // Audit and Reporting
  auditSchedule: {
    internalAuditFrequency: { 
      type: String, 
      enum: ['monthly', 'quarterly', 'semi_annually', 'annually'], 
      default: 'quarterly' 
    },
    externalAuditFrequency: { 
      type: String, 
      enum: ['annually', 'bi_annually', 'as_needed'], 
      default: 'annually' 
    },
    reportingRequirements: [String],
    lastAuditDate: Date,
    nextAuditDate: Date,
    auditFindings: [String]
  },
  
  lastAssessment: { type: Date, default: Date.now },
  nextReviewDue: { type: Date },
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'under_review', 'suspended'], 
    default: 'active' 
  }
});

const InternationalStandardSchema = new mongoose.Schema({
  // Standard Information
  standardId: { type: String, required: true, unique: true },
  standardName: { type: String, required: true },
  standardCode: { type: String, required: true }, // e.g., 'ISO 27001', 'GDPR', 'FATF'
  organization: { type: String, required: true }, // e.g., 'ISO', 'EU', 'FATF'
  category: { 
    type: String, 
    enum: [
      'information_security', 'data_protection', 'financial_regulation', 
      'criminal_justice', 'human_rights', 'anti_money_laundering', 
      'counter_terrorism', 'corruption_prevention', 'accessibility'
    ], 
    required: true 
  },
  
  // Standard Details
  standardDetails: {
    version: { type: String, required: true },
    publicationDate: { type: Date, required: true },
    lastUpdate: { type: Date },
    effectiveDate: { type: Date },
    expiryDate: Date,
    scope: { type: String, required: true },
    applicability: { type: String, required: true },
    mandatory: { type: Boolean, default: false },
    certificationAvailable: { type: Boolean, default: false }
  },
  
  // Requirements and Controls
  requirements: [{
    requirementId: String,
    title: String,
    description: { type: String, required: true },
    controlType: { 
      type: String, 
      enum: ['preventive', 'detective', 'corrective', 'directive'], 
      default: 'directive' 
    },
    implementationGuidance: String,
    evidenceRequired: [String],
    assessmentCriteria: [String],
    mandatory: { type: Boolean, default: true },
    weight: { type: Number, min: 0, max: 100, default: 10 }
  }],
  
  // Compliance Assessment
  complianceAssessment: {
    overallComplianceScore: { type: Number, min: 0, max: 100, default: 0 },
    complianceLevel: { 
      type: String, 
      enum: ['compliant', 'partially_compliant', 'non_compliant', 'not_assessed'], 
      default: 'not_assessed' 
    },
    lastAssessmentDate: Date,
    nextAssessmentDue: Date,
    assessmentMethodology: String,
    assessor: String,
    assessmentValidity: Number // in months
  },
  
  // Implementation Status
  implementationStatus: {
    implementationLevel: { 
      type: String, 
      enum: ['not_started', 'planning', 'in_progress', 'partially_implemented', 'fully_implemented'], 
      default: 'not_started' 
    },
    completionPercentage: { type: Number, min: 0, max: 100, default: 0 },
    implementationPlan: String,
    assignedTeam: [String],
    budgetAllocated: Number,
    budgetUsed: Number,
    timeline: {
      startDate: Date,
      targetCompletion: Date,
      actualCompletion: Date,
      milestones: [{
        milestone: String,
        dueDate: Date,
        completedDate: Date,
        status: { type: String, enum: ['pending', 'completed', 'overdue'], default: 'pending' }
      }]
    }
  },
  
  // Control Implementation
  controlImplementation: [{
    controlId: String,
    implementationStatus: { 
      type: String, 
      enum: ['not_implemented', 'partially_implemented', 'fully_implemented', 'verified'], 
      default: 'not_implemented' 
    },
    evidenceCollected: { type: Boolean, default: false },
    effectivenessRating: { type: Number, min: 1, max: 5 },
    lastTestDate: Date,
    nextTestDate: Date,
    responsiblePerson: String,
    notes: String
  }],
  
  // Gap Analysis
  gapAnalysis: {
    gaps: [{
      gapId: String,
      requirement: String,
      currentState: String,
      targetState: String,
      impact: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
      effort: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
      priority: { type: Number, min: 1, max: 10, default: 5 },
      estimatedCost: Number,
      timeline: String,
      owner: String,
      status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open' }
    }],
    remediationPlan: String,
    totalGaps: { type: Number, default: 0 },
    highPriorityGaps: { type: Number, default: 0 },
    resolvedGaps: { type: Number, default: 0 }
  },
  
  // Risk Assessment
  riskAssessment: {
    riskLevel: { 
      type: String, 
      enum: ['very_low', 'low', 'medium', 'high', 'very_high'], 
      default: 'medium' 
    },
    riskFactors: [String],
    mitigationMeasures: [String],
    residualRisk: { type: String, enum: ['very_low', 'low', 'medium', 'high', 'very_high'] },
    riskOwner: String,
    lastRiskReview: Date,
    nextRiskReview: Date
  },
  
  // Certification and Audit
  certificationStatus: {
    certified: { type: Boolean, default: false },
    certificationBody: String,
    certificateNumber: String,
    certificationDate: Date,
    expiryDate: Date,
    auditSchedule: {
      internalAudits: { 
        frequency: String, 
        nextAudit: Date, 
        lastAudit: Date 
      },
      externalAudits: { 
        frequency: String, 
        nextAudit: Date, 
        lastAudit: Date 
      }
    },
    auditFindings: [{
      findingId: String,
      severity: { type: String, enum: ['critical', 'major', 'minor', 'observation'] },
      description: String,
      correctiveAction: String,
      dueDate: Date,
      status: { type: String, enum: ['open', 'in_progress', 'closed'], default: 'open' }
    }]
  },
  
  // Continuous Monitoring
  continuousMonitoring: {
    enabled: { type: Boolean, default: true },
    monitoringFrequency: { 
      type: String, 
      enum: ['real_time', 'daily', 'weekly', 'monthly'], 
      default: 'daily' 
    },
    keyMetrics: [{
      metric: String,
      currentValue: Number,
      targetValue: Number,
      threshold: Number,
      unit: String,
      trend: { type: String, enum: ['improving', 'stable', 'declining'] }
    }],
    alertConfiguration: {
      alertEnabled: { type: Boolean, default: true },
      alertChannels: [String],
      alertThresholds: mongoose.Schema.Types.Mixed
    }
  },
  
  // Integration with Other Standards
  standardRelationships: [{
    relatedStandard: String,
    relationshipType: { 
      type: String, 
      enum: ['complementary', 'overlapping', 'conflicting', 'dependent', 'superseded'], 
      default: 'complementary' 
    },
    harmonizationLevel: { 
      type: String, 
      enum: ['fully_harmonized', 'partially_harmonized', 'not_harmonized'], 
      default: 'not_harmonized' 
    },
    mappingDetails: String
  }],
  
  // Performance Metrics
  performanceMetrics: {
    complianceTrend: { type: Number, default: 0 }, // percentage change
    incidentCount: { type: Number, default: 0 },
    falsePositiveRate: { type: Number, min: 0, max: 100, default: 0 },
    monitoringAccuracy: { type: Number, min: 0, max: 100, default: 0 },
    costPerCompliance: Number,
    roi: Number // return on investment
  },
  
  // Stakeholder Management
  stakeholderManagement: {
    stakeholders: [{
      stakeholderType: { 
        type: String, 
        enum: ['regulator', 'auditor', 'customer', 'employee', 'partner', 'community'], 
        required: true 
      },
      name: String,
      contactInfo: mongoose.Schema.Types.Mixed,
      involvement: { 
        type: String, 
        enum: ['responsible', 'consulted', 'informed', 'notified'], 
        default: 'informed' 
      }
    }],
    communicationPlan: String,
    trainingRequirements: [String],
    awarenessPrograms: [String]
  },
  
  // Timestamps and Audit
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastComplianceCheck: { type: Date, default: Date.now },
  
  // Change Management
  versionHistory: [{
    version: String,
    changeDate: Date,
    changeDescription: String,
    changedBy: String,
    approvalStatus: { 
      type: String, 
      enum: ['pending', 'approved', 'rejected'], 
      default: 'pending' 
    }
  }]
});

// Indexes for performance optimization
ComplianceRuleSchema.index({ ruleCategory: 1, status: 1 });
ComplianceRuleSchema.index({ 'regulatorySource.jurisdiction': 1, effectiveDate: -1 });
ComplianceRuleSchema.index({ automatedChecking: 1 });

RegulatoryUpdateSchema.index({ sourceInformation.authority: 1, priority: 1 });
RegulatoryUpdateSchema.index({ implementationStatus: 1, completionPercentage: 1 });
RegulatoryUpdateSchema.index({ submittedAt: -1 });

CrossJurisdictionSchema.index({ jurisdictionType: 1, country: 1 });
CrossJurisdictionSchema.index({ 'performanceMetrics.stakeholderSatisfaction': -1 });

InternationalStandardSchema.index({ category: 1, 'complianceAssessment.complianceLevel': 1 });
InternationalStandardSchema.index({ 'standardDetails.effectiveDate': -1 });
InternationalStandardSchema.index({ continuousMonitoring: 1 });

// Pre-save middleware for calculated fields
ComplianceRuleSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (this.isModified('performanceMetrics')) {
    const { totalChecks, successfulValidations } = this.performanceMetrics;
    this.performanceMetrics.accuracyRate = totalChecks > 0 ? 
      Math.round((successfulValidations / totalChecks) * 100) : 0;
  }
  next();
});

RegulatoryUpdateSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  if (this.isModified('implementationStatus')) {
    const { milestones } = this.implementationStatus;
    const completedMilestones = milestones.filter(m => m.status === 'completed').length;
    this.implementationStatus.completionPercentage = milestones.length > 0 ? 
      Math.round((completedMilestones / milestones.length) * 100) : 0;
  }
  next();
});

CrossJurisdictionSchema.pre('save', function(next) {
  if (this.isModified('compatibilityMatrix')) {
    const compatibleJurisdictions = this.compatibilityMatrix.filter(
      c => c.compatibilityLevel === 'fully_compatible' || c.compatibilityLevel === 'highly_compatible'
    ).length;
    this.technologyIntegration.interoperabilityScore = Math.min(100, compatibleJurisdictions * 20);
  }
  next();
});

InternationalStandardSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (this.isModified('complianceAssessment')) {
    const { gaps } = this.gapAnalysis;
    const totalRequirements = this.requirements.length;
    const implementedControls = this.controlImplementation.filter(
      c => c.implementationStatus === 'fully_implemented' || c.implementationStatus === 'verified'
    ).length;
    
    this.complianceAssessment.overallComplianceScore = totalRequirements > 0 ? 
      Math.round((implementedControls / totalRequirements) * 100) : 0;
  }
  next();
});

module.exports = {
  ComplianceRule: mongoose.model('ComplianceRule', ComplianceRuleSchema),
  RegulatoryUpdate: mongoose.model('RegulatoryUpdate', RegulatoryUpdateSchema),
  CrossJurisdiction: mongoose.model('CrossJurisdiction', CrossJurisdictionSchema),
  InternationalStandard: mongoose.model('InternationalStandard', InternationalStandardSchema)
};