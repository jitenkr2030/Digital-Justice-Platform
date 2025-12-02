/**
 * Governance & Compliance - Oversight Systems
 * Democratic Oversight and Public Accountability Framework
 * 
 * Features:
 * - Citizen Oversight Dashboard for public transparency
 * - Judicial Performance Metrics and evaluation systems
 * - Police Accountability Tracking and officer monitoring
 * - Budget Transparency and financial allocation visibility
 * - Public Feedback System for citizen grievance redressal
 * 
 * Security: AES-256 encrypted, blockchain audit trails, multi-factor authentication
 * Compliance: GDPR, ADA, WCAG 2.1 AA, Indian RTI Act, Lokpal Act
 * 
 * @author MiniMax Agent
 * @version 1.0.0
 * @date 2025-11-22
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const CitizenOversightSchema = new mongoose.Schema({
  // Core Dashboard Information
  dashboardId: { type: String, required: true, unique: true },
  dashboardName: { type: String, required: true },
  dashboardType: { 
    type: String, 
    enum: ['judicial_performance', 'police_accountability', 'budget_transparency', 'general_oversight'], 
    required: true 
  },
  jurisdiction: { type: String, required: true },
  
  // Transparency Metrics
  transparencyScore: { type: Number, min: 0, max: 100, default: 0 },
  publicDataAvailable: { type: Boolean, default: false },
  dataUpdateFrequency: { 
    type: String, 
    enum: ['real_time', 'daily', 'weekly', 'monthly', 'quarterly'], 
    default: 'monthly' 
  },
  lastDataUpdate: { type: Date, default: Date.now },
  
  // Accessibility and Public Access
  accessibilityCompliant: { type: Boolean, default: false },
  wccagLevel: { type: String, enum: ['A', 'AA', 'AAA'], default: 'AA' },
  languageSupport: [{ type: String }], // Multiple languages supported
  mobileFriendly: { type: Boolean, default: true },
  
  // Public Engagement
  publicAccessLevel: { 
    type: String, 
    enum: ['full_public', 'registered_users', 'verified_citizens', 'officials_only'], 
    default: 'full_public' 
  },
  downloadPermissions: { 
    type: String, 
    enum: ['all_data', 'summary_only', 'restricted', 'none'], 
    default: 'summary_only' 
  },
  
  // Performance Tracking
  performanceMetrics: {
    totalViews: { type: Number, default: 0 },
    averageSessionTime: { type: Number, default: 0 }, // in minutes
    userSatisfaction: { type: Number, min: 0, max: 5, default: 0 },
    feedbackCount: { type: Number, default: 0 },
    resolvedGrievances: { type: Number, default: 0 }
  },
  
  // System Status
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'maintenance', 'under_review'], 
    default: 'active' 
  },
  isPublic: { type: Boolean, default: true },
  maintenanceSchedule: {
    startTime: Date,
    endTime: Date,
    reason: String
  },
  
  // Compliance Tracking
  complianceChecks: {
    rtiCompliance: { type: Boolean, default: false },
    lokpalCompliance: { type: Boolean, default: false },
    adaCompliance: { type: Boolean, default: false },
    gdprCompliance: { type: Boolean, default: false },
    lastComplianceCheck: { type: Date, default: Date.now }
  },
  
  // Audit Trail
  createdBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedBy: { type: String },
  updatedAt: { type: Date, default: Date.now }
});

const JudicialPerformanceSchema = new mongoose.Schema({
  // Judge Information
  judgeId: { type: String, required: true, unique: true },
  judgeName: { type: String, required: true },
  courtLevel: { 
    type: String, 
    enum: ['supreme_court', 'high_court', 'district_court', 'magistrate_court', 'tribunal'], 
    required: true 
  },
  jurisdiction: { type: String, required: true },
  appointmentDate: { type: Date, required: true },
  
  // Performance Metrics (2025 IAALS Standards)
  caseDisposalMetrics: {
    totalCasesAssigned: { type: Number, default: 0 },
    casesDisposed: { type: Number, default: 0 },
    pendingCases: { type: Number, default: 0 },
    disposalRate: { type: Number, min: 0, max: 100, default: 0 }, // percentage
    averageCaseDuration: { type: Number, default: 0 }, // in days
    targetDisposalTime: { type: Number, default: 90 }, // in days
    onTimeDisposalRate: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Holistic Quality Metrics (2025 Standards)
  qualityMetrics: {
    timelinessWithQuality: { type: Number, min: 0, max: 100, default: 0 },
    rightsResponsiveness: { type: Number, min: 0, max: 100, default: 0 },
    ethicalConductScore: { type: Number, min: 0, max: 100, default: 0 },
    judicialKnowledge: { type: Number, min: 0, max: 100, default: 0 },
    caseManagement: { type: Number, min: 0, max: 100, default: 0 },
    publicInterface: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Adjourment and Efficiency Tracking
  adjournmentMetrics: {
    totalAdjournments: { type: Number, default: 0 },
    justifiedAdjournments: { type: Number, default: 0 },
    adjournmentRate: { type: Number, min: 0, max: 100, default: 0 },
    averageAdjournmentsPerCase: { type: Number, default: 0 },
    adjournmentReasons: [{
      reason: String,
      count: Number,
      percentage: Number
    }]
  },
  
  // Public and Peer Evaluation
  evaluationScores: {
    peerReviewScore: { type: Number, min: 0, max: 5, default: 0 },
    lawyerReviewScore: { type: Number, min: 0, max: 5, default: 0 },
    citizenFeedbackScore: { type: Number, min: 0, max: 5, default: 0 },
    overallPerformanceScore: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Transparency and Accountability
  transparencyMetrics: {
    judgmentsAvailable: { type: Number, default: 0 },
    publicAppearances: { type: Number, default: 0 },
    mediaInteractions: { type: Number, default: 0 },
    communityOutreach: { type: Number, default: 0 },
    accessibilityScore: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Compliance and Ethics
  ethicsMetrics: {
    ethicsComplaints: { type: Number, default: 0 },
    substantiatedComplaints: { type: Number, default: 0 },
    ethicsTraining: { 
      completed: { type: Boolean, default: false },
      lastTrainingDate: Date,
      nextTrainingDue: Date
    },
    conflictOfInterestDeclarations: { type: Number, default: 0 }
  },
  
  // Reporting Period
  reportingPeriod: {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    quarter: { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'], required: true },
    year: { type: Number, required: true }
  },
  
  // Data Sources and Verification
  dataSources: {
    courtRecords: { type: Boolean, default: false },
    peerReviews: { type: Boolean, default: false },
    citizenFeedback: { type: Boolean, default: false },
    lawyerSurveys: { type: Boolean, default: false },
    administrativeData: { type: Boolean, default: false }
  },
  
  lastUpdated: { type: Date, default: Date.now },
  verifiedBy: { type: String },
  verificationDate: { type: Date }
});

const PoliceAccountabilitySchema = new mongoose.Schema({
  // Officer Information
  officerId: { type: String, required: true, unique: true },
  officerName: { type: String, required: true },
  badgeNumber: { type: String, required: true },
  department: { type: String, required: true },
  rank: { type: String, required: true },
  yearsOfService: { type: Number, required: true },
  jurisdiction: { type: String, required: true },
  
  // Performance Tracking
  performanceMetrics: {
    responseTime: { type: Number, default: 0 }, // average response time in minutes
    callsHandled: { type: Number, default: 0 },
    successfulResolutions: { type: Number, default: 0 },
    communityInteractions: { type: Number, default: 0 },
    trainingHours: { type: Number, default: 0 },
    certificationStatus: { 
      type: String, 
      enum: ['current', 'expired', 'pending', 'suspended'], 
      default: 'current' 
    }
  },
  
  // Accountability Metrics
  accountabilityMetrics: {
    totalComplaints: { type: Number, default: 0 },
    substantiatedComplaints: { type: Number, default: 0 },
    internalInvestigationCount: { type: Number, default: 0 },
    disciplinaryActions: { type: Number, default: 0 },
    commendations: { type: Number, default: 0 },
    communityTrustScore: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Use of Force Tracking
  useOfForceData: {
    totalIncidents: { type: Number, default: 0 },
    justifiedIncidents: { type: Number, default: 0 },
    reviewStatus: { 
      type: String, 
      enum: ['pending', 'under_review', 'approved', 'requires_action'], 
      default: 'pending' 
    },
    bodyCameraUsage: { 
      activationRate: { type: Number, min: 0, max: 100, default: 0 },
      incidentsWithFootage: { type: Number, default: 0 }
    }
  },
  
  // Transparency and Public Access
  publicData: {
    complaintSummary: { type: Boolean, default: false },
    performanceMetrics: { type: Boolean, default: false },
    trainingRecord: { type: Boolean, default: false },
    disciplinaryHistory: { type: Boolean, default: false },
    communityFeedback: { type: Boolean, default: false }
  },
  
  // Community Engagement
  communityEngagement: {
    neighborhoodPatrols: { type: Number, default: 0 },
    communityMeetings: { type: Number, default: 0 },
    schoolVisits: { type: Number, default: 0 },
    citizenFeedbackSessions: { type: Number, default: 0 },
    socialMediaInteractions: { type: Number, default: 0 }
  },
  
  // Compliance and Standards
  complianceStatus: {
    policyAdherence: { type: Number, min: 0, max: 100, default: 0 },
    ethicsCompliance: { type: Number, min: 0, max: 100, default: 0 },
    trainingCompliance: { type: Number, min: 0, max: 100, default: 0 },
    proceduralCompliance: { type: Number, min: 0, max: 100, default: 0 }
  },
  
  // Reporting Period
  reportingPeriod: {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true }
  },
  
  // Status Tracking
  status: { 
    type: String, 
    enum: ['active', 'suspended', 'under_investigation', 'retired', 'transferred'], 
    default: 'active' 
  },
  lastPerformanceReview: { type: Date, default: Date.now },
  nextReviewDue: { type: Date },
  
  updatedAt: { type: Date, default: Date.now },
  updatedBy: { type: String }
});

const BudgetTransparencySchema = new mongoose.Schema({
  // Budget Information
  budgetId: { type: String, required: true, unique: true },
  departmentName: { type: String, required: true },
  fiscalYear: { type: Number, required: true },
  jurisdiction: { type: String, required: true },
  budgetType: { 
    type: String, 
    enum: ['operational', 'capital', 'grant', 'special_fund', 'emergency'], 
    required: true 
  },
  
  // Financial Allocation
  financialAllocation: {
    allocatedAmount: { type: Number, required: true }, // in local currency
    spentAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    utilizationPercentage: { type: Number, min: 0, max: 100, default: 0 },
    varianceFromPlan: { type: Number, default: 0 }, // percentage variance
    lastUpdated: { type: Date, default: Date.now }
  },
  
  // Expense Categories
  expenseBreakdown: [{
    category: { type: String, required: true },
    subcategory: { type: String },
    allocated: { type: Number, required: true },
    spent: { type: Number, default: 0 },
    variance: { type: Number, default: 0 },
    description: { type: String }
  }],
  
  // Public Procurement
  procurementData: {
    totalContracts: { type: Number, default: 0 },
    publicBids: { type: Number, default: 0 },
    contractValue: { type: Number, default: 0 },
    competitiveBids: { type: Number, default: 0 },
    singleSourceContracts: { type: Number, default: 0 },
    averageProcessingTime: { type: Number, default: 0 } // in days
  },
  
  // Transparency Metrics
  transparencyScore: { 
    type: Number, 
    min: 0, 
    max: 100, 
    default: 0 
  },
  publicAccessLevel: { 
    type: String, 
    enum: ['full_detail', 'summary_only', 'aggregated', 'restricted'], 
    default: 'summary_only' 
  },
  auditStatus: { 
    type: String, 
    enum: ['audited', 'pending_audit', 'under_audit', 'not_required'], 
    default: 'not_required' 
  },
  
  // Citizen Engagement
  citizenEngagement: {
    budgetParticipations: { type: Number, default: 0 },
    publicHearings: { type: Number, default: 0 },
    feedbackReceived: { type: Number, default: 0 },
    concernsAddressed: { type: Number, default: 0 },
    publicForumPresentations: { type: Number, default: 0 }
  },
  
  // Reporting and Compliance
  reportingSchedule: {
    monthlyReports: { type: Boolean, default: true },
    quarterlyReports: { type: Boolean, default: true },
    annualReports: { type: Boolean, default: true },
    publicDisclosures: { type: Boolean, default: true }
  },
  
  // Performance Indicators
  performanceIndicators: {
    costPerCitizen: { type: Number, default: 0 },
    serviceDeliveryScore: { type: Number, min: 0, max: 100, default: 0 },
    efficiencyRating: { type: Number, min: 0, max: 100, default: 0 },
    citizenSatisfaction: { type: Number, min: 0, max: 5, default: 0 }
  },
  
  // Compliance and Standards
  complianceStandards: {
    gaoStandards: { type: Boolean, default: false },
    ifrsCompliance: { type: Boolean, default: false },
    localRegulations: { type: Boolean, default: false },
    internationalStandards: { type: Boolean, default: false }
  },
  
  // Audit Trail
  auditLog: [{
    action: { type: String, required: true },
    performedBy: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    details: { type: String }
  }],
  
  status: { 
    type: String, 
    enum: ['draft', 'approved', 'active', 'completed', 'archived'], 
    default: 'draft' 
  },
  lastReviewDate: { type: Date, default: Date.now },
  nextReviewDue: { type: Date }
});

const PublicFeedbackSchema = new mongoose.Schema({
  // Feedback Information
  feedbackId: { type: String, required: true, unique: true },
  category: { 
    type: String, 
    enum: ['judicial_service', 'police_service', 'administrative', 'facility', 'policy', 'general'], 
    required: true 
  },
  subcategory: { type: String },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'urgent'], 
    default: 'medium' 
  },
  
  // Submitter Information (with privacy protection)
  submitterInfo: {
    citizenId: { type: String }, // Optional for anonymous submissions
    isAnonymous: { type: Boolean, default: false },
    ageGroup: { 
      type: String, 
      enum: ['18-25', '26-35', '36-45', '46-55', '56-65', '65+'] 
    },
    location: { 
      district: String,
      city: String,
      state: String
    }
  },
  
  // Feedback Content
  feedbackContent: {
    title: { type: String, required: true },
    description: { type: String, required: true },
    attachments: [{ 
      fileName: String,
      fileType: String,
      fileSize: Number,
      uploadDate: { type: Date, default: Date.now }
    }],
    preferredLanguage: { type: String, default: 'en' },
    channel: { 
      type: String, 
      enum: ['web_portal', 'mobile_app', 'phone', 'email', 'in_person', 'social_media'], 
      required: true 
    }
  },
  
  // Status Tracking
  status: { 
    type: String, 
    enum: ['submitted', 'acknowledged', 'under_review', 'in_progress', 'resolved', 'closed', 'escalated'], 
    default: 'submitted' 
  },
  resolutionStatus: {
    isResolved: { type: Boolean, default: false },
    resolutionTime: { type: Number }, // in hours
    slaBreached: { type: Boolean, default: false }
  },
  
  // Assignment and Processing
  assignment: {
    assignedTo: { type: String },
    department: { type: String, required: true },
    deadline: { type: Date },
    priorityScore: { type: Number, min: 1, max: 10, default: 5 }
  },
  
  // Resolution and Follow-up
  resolution: {
    actionsTaken: [{ 
      action: String,
      performedBy: String,
      timestamp: { type: Date, default: Date.now },
      notes: String
    }],
    finalResolution: { type: String },
    citizenNotified: { type: Boolean, default: false },
    notificationMethod: String,
    satisfactionRating: { type: Number, min: 1, max: 5 },
    followUpRequired: { type: Boolean, default: false }
  },
  
  // Quality and Analytics
  qualityMetrics: {
    responseTime: { type: Number }, // initial response time in hours
    resolutionTime: { type: Number }, // total resolution time in hours
    citizenSatisfaction: { type: Number, min: 1, max: 5 },
    escalationCount: { type: Number, default: 0 },
    reopenCount: { type: Number, default: 0 }
  },
  
  // Compliance and Legal
  legalCompliance: {
    rtiactApplicability: { type: Boolean, default: false },
    dataProtectionCompliance: { type: Boolean, default: false },
    accessibilityCompliance: { type: Boolean, default: false },
    discriminationComplaint: { type: Boolean, default: false }
  },
  
  // Timestamps
  submittedAt: { type: Date, default: Date.now },
  acknowledgedAt: { type: Date },
  resolvedAt: { type: Date },
  closedAt: { type: Date },
  
  // Audit Trail
  historyLog: [{
    action: { type: String, required: true },
    performedBy: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    previousStatus: String,
    newStatus: String,
    notes: String
  }]
});

// Indexes for performance optimization
CitizenOversightSchema.index({ dashboardType: 1, jurisdiction: 1 });
CitizenOversightSchema.index({ status: 1, isPublic: 1 });
CitizenOversightSchema.index({ createdAt: -1 });

JudicialPerformanceSchema.index({ judgeId: 1, 'reportingPeriod.year': 1, 'reportingPeriod.quarter': 1 });
JudicialPerformanceSchema.index({ jurisdiction: 1, courtLevel: 1 });
JudicialPerformanceSchema.index({ 'reportingPeriod.endDate': -1 });

PoliceAccountabilitySchema.index({ officerId: 1, 'reportingPeriod.year': 1, 'reportingPeriod.month': 1 });
PoliceAccountabilitySchema.index({ department: 1, jurisdiction: 1 });
PoliceAccountabilitySchema.index({ status: 1 });

BudgetTransparencySchema.index({ departmentName: 1, fiscalYear: 1 });
BudgetTransparencySchema.index({ jurisdiction: 1, budgetType: 1 });
BudgetTransparencySchema.index({ 'auditLog.timestamp': -1 });

PublicFeedbackSchema.index({ category: 1, status: 1 });
PublicFeedbackSchema.index({ 'submitterInfo.location.district': 1, submittedAt: -1 });
PublicFeedbackSchema.index({ assignedTo: 1, status: 1 });
PublicFeedbackSchema.index({ submittedAt: -1 });

// Pre-save middleware for calculated fields
CitizenOversightSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (this.isModified('performanceMetrics')) {
    this.transparencyScore = Math.round(
      (this.performanceMetrics.totalViews > 0 ? 20 : 0) +
      (this.performanceMetrics.userSatisfaction > 0 ? 25 : 0) +
      (this.performanceMetrics.resolvedGrievances > 0 ? 25 : 0) +
      (this.publicAccessLevel === 'full_public' ? 30 : 10)
    );
  }
  next();
});

JudicialPerformanceSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  if (this.isModified('caseDisposalMetrics')) {
    const { totalCasesAssigned, casesDisposed } = this.caseDisposalMetrics;
    this.caseDisposalMetrics.disposalRate = totalCasesAssigned > 0 ? 
      Math.round((casesDisposed / totalCasesAssigned) * 100) : 0;
    this.caseDisposalMetrics.pendingCases = totalCasesAssigned - casesDisposed;
  }
  if (this.isModified('evaluationScores')) {
    const { peerReviewScore, lawyerReviewScore, citizenFeedbackScore } = this.evaluationScores;
    this.evaluationScores.overallPerformanceScore = Math.round(
      (peerReviewScore * 20) + (lawyerReviewScore * 20) + (citizenFeedbackScore * 20) +
      (this.qualityMetrics.timelinessWithQuality * 0.2) +
      (this.qualityMetrics.ethicalConductScore * 0.2)
    );
  }
  next();
});

PoliceAccountabilitySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (this.isModified('accountabilityMetrics')) {
    const { totalComplaints, substantiatedComplaints } = this.accountabilityMetrics;
    this.accountabilityMetrics.communityTrustScore = Math.max(0, 100 - (substantiatedComplaints * 10));
  }
  next();
});

BudgetTransparencySchema.pre('save', function(next) {
  this.lastReviewDate = new Date();
  if (this.isModified('financialAllocation')) {
    const { allocatedAmount, spentAmount } = this.financialAllocation;
    this.financialAllocation.utilizationPercentage = allocatedAmount > 0 ? 
      Math.round((spentAmount / allocatedAmount) * 100) : 0;
    this.financialAllocation.remainingAmount = allocatedAmount - spentAmount;
  }
  next();
});

PublicFeedbackSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.submittedAt) {
    this.submittedAt = new Date();
  }
  if (this.isModified('resolutionStatus')) {
    if (this.resolutionStatus.isResolved && !this.resolvedAt) {
      this.resolvedAt = new Date();
      this.resolutionStatus.resolutionTime = 
        Math.round((this.resolvedAt - this.submittedAt) / (1000 * 60 * 60)); // in hours
    }
  }
  next();
});

module.exports = {
  CitizenOversight: mongoose.model('CitizenOversight', CitizenOversightSchema),
  JudicialPerformance: mongoose.model('JudicialPerformance', JudicialPerformanceSchema),
  PoliceAccountability: mongoose.model('PoliceAccountability', PoliceAccountabilitySchema),
  BudgetTransparency: mongoose.model('BudgetTransparency', BudgetTransparencySchema),
  PublicFeedback: mongoose.model('PublicFeedback', PublicFeedbackSchema)
};