/**
 * JUSTICELEDGER OS - Database Models
 * Complete schema for all 20 modules with blockchain integration
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ==================== CORE SYSTEM MODELS ====================

// User Management
const UserSchema = new mongoose.Schema({
  userId: { type: String, unique: true, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ['ADMIN', 'POLICE', 'JUDGE', 'LAWYER', 'FORENSIC', 'PRISON', 'CITIZEN'],
    required: true
  },
  department: { type: String, required: true },
  jurisdiction: { type: String, required: true },
  accessLevel: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  lastLogin: Date,
  permissions: [String],
  twoFactorEnabled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Case Management
const CaseSchema = new mongoose.Schema({
  caseId: { type: String, unique: true, required: true },
  firNumber: String,
  firTokenId: String, // Blockchain token reference
  title: { type: String, required: true },
  description: String,
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
  status: {
    type: String,
    enum: ['ACTIVE', 'UNDER_INVESTIGATION', 'COURT_PROCEEDING', 'COMPLETED', 'CLOSED'],
    default: 'ACTIVE'
  },
  severity: { type: String, enum: ['PETTY', 'NON_COGNIZABLE', 'COGNIZABLE', 'SERIOUS', 'GRIMINAL'] },
  sections: [String], // IPC/CrPC sections
  location: {
    address: String,
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number] // [longitude, latitude]
    },
    district: String,
    state: String,
    pincode: String
  },
  parties: {
    victims: [{
      name: String,
      age: Number,
      gender: String,
      contact: String,
      address: String,
      witness: Boolean
    }],
    accused: [{
      name: String,
      age: Number,
      gender: String,
      contact: String,
      address: String,
      status: { type: String, enum: ['APPOINTED', 'APPRENHENDING'] }
    }]
  },
  assignedOfficers: [String],
  assignedJudge: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  blockchainHash: String, // Immutable case reference
  auditTrail: [{
    action: String,
    performedBy: String,
    timestamp: Date,
    details: String,
    blockchainTxId: String
  }]
});

// ==================== MODULE 1: EVIDENCE CHAIN (EviChain) ====================

const EvidenceSchema = new mongoose.Schema({
  evidenceId: { type: String, unique: true, required: true },
  tokenId: { type: String, unique: true, required: true }, // Blockchain token
  caseId: { type: String, ref: 'Case', required: true },
  evidenceType: {
    type: String,
    enum: ['PHOTO', 'VIDEO', 'DOCUMENT', 'AUDIO', 'PHYSICAL', 'DIGITAL'],
    required: true
  },
  fileName: String,
  originalHash: { type: String, required: true }, // SHA-256 hash
  encryptedHash: String, // Encrypted for security
  fileSize: Number,
  mimeType: String,
  description: String,
  location: {
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number]
    },
    address: String
  },
  collectedBy: String,
  collectedAt: { type: Date, required: true },
  chainOfCustody: [{
    holder: String,
    action: String,
    timestamp: Date,
    location: {
      coordinates: [Number],
      address: String
    },
    blockchainTxId: String,
    digitalSignature: String
  }],
  accessControl: {
    authorizedUsers: [String],
    courtAccess: Boolean,
    publicAccess: Boolean,
    expiryDate: Date
  },
  courtAdmission: {
    admitted: Boolean,
    certifiedBy: String,
    admissionDate: Date,
    certificateNumber: String
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  isTampered: { type: Boolean, default: false },
  blockchainTxId: String
});

// ==================== MODULE 2: FIR TOKENIZATION ====================

const FIRSchema = new mongoose.Schema({
  firNumber: { type: String, unique: true, required: true },
  firTokenId: String, // Blockchain reference
  caseId: { type: String, ref: 'Case', required: true },
  district: { type: String, required: true },
  policeStation: { type: String, required: true },
  dateOfOccurrence: { type: Date, required: true },
  dateOfReporting: { type: Date, default: Date.now },
  reportedBy: {
    name: String,
    age: Number,
    gender: String,
    contact: String,
    address: String,
    relation: String
  },
  complaint: {
    summary: String,
    detailed: String,
    sections: [String], // IPC sections
    cognizability: { type: String, enum: ['COGNIZABLE', 'NON_COGNIZABLE'] }
  },
  officers: {
    reportedTo: String,
    reportedAt: String,
    investigatingOfficer: String,
    approvedBy: String
  },
  aiClassification: {
    category: String,
    confidence: Number,
    riskLevel: String,
    recommendedSections: [String],
    similarCases: [String]
  },
  digitalSignatures: {
    reporter: String,
    receivingOfficer: String,
    approvingOfficer: String
  },
  edits: [{
    editedBy: String,
    editedAt: Date,
    originalHash: String,
    newHash: String,
    reason: String
  }],
  status: { type: String, enum: ['FILED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'], default: 'FILED' },
  blockchainTxId: String
});

// ==================== MODULE 3: CRIME SCENE TOKEN ====================

const CrimeSceneSchema = new mongoose.Schema({
  sceneId: { type: String, unique: true, required: true },
  caseId: { type: String, ref: 'Case', required: true },
  coordinates: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: [Number] // [longitude, latitude]
  },
  address: String,
  sealedAt: { type: Date, required: true },
  sealedBy: String,
  locationSize: String,
  accessLog: [{
    officerId: String,
    timestamp: Date,
    action: String,
    coordinates: [Number],
    biometricScan: String
  }],
  sceneTokens: [{
    tokenId: String,
    type: String,
    description: String,
    originalHash: String,
    location: String
  }],
  officers: [{
    badgeNumber: String,
    name: String,
    role: String,
    verified: Boolean,
    verificationTime: Date
  }],
  blockchainSeal: String,
  status: { type: String, enum: ['ACTIVE', 'PROCESSING', 'RELEASED'], default: 'ACTIVE' }
});

// ==================== MODULE 4: FORENSIC LAB ====================

const ForensicCaseSchema = new mongoose.Schema({
  forensicId: { type: String, unique: true, required: true },
  caseId: { type: String, ref: 'Case', required: true },
  labName: String,
  assignedScientist: String,
  sampleTypes: [String],
  evidenceIds: [String],
  tests: [{
    testName: String,
    testType: String,
    status: { type: String, enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED'], default: 'PENDING' },
    startDate: Date,
    endDate: Date,
    results: String,
    confidence: Number,
    digitalSignature: String
  }],
  chainOfCustody: [{
    transferTime: Date,
    fromPerson: String,
    toPerson: String,
    location: String,
    signature: String,
    blockchainTxId: String
  }],
  medicalRecords: {
    bloodSamples: [String],
    dnaSamples: [String],
    medicalHistory: String,
    testResults: String,
    doctorRecommendations: String
  },
  antiTamperingChecks: [{
    checkTime: Date,
    integrityHash: String,
    verificationStatus: String,
    auditor: String
  }],
  blockchainVerification: String
});

// ==================== MODULE 5: INVESTIGATION LEDGER ====================

const InvestigationSchema = new mongoose.Schema({
  investigationId: { type: String, unique: true, required: true },
  caseId: { type: String, ref: 'Case', required: true },
  investigatingOfficer: String,
  startDate: { type: Date, required: true },
  currentPhase: {
    type: String,
    enum: ['INITIAL', 'EVIDENCE_COLLECTION', 'WITNESS_INTERVIEW', 'ACCUSATION', 'PROSECUTION', 'COMPLETED'],
    default: 'INITIAL'
  },
  activities: [{
    activityId: String,
    type: String,
    description: String,
    timestamp: Date,
    location: {
      coordinates: [Number],
      address: String
    },
    evidenceCollected: [String],
    witnesses: [String],
    officerSignature: String
  }],
  queryLogs: [{
    queryId: String,
    source: String,
    query: String,
    response: String,
    timestamp: Date,
    relevance: String
  }],
  witnessStatements: [{
    statementId: String,
    witnessName: String,
    statement: String,
    dateOfStatement: Date,
    witnessed: Boolean,
    digitalSignature: String
  }],
  investigationTimeline: [{
    timestamp: Date,
    event: String,
    details: String,
    officerId: String,
    blockchainHash: String
  }],
  aiSuggestions: [{
    suggestionId: String,
    type: String,
    description: String,
    confidence: Number,
    implemented: Boolean
  }]
});

// ==================== MODULE 6: COURT PROCEEDINGS ====================

const CourtProceedingSchema = new mongoose.Schema({
  proceedingId: { type: String, unique: true, required: true },
  caseId: { type: String, ref: 'Case', required: true },
  courtName: String,
  judgeName: String,
  hearingNumber: Number,
  hearingDate: Date,
  proceedingType: {
    type: String,
    enum: ['HEARING', 'JUDGEMENT', 'ARGUMENT', 'EVIDENCE_PRESENTATION', 'SENTENCE'],
    required: true
  },
  participants: {
    judge: String,
    plaintiff: String,
    defendant: String,
    lawyers: [String],
    witnesses: [String]
  },
  minutes: {
    summary: String,
    detailed: String,
    arguments: [String],
    evidences: [String]
  },
  decisions: {
    type: String,
    description: String,
    implications: String,
    nextHearing: Date
  },
  lawyerSubmissions: [{
    lawyerId: String,
    documentType: String,
    content: String,
    timestamp: Date,
    blockchainHash: String
  }],
  judgeNotes: [{
    timestamp: Date,
    note: String,
    caseReference: String
  }],
  autoCalendar: {
    nextHearingDate: Date,
    reason: String,
    requiredAttendees: [String]
  },
  adjournment: {
    reason: String,
    newDate: Date,
    resumptionTime: Date
  }
});

// ==================== MODULE 7: LAWYER PORTAL ====================

const LawyerCaseSchema = new mongoose.Schema({
  lawyerId: { type: String, required: true },
  caseIds: [String],
  caseFiles: [{
    caseId: String,
    accessLevel: String,
    lastAccessed: Date,
    evidenceRequested: [String],
    documentsSubmitted: [String]
  }],
  evidenceRequests: [{
    requestId: String,
    caseId: String,
    evidenceId: String,
    reason: String,
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    requestedDate: Date,
    approvedDate: Date,
    blockchainHash: String
  }],
  secureExchanges: [{
    exchangeId: String,
    caseId: String,
    from: String,
    to: String,
    documentHash: String,
    timestamp: Date,
    encryptionKey: String
  }],
  eFilings: [{
    filingId: String,
    caseId: String,
    documentType: String,
    content: String,
    timestamp: Date,
    status: String,
    blockchainProof: String
  }]
});

// ==================== MODULE 8: JUDICIAL ORDERS ====================

const JudicialOrderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true, required: true },
  caseId: { type: String, ref: 'Case', required: true },
  orderType: {
    type: String,
    enum: ['ARREST_WARRANT', 'SEARCH_WARRANT', 'BOND', 'SENTENCE', 'ACQUITTAL', 'SUSPENSION'],
    required: true
  },
  content: String,
  issuedBy: String,
  issuedDate: { type: Date, default: Date.now },
  validityPeriod: Number, // in days
  status: { type: String, enum: ['ISSUED', 'EXECUTED', 'EXPIRED', 'CANCELLED'], default: 'ISSUED' },
  blockchainNotarization: {
    hash: String,
    timestamp: Date,
    signature: String,
    txId: String
  },
  deliveryInfo: {
    deliveredTo: String,
    deliveryMethod: String,
    deliveredAt: Date,
    confirmation: String
  },
  appeal: {
    isAppealable: Boolean,
    appealDeadline: Date,
    appealHistory: [String]
  },
  autoLinks: {
    warrantExpiry: Date,
    policeStation: String,
    complianceTracking: Boolean
  }
});

// ==================== REMAINING MODELS (9-20) ====================

// Module 9: Digital Warrant System
const WarrantSchema = new mongoose.Schema({
  warrantId: { type: String, unique: true, required: true },
  type: { type: String, enum: ['ARREST', 'SEARCH', 'SUMMONS'], required: true },
  caseId: String,
  issuedBy: String,
  issuedDate: { type: Date, default: Date.now },
  target: String,
  purpose: String,
  validity: Number,
  status: { type: String, enum: ['ACTIVE', 'EXECUTED', 'EXPIRED'], default: 'ACTIVE' },
  blockchainSignature: String,
  complianceTracking: [{
    action: String,
    timestamp: Date,
    officerId: String,
    blockchainTxId: String
  }]
});

// Module 10: Prison Transfer Ledger
const PrisonTransferSchema = new mongoose.Schema({
  transferId: { type: String, unique: true, required: true },
  prisonerId: String,
  fromPrison: String,
  toPrison: String,
  transferReason: String,
  medicalStatus: String,
  courtOrder: String,
  transferDate: Date,
  releaseVerification: {
    isReleased: Boolean,
    releaseDate: Date,
    verification: String
  },
  blockchainRecord: String
});

// Module 11: Citizen Crime Portal
const CitizenComplaintSchema = new mongoose.Schema({
  complaintId: { type: String, unique: true, required: true },
  complainantType: { type: String, enum: ['IDENTIFIED', 'ANONYMOUS'], required: true },
  complaintDetails: {
    type: String,
    category: String,
    location: {
      coordinates: [Number],
      address: String
    },
    description: String
  },
  status: { type: String, enum: ['FILED', 'UNDER_REVIEW', 'CONVERTED_TO_FIR', 'DISMISSED'], default: 'FILED' },
  tracking: [{
    update: String,
    timestamp: Date,
    officerId: String
  }],
  anonymousTip: {
    isAnonymous: Boolean,
    tipContent: String,
    tipsterId: String,
    securityLevel: String
  },
  chatLog: [{
    timestamp: Date,
    message: String,
    from: String,
    encrypted: Boolean
  }]
});

// Module 12: Criminal Identity Ledger
const CriminalIdentitySchema = new mongoose.Schema({
  criminalId: { type: String, unique: true, required: true },
  fingerprints: {
    leftThumb: String,
    rightThumb: String,
    leftIndex: String,
    rightIndex: String,
    patternType: String
  },
  facialProfile: {
    photoHash: String,
    facialEncoding: String,
    biometricTemplate: String
  },
  criminalHistory: [{
    caseId: String,
    offence: String,
    sentence: String,
    convictionDate: Date
  }],
  identityVerification: {
    isVerified: Boolean,
    verifiedBy: String,
    verificationMethod: String,
    verificationDate: Date
  },
  duplicatePrevention: {
    isDuplicate: Boolean,
    similarIds: [String],
    confidenceScore: Number
  }
});

// Module 13: Digital IPC/CrPC Engine
const LegalRecommendationSchema = new mongoose.Schema({
  caseId: String,
  aiRecommendations: [{
    lawSection: String,
    confidence: Number,
    reasoning: String,
    precedent: String
  }],
  sectionMapping: [{
    description: String,
    applicableSections: [String],
    confidence: Number
  }],
  bailEligibility: {
    score: Number,
    recommendation: String,
    factors: [String]
  },
  penaltyPrediction: {
    minimum: String,
    maximum: String,
    probable: String,
    confidence: Number
  }
});

// Module 14: Fraud Detection
const FraudDetectionSchema = new mongoose.Schema({
  caseId: String,
  anomalyDetection: [{
    type: String,
    description: String,
    confidence: Number,
    pattern: String,
    timestamp: Date
  }],
  riskScoring: {
    overallRisk: Number,
    riskFactors: [String],
    mitigationSuggestions: [String]
  },
  fraudGraph: {
    connections: [String],
    suspiciousLinks: [String],
    networkAnalysis: String
  }
});

// Module 15: National Evidence Exchange (NEX)
const EvidenceExchangeSchema = new mongoose.Schema({
  exchangeId: { type: String, unique: true, required: true },
  evidenceId: String,
  fromState: String,
  toState: String,
  requestingAgency: String,
  purpose: String,
  approvalStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  transferDate: Date,
  blockchainProof: String,
  apiAccess: {
    ed: Boolean,
    cbi: Boolean,
    nia: Boolean
  }
});

// Module 16: Judicial AI Copilot
const AICopilotSchema = new mongoose.Schema({
  caseId: String,
  firSummaries: {
    summary: String,
    keyPoints: [String],
    aiConfidence: Number
  },
  evidenceSynthesis: {
    summaries: [String],
    connections: [String],
    contradictions: [String]
  },
  judgeAssistant: {
    briefings: [String],
    recommendations: [String],
    similarCases: [String]
  },
  lawyerPreparation: {
    caseAnalysis: String,
    weaknessPoints: [String],
    strengthPoints: [String],
    preparationPlan: String
  }
});

// Module 17: Court Scheduling
const CourtScheduleSchema = new mongoose.Schema({
  caseId: String,
  judge: String,
  scheduledDate: Date,
  priority: { type: String, enum: ['NORMAL', 'POCSO', 'ELDERLY', 'WOMEN'], default: 'NORMAL' },
  estimatedDuration: Number,
  aiPredictions: {
    complexityScore: Number,
    likelihood: Number,
    recommendations: [String]
  },
  loadBalancing: {
    judgeWorkload: Number,
    courtAvailability: [Date],
    optimalSlot: Date
  }
});

// Module 18: E-Discovery
const DocumentIntelligenceSchema = new mongoose.Schema({
  documentId: { type: String, unique: true, required: true },
  caseId: String,
  aiClassification: {
    category: String,
    confidence: Number,
    keywords: [String]
  },
  duplicateDetection: {
    isDuplicate: Boolean,
    originalDocument: String,
    similarityScore: Number
  },
  relevanceScoring: {
    score: Number,
    keyPhrases: [String],
    relevanceFactors: [String]
  },
  autoScan: {
    pagesProcessed: Number,
    extraction: String,
    timestamp: Date
  }
});

// Module 19: Integrity & Anti-Corruption
const IntegrityWatchSchema = new mongoose.Schema({
  caseId: String,
  delayPatterns: [{
    stage: String,
    averageDelay: Number,
    suspiciousDelays: [Date],
    correlation: String
  }],
  behaviorAnalysis: {
    suspiciousPatterns: [String],
    riskLevel: String,
    investigationRequired: Boolean
  },
  corruptionAlerts: [{
    alertId: String,
    type: String,
    description: String,
    severity: String,
    timestamp: Date
  }],
  complaintBlockchain: {
    complaints: [String],
    resolutions: [String],
    auditTrail: [String]
  }
});

// Module 20: National Analytics
const JusticeAnalyticsSchema = new mongoose.Schema({
  district: String,
  state: String,
  crimeHeatmap: {
    coordinates: [Number],
    crimeType: String,
    frequency: Number,
    timeframe: String
  },
  caseDisposalRate: {
    targetRate: Number,
    actualRate: Number,
    trend: String,
    timeFrame: String
  },
  judgePerformance: {
    judgeId: String,
    casesHandled: Number,
    averageTime: Number,
    efficiencyScore: Number
  },
  prisonCapacity: {
    prison: String,
    capacity: Number,
    occupancy: Number,
    utilizationRate: Number
  },
  predictivePolicing: {
    predictions: [String],
    confidence: Number,
    areas: [String],
    timeframes: [String]
  }
});

// ==================== NEW: 15 ADDITIONAL JUSTICE MODELS ====================

// 1. Cybercrime Investigation Models
const { DigitalEvidence, ForensicAnalysis, CybercrimeCase } = require('./Cybercrime');

// 2. Financial Crimes Models
const { FinancialTransaction, AssetFreeze, FinancialCrimesCase } = require('./FinancialCrimes');

// 3. Victim Support Services Models
const { Victim, TraumaAssessment, WitnessProtection, CrisisIntervention } = require('./VictimSupport');

// 4. Juvenile Justice Models
const { Juvenile, JuvenileAssessment, DiversionProgram, RehabilitationPlan } = require('./JuvenileJustice');

// 5. Environmental Crimes Models
const { EnvironmentalImpact, WildlifeCrime, EnvironmentalRemediation, EnvironmentalCrimeCase } = require('./EnvironmentalCrimes');

// 6. Terrorism Investigation Models
const { TerroristNetwork, SurveillanceOperation, ThreatAssessment, TerrorismInvestigation } = require('./Terrorism');

// 7. Human Rights Violations Models
const { HumanRightsViolation, Remedy, InternationalReport, HumanRightsCase } = require('./HumanRights');

// 8. Consumer Disputes Models
const { ConsumerDispute, ComplianceMonitoring, ConsumerProtectionCampaign } = require('./ConsumerDisputes');

// 9. Corporate Governance Models
const { CorporateFraud, RegulatoryCompliance, StakeholderEngagement } = require('./CorporateGovernance');

// 10. Intellectual Property Models
const { IntellectualProperty, IPDispute, PatentOpposition, TradeSecret } = require('./IntellectualProperty');

// NEW: 5 Specialized Service Models

// 11. Video Conferencing Models
const { VideoSession, CourtroomSession, Recording } = require('./VideoConferencing');

// 12. Digital Signatures Models
const { DigitalSignature, SignatureCertificate, SignatureValidation } = require('./DigitalSignatures');

// 13. Electronic Seals Models
const { ElectronicSeal, SealVerification, SealTemplate } = require('./ElectronicSeals');

// 14. Blockchain Notarization Models
const { Notarization, CrossChainVerification, ComplianceReport } = require('./BlockchainNotarization');

// 15. Smart Witness Protection Models
const { WitnessProtection: SmartWitnessProtection, BehavioralAnalysis, EmergencyProtocol } = require('./SmartWitnessProtection');

// ==================== NEW: ANALYTICS & REPORTING MODELS ====================

// Analytics Dashboard Models
const { AnalyticsDashboard, DashboardData } = require('./AnalyticsDashboard');

// Crime Mapping Models
const { CrimePattern, CrimeHeatMap } = require('./CrimeMapping');

// Predictive Policing Models
const { PredictiveModel, PatrolRecommendation, ResourceOptimization } = require('./PredictivePolicing');

// Performance Metrics Models
const { PerformanceMetric, TeamPerformance, Benchmark } = require('./PerformanceMetrics');

// Budget Analytics Models
const { Budget, ExpenseTracking, CostAnalysis, RevenueTracking } = require('./BudgetAnalytics');

// Compliance Reporting Models
const { ComplianceReport, RegulatoryRequirement, ComplianceStatus } = require('./ComplianceReporting');

// Audit Trail Analytics Models
const { AuditLog, SystemAnalytics, UserBehavior, ComplianceAudit } = require('./AuditTrailAnalytics');

// Transparency & FOI Models
const { TransparencyDashboard, PublicStatistics, FreedomOfInformation, PublicData } = require('./TransparencyFOI');

// Export all models (Original 20 + New 15 + Analytics 10 = 45+ total)
const models = {
  // Original 20 Modules
  User: mongoose.model('User', UserSchema),
  Case: mongoose.model('Case', CaseSchema),
  Evidence: mongoose.model('Evidence', EvidenceSchema),
  FIR: mongoose.model('FIR', FIRSchema),
  CrimeScene: mongoose.model('CrimeScene', CrimeSceneSchema),
  ForensicCase: mongoose.model('ForensicCase', ForensicCaseSchema),
  Investigation: mongoose.model('Investigation', InvestigationSchema),
  CourtProceeding: mongoose.model('CourtProceeding', CourtProceedingSchema),
  LawyerCase: mongoose.model('LawyerCase', LawyerCaseSchema),
  JudicialOrder: mongoose.model('JudicialOrder', JudicialOrderSchema),
  Warrant: mongoose.model('Warrant', WarrantSchema),
  PrisonTransfer: mongoose.model('PrisonTransfer', PrisonTransferSchema),
  CitizenComplaint: mongoose.model('CitizenComplaint', CitizenComplaintSchema),
  CriminalIdentity: mongoose.model('CriminalIdentity', CriminalIdentitySchema),
  LegalRecommendation: mongoose.model('LegalRecommendation', LegalRecommendationSchema),
  FraudDetection: mongoose.model('FraudDetection', FraudDetectionSchema),
  EvidenceExchange: mongoose.model('EvidenceExchange', EvidenceExchangeSchema),
  AICopilot: mongoose.model('AICopilot', AICopilotSchema),
  CourtSchedule: mongoose.model('CourtSchedule', CourtScheduleSchema),
  DocumentIntelligence: mongoose.model('DocumentIntelligence', DocumentIntelligenceSchema),
  IntegrityWatch: mongoose.model('IntegrityWatch', IntegrityWatchSchema),
  JusticeAnalytics: mongoose.model('JusticeAnalytics', JusticeAnalyticsSchema),

  // NEW: Additional 15 Modules
  
  // Cybercrime Investigation
  DigitalEvidence,
  ForensicAnalysis,
  CybercrimeCase,

  // Financial Crimes
  FinancialTransaction,
  AssetFreeze,
  FinancialCrimesCase,

  // Victim Support Services
  Victim,
  TraumaAssessment,
  WitnessProtection,
  CrisisIntervention,

  // Juvenile Justice
  Juvenile,
  JuvenileAssessment,
  DiversionProgram,
  RehabilitationPlan,

  // Environmental Crimes
  EnvironmentalImpact,
  WildlifeCrime,
  EnvironmentalRemediation,
  EnvironmentalCrimeCase,

  // Terrorism Investigation
  TerroristNetwork,
  SurveillanceOperation,
  ThreatAssessment,
  TerrorismInvestigation,

  // Human Rights Violations
  HumanRightsViolation,
  Remedy,
  InternationalReport,
  HumanRightsCase,

  // Consumer Disputes
  ConsumerDispute,
  ComplianceMonitoring,
  ConsumerProtectionCampaign,

  // Corporate Governance
  CorporateFraud,
  RegulatoryCompliance,
  StakeholderEngagement,

  // Intellectual Property
  IntellectualProperty,
  IPDispute,
  PatentOpposition,
  TradeSecret,

  // Video Conferencing
  VideoSession,
  CourtroomSession,
  Recording,

  // Digital Signatures
  DigitalSignature,
  SignatureCertificate,
  SignatureValidation,

  // Electronic Seals
  ElectronicSeal,
  SealVerification,
  SealTemplate,

  // Blockchain Notarization
  Notarization,
  CrossChainVerification,
  ComplianceReport,

  // Smart Witness Protection
  SmartWitnessProtection,
  BehavioralAnalysis,
  EmergencyProtocol,

  // Analytics & Reporting Models
  AnalyticsDashboard,
  DashboardData,
  CrimePattern,
  CrimeHeatMap,
  PredictiveModel,
  PatrolRecommendation,
  ResourceOptimization,
  PerformanceMetric,
  TeamPerformance,
  Benchmark,
  Budget,
  ExpenseTracking,
  CostAnalysis,
  RevenueTracking,
  ComplianceReport,
  RegulatoryRequirement,
  ComplianceStatus,
  AuditLog,
  SystemAnalytics,
  UserBehavior,
  ComplianceAudit,
  TransparencyDashboard,
  PublicStatistics,
  FreedomOfInformation,
  PublicData
};

module.exports = models;

// Export individual model categories for easier imports
module.exports.cybercrime = {
  DigitalEvidence,
  ForensicAnalysis,
  CybercrimeCase
};

module.exports.financialCrimes = {
  FinancialTransaction,
  AssetFreeze,
  FinancialCrimesCase
};

module.exports.victimSupport = {
  Victim,
  TraumaAssessment,
  WitnessProtection,
  CrisisIntervention
};

module.exports.juvenileJustice = {
  Juvenile,
  JuvenileAssessment,
  DiversionProgram,
  RehabilitationPlan
};

module.exports.environmentalCrimes = {
  EnvironmentalImpact,
  WildlifeCrime,
  EnvironmentalRemediation,
  EnvironmentalCrimeCase
};

module.exports.terrorism = {
  TerroristNetwork,
  SurveillanceOperation,
  ThreatAssessment,
  TerrorismInvestigation
};

module.exports.humanRights = {
  HumanRightsViolation,
  Remedy,
  InternationalReport,
  HumanRightsCase
};

module.exports.consumerDisputes = {
  ConsumerDispute,
  ComplianceMonitoring,
  ConsumerProtectionCampaign
};

module.exports.corporateGovernance = {
  CorporateFraud,
  RegulatoryCompliance,
  StakeholderEngagement
};

module.exports.intellectualProperty = {
  IntellectualProperty,
  IPDispute,
  PatentOpposition,
  TradeSecret
};

module.exports.videoConferencing = {
  VideoSession,
  CourtroomSession,
  Recording
};

module.exports.digitalSignatures = {
  DigitalSignature,
  SignatureCertificate,
  SignatureValidation
};

module.exports.electronicSeals = {
  ElectronicSeal,
  SealVerification,
  SealTemplate
};

module.exports.blockchainNotarization = {
  Notarization,
  CrossChainVerification,
  ComplianceReport
};

module.exports.smartWitnessProtection = {
  SmartWitnessProtection,
  BehavioralAnalysis,
  EmergencyProtocol
};

// Analytics & Reporting Model Categories
module.exports.analytics = {
  AnalyticsDashboard,
  DashboardData,
  CrimePattern,
  CrimeHeatMap,
  PredictiveModel,
  PatrolRecommendation,
  ResourceOptimization,
  PerformanceMetric,
  TeamPerformance,
  Benchmark,
  Budget,
  ExpenseTracking,
  CostAnalysis,
  RevenueTracking,
  ComplianceReport,
  RegulatoryRequirement,
  ComplianceStatus,
  AuditLog,
  SystemAnalytics,
  UserBehavior,
  ComplianceAudit,
  TransparencyDashboard,
  PublicStatistics,
  FreedomOfInformation,
  PublicData
};

module.exports.analyticsDashboard = {
  AnalyticsDashboard,
  DashboardData
};

module.exports.crimeMapping = {
  CrimePattern,
  CrimeHeatMap
};

module.exports.predictivePolicing = {
  PredictiveModel,
  PatrolRecommendation,
  ResourceOptimization
};

module.exports.performanceMetrics = {
  PerformanceMetric,
  TeamPerformance,
  Benchmark
};

module.exports.budgetAnalytics = {
  Budget,
  ExpenseTracking,
  CostAnalysis,
  RevenueTracking
};

module.exports.complianceReporting = {
  ComplianceReport,
  RegulatoryRequirement,
  ComplianceStatus
};

module.exports.auditTrailAnalytics = {
  AuditLog,
  SystemAnalytics,
  UserBehavior,
  ComplianceAudit
};

module.exports.transparencyFOI = {
  TransparencyDashboard,
  PublicStatistics,
  FreedomOfInformation,
  PublicData
};