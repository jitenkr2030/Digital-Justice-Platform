/**
 * Advanced AI & Automation - Process Automation Models
 * Next-Generation AI Features for JusticeLedger OS
 * 
 * Features:
 * - Smart Contract Automation (Auto-execute routine legal processes)
 * - Workflow Automation (Reduce manual paperwork by 80%)
 * - Digital Evidence Chain (Automatic hash generation and verification)
 * - Case Status Notifications (Real-time updates to all stakeholders)
 * - Document Generation and Processing
 * - Template-Based Legal Document Creation
 * - Automated Filing and Service of Process
 * 
 * Compliance:
 * - Electronic signature standards (eIDAS, ESIGN Act)
 * - Blockchain immutability requirements
 * - Audit trail requirements
 * - Data integrity standards
 * - Real-time notification compliance
 */

const mongoose = require('mongoose');

const ProcessAutomationSchema = new mongoose.Schema({
  // Process Automation Core Data
  automationId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  caseId: {
    type: String,
    required: true,
    index: true
  },
  processType: {
    type: String,
    enum: [
      'document_generation', 'filing_automation', 'service_of_process', 
      'evidence_chain', 'status_notification', 'payment_processing', 
      'compliance_checking', 'contract_execution', 'workflow_routing',
      'deadline_tracking', 'evidence_verification', 'smart_contract'
    ],
    required: true
  },
  
  // Smart Contract Information
  smartContract: {
    contractId: String,
    blockchainNetwork: {
      type: String,
      enum: ['ethereum', 'polygon', 'hyperledger', 'private_chain', 'testnet'],
      default: 'private_chain'
    },
    contractAddress: String,
    contractABI: mongoose.Schema.Types.Mixed,
    gasUsed: Number,
    transactionHash: String,
    blockNumber: Number,
    deploymentDate: Date,
    executionStatus: {
      type: String,
      enum: ['deployed', 'executed', 'failed', 'pending', 'cancelled'],
      default: 'deployed'
    },
    autoExecution: { type: Boolean, default: true },
    executionConditions: [String],
    timeLock: {
      enabled: { type: Boolean, default: false },
      unlockDate: Date,
      minimumDelay: Number // seconds
    }
  },
  
  // Workflow Automation
  workflow: {
    workflowId: String,
    workflowName: String,
    workflowVersion: String,
    steps: [{
      stepId: String,
      stepName: String,
      stepType: {
        type: String,
        enum: ['manual', 'automated', 'conditional', 'parallel', 'sequential']
      },
      description: String,
      assignedTo: String,
      automationRules: [String],
      conditions: mongoose.Schema.Types.Mixed,
      estimatedDuration: Number, // hours
      dependencies: [String],
      outputFormats: [String]
    }],
    workflowStatus: {
      type: String,
      enum: ['draft', 'active', 'paused', 'completed', 'cancelled', 'error'],
      default: 'draft'
    },
    progress: {
      currentStep: String,
      completedSteps: [String],
      percentageComplete: { type: Number, min: 0, max: 100, default: 0 },
      estimatedCompletion: Date,
      actualCompletion: Date
    },
    automationLevel: { type: Number, min: 0, max: 100, default: 0 } // 0-100% automation
  },
  
  // Document Generation and Processing
  documentAutomation: {
    documentId: String,
    documentType: {
      type: String,
      enum: [
        'complaint', 'motion', 'brief', 'contract', 'agreement', 'notice',
        'subpoena', 'warrant', 'order', 'judgment', 'settlement', 'pleading'
      ]
    },
    templateId: String,
    generatedContent: String,
    dataFields: mongoose.Schema.Types.Mixed,
    digitalSignature: {
      signed: { type: Boolean, default: false },
      signerId: String,
      signatureHash: String,
      timestamp: Date,
      signatureMethod: { type: String, enum: ['digital', 'biometric', 'voice', 'multi_factor'] },
      certificateInfo: String
    },
    generationStatus: {
      type: String,
      enum: ['generating', 'generated', 'reviewed', 'signed', 'filed', 'served'],
      default: 'generating'
    },
    automationRules: {
      autoGenerate: { type: Boolean, default: true },
      autoReview: { type: Boolean, default: false },
      autoFile: { type: Boolean, default: false },
      requireApproval: { type: Boolean, default: true }
    }
  },
  
  // Digital Evidence Chain Management
  evidenceChain: {
    chainId: String,
    hashAlgorithm: {
      type: String,
      enum: ['SHA-256', 'SHA-512', 'SHA-3'],
      default: 'SHA-256'
    },
    originalHash: String,
    chainIntegrity: {
      verified: { type: Boolean, default: false },
      verificationDate: Date,
      verificationHash: String,
      tamperingDetected: { type: Boolean, default: false }
    },
    blockchainRecord: {
      blockHash: String,
      transactionId: String,
      timestamp: Date,
      merkleRoot: String
    },
    evidenceLinks: [{
      evidenceId: String,
      hashValue: String,
      relationType: { type: String, enum: ['related', 'derived', 'corroborates', 'contradicts'] },
      linkTimestamp: Date
    }],
    auditTrail: [{
      action: String,
      performedBy: String,
      timestamp: Date,
      details: String,
      hashValue: String
    }]
  },
  
  // Status Notification System
  notificationSystem: {
    notificationId: String,
    notificationType: {
      type: String,
      enum: ['status_change', 'deadline_approach', 'document_ready', 'hearing_scheduled', 'order_issued']
    },
    recipients: [{
      recipientId: String,
      recipientType: { type: String, enum: ['party', 'attorney', 'judge', 'clerk', 'expert_witness'] },
      contactMethod: { type: String, enum: ['email', 'sms', 'push_notification', 'portal', 'mail'] },
      notificationSent: { type: Boolean, default: false },
      deliveryStatus: { type: String, enum: ['pending', 'sent', 'delivered', 'failed', 'read'], default: 'pending' }
    }],
    notificationContent: {
      subject: String,
      body: String,
      priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
      attachmentIds: [String],
      actionRequired: Boolean,
      deadline: Date
    },
    automationRules: {
      autoTrigger: { type: Boolean, default: true },
      triggerConditions: [String],
      delayBeforeNotification: Number, // minutes
      reminderSchedule: [String]
    }
  },
  
  // Payment and Financial Automation
  paymentAutomation: {
    paymentId: String,
    paymentType: { type: String, enum: ['filing_fee', 'service_fee', 'fine', 'restitution', 'bond', 'deposit'] },
    amount: Number,
    currency: { type: String, default: 'USD' },
    paymentMethod: { type: String, enum: ['credit_card', 'bank_transfer', 'check', 'cash', 'crypto'] },
    paymentStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    paymentSchedule: {
      type: String,
      enum: ['immediate', 'installment', 'deferred', 'conditional'],
      default: 'immediate'
    },
    installmentPlan: {
      totalInstallments: Number,
      installmentAmount: Number,
      frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'quarterly'] },
      nextPaymentDate: Date
    },
    autoProcessing: {
      enabled: { type: Boolean, default: false },
      triggerConditions: [String],
      maxAttempts: { type: Number, default: 3 },
      retryDelay: Number // minutes
    }
  },
  
  // Filing and Service Automation
  filingAutomation: {
    filingId: String,
    courtId: String,
    filingType: String,
    filingStatus: {
      type: String,
      enum: ['draft', 'submitted', 'accepted', 'rejected', 'served', 'returned'],
      default: 'draft'
    },
    eFilingSystem: String,
    filingDeadline: Date,
    feesPaid: { type: Boolean, default: false },
    serviceMethod: { type: String, enum: ['electronic', 'mail', 'personal', 'publication'] },
    serviceStatus: {
      type: String,
      enum: ['not_required', 'pending', 'attempted', 'completed', 'failed'],
      default: 'not_required'
    },
    automationRules: {
      autoSubmit: { type: Boolean, default: false },
      deadlineMonitoring: { type: Boolean, default: true },
      confirmationRequired: { type: Boolean, default: true }
    }
  },
  
  // Deadline and Calendar Management
  deadlineManagement: {
    deadlineId: String,
    eventType: {
      type: String,
      enum: [
        'hearing_date', 'filing_deadline', 'response_deadline', 
        'discovery_cutoff', 'motion_deadline', 'trial_date', 'appeal_deadline'
      ]
    },
    originalDate: Date,
    currentDate: Date,
    status: {
      type: String,
      enum: ['active', 'completed', 'extended', 'missed', 'cancelled'],
      default: 'active'
    },
    extensions: [{
      extensionDate: Date,
      reason: String,
      grantedBy: String,
      newDeadline: Date
    }],
    automation: {
      autoRemind: { type: Boolean, default: true },
      reminderSchedule: [String], // e.g., ['7d', '3d', '1d', '2h']
      escalationRules: [String],
      conflictChecking: { type: Boolean, default: true }
    }
  },
  
  // AI-Powered Process Optimization
  processOptimization: {
    optimizationId: String,
    currentEfficiency: { type: Number, min: 0, max: 100 },
    targetEfficiency: { type: Number, min: 0, max: 100 },
    bottlenecks: [String],
    recommendations: [{
      recommendation: String,
      impactScore: { type: Number, min: 0, max: 100 },
      implementationDifficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
      estimatedImprovement: { type: Number, min: 0, max: 100 }
    }],
    aiInsights: [{
      insight: String,
      confidence: { type: Number, min: 0, max: 100 },
      category: String,
      actionable: Boolean
    }],
    performanceMetrics: {
      processingTime: Number, // seconds
      errorRate: { type: Number, min: 0, max: 100 },
      automationSuccessRate: { type: Number, min: 0, max: 100 },
      userSatisfaction: { type: Number, min: 0, max: 100 }
    }
  },
  
  // Compliance and Security
  complianceSecurity: {
    securityLevel: { type: String, enum: ['basic', 'standard', 'high', 'maximum'], default: 'standard' },
    encryptionUsed: {
      type: String,
      enum: ['AES-128', 'AES-256', 'RSA-2048', 'RSA-4096', 'none'],
      default: 'AES-256'
    },
    accessControl: {
      roleBasedAccess: { type: Boolean, default: true },
      multiFactorAuth: { type: Boolean, default: false },
      auditLogging: { type: Boolean, default: true }
    },
    complianceStandards: {
      gdprCompliant: { type: Boolean, default: true },
      hipaaCompliant: { type: Boolean, default: false },
      soxCompliant: { type: Boolean, default: false },
      iso27001Compliant: { type: Boolean, default: true }
    },
    dataRetention: {
      retentionPeriod: Number, // years
      autoDeletion: { type: Boolean, default: false },
      archivalRequired: { type: Boolean, default: false }
    }
  },
  
  // Integration and API Management
  integrationManagement: {
    integratedSystems: [String],
    apiEndpoints: [{
      endpoint: String,
      method: String,
      status: { type: String, enum: ['active', 'inactive', 'error'], default: 'active' },
      lastCall: Date,
      responseTime: Number // milliseconds
    }],
    webhooks: [{
      webhookId: String,
      url: String,
      events: [String],
      status: { type: String, enum: ['active', 'inactive'], default: 'active' }
    }],
    dataExchange: {
      format: { type: String, enum: ['json', 'xml', 'pdf', 'csv'], default: 'json' },
      frequency: String,
      compressionEnabled: { type: Boolean, default: false }
    }
  },
  
  // Performance and Analytics
  performanceAnalytics: {
    usageMetrics: {
      totalExecutions: { type: Number, default: 0 },
      successfulExecutions: { type: Number, default: 0 },
      failedExecutions: { type: Number, default: 0 },
      averageExecutionTime: { type: Number, default: 0 },
      peakExecutionTime: { type: Number, default: 0 }
    },
    costAnalysis: {
      totalCost: Number,
      costPerExecution: Number,
      infrastructureCost: Number,
      licensingCost: Number
    },
    timeSavings: {
      manualTimeRequired: Number, // minutes
      automatedTimeRequired: Number, // minutes
      timeSaved: Number, // minutes
      efficiencyGain: { type: Number, min: 0, max: 100 }
    }
  },
  
  // Metadata
  metadata: {
    createdBy: String,
    assignedTo: String,
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    tags: [String],
    notes: String,
    department: String,
    jurisdiction: String,
    version: String,
    environment: { type: String, enum: ['development', 'staging', 'production'], default: 'production' }
  }
}, {
  timestamps: true,
  collection: 'process_automation'
});

// Indexes for performance optimization
ProcessAutomationSchema.index({ automationId: 1 });
ProcessAutomationSchema.index({ caseId: 1 });
ProcessAutomationSchema.index({ processType: 1 });
ProcessAutomationSchema.index({ 'workflow.workflowStatus': 1 });
ProcessAutomationSchema.index({ 'smartContract.executionStatus': 1 });
ProcessAutomationSchema.index({ createdAt: -1 });
ProcessAutomationSchema.index({ 'performanceAnalytics.usageMetrics.totalExecutions': -1 });

// Virtual for automation summary
ProcessAutomationSchema.virtual('automationSummary').get(function() {
  const workflow = this.workflow;
  const performance = this.performanceAnalytics;
  
  if (!workflow || !performance) return 'processing';
  
  const efficiency = performance.timeSavings?.efficiencyGain || 0;
  const automation = workflow.automationLevel || 0;
  
  if (efficiency >= 80 && automation >= 80) return 'highly_automated';
  if (efficiency >= 60 && automation >= 60) return 'moderately_automated';
  if (efficiency >= 40 && automation >= 40) return 'partially_automated';
  return 'minimally_automated';
});

// Method to calculate overall efficiency
ProcessAutomationSchema.methods.calculateEfficiencyGain = function() {
  const timeSavings = this.performanceAnalytics?.timeSavings;
  if (!timeSavings || timeSavings.manualTimeRequired === 0) return 0;
  
  const gain = (timeSavings.timeSaved / timeSavings.manualTimeRequired) * 100;
  return Math.min(100, Math.max(0, gain));
};

// Method to check compliance status
ProcessAutomationSchema.methods.checkComplianceStatus = function() {
  const compliance = this.complianceSecurity;
  if (!compliance) return 'unknown';
  
  const standards = compliance.complianceStandards;
  const checks = [];
  
  if (standards.gdprCompliant) checks.push('gdpr');
  if (standards.hipaaCompliant) checks.push('hipaa');
  if (standards.soxCompliant) checks.push('sox');
  if (standards.iso27001Compliant) checks.push('iso27001');
  
  return {
    compliant: checks.length > 0,
    standards: checks,
    securityLevel: compliance.securityLevel,
    encryption: compliance.encryptionUsed
  };
};

// Method to get execution statistics
ProcessAutomationSchema.methods.getExecutionStats = function() {
  const metrics = this.performanceAnalytics?.usageMetrics;
  if (!metrics) return {};
  
  const successRate = metrics.totalExecutions > 0 ? 
    (metrics.successfulExecutions / metrics.totalExecutions) * 100 : 0;
  
  return {
    totalExecutions: metrics.totalExecutions,
    successRate: Math.round(successRate * 100) / 100,
    averageExecutionTime: metrics.averageExecutionTime,
    timeSaved: this.performanceAnalytics?.timeSavings?.timeSaved || 0,
    efficiencyGain: this.performanceAnalytics?.timeSavings?.efficiencyGain || 0
  };
};

// Static method for batch automation setup
ProcessAutomationSchema.statics.setupBatchAutomation = async function(automations) {
  const results = [];
  
  for (const automation of automations) {
    try {
      const newAutomation = new this(automation);
      
      // Calculate efficiency gain
      if (newAutomation.performanceAnalytics?.timeSavings) {
        newAutomation.performanceAnalytics.timeSavings.efficiencyGain = 
          newAutomation.calculateEfficiencyGain();
      }
      
      await newAutomation.save();
      results.push({ success: true, data: newAutomation });
    } catch (error) {
      results.push({ success: false, error: error.message });
    }
  }
  
  return results;
};

// Pre-save middleware for calculations
ProcessAutomationSchema.pre('save', function(next) {
  // Calculate efficiency gain
  if (this.performanceAnalytics?.timeSavings && 
      this.performanceAnalytics.timeSavings.efficiencyGain === undefined) {
    this.performanceAnalytics.timeSavings.efficiencyGain = this.calculateEfficiencyGain();
  }
  
  // Update workflow progress
  const workflow = this.workflow;
  if (workflow?.steps && workflow.steps.length > 0) {
    const completedCount = workflow.completedSteps?.length || 0;
    workflow.progress.percentageComplete = (completedCount / workflow.steps.length) * 100;
    workflow.automationLevel = Math.min(100, (completedCount / workflow.steps.length) * 100);
  }
  
  // Update execution metrics
  const metrics = this.performanceAnalytics?.usageMetrics;
  if (metrics && metrics.totalExecutions > 0) {
    metrics.averageExecutionTime = metrics.averageExecutionTime || 0;
    // Would need more sophisticated calculation in real implementation
  }
  
  next();
});

module.exports = mongoose.model('ProcessAutomation', ProcessAutomationSchema);