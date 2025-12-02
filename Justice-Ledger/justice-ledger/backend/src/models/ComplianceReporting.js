const mongoose = require('mongoose');

const ComplianceReportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  reportName: {
    type: String,
    required: true
  },
  complianceType: {
    type: String,
    enum: ['judicial', 'police', 'regulatory', 'financial', 'human_rights', 
           'environmental', 'data_protection', 'audit', 'court_performance'],
    required: true
  },
  jurisdiction: {
    type: String,
    enum: ['supreme_court', 'high_court', 'district_court', 'state_police', 
           'central_agencies', 'regulatory_bodies', 'international'],
    required: true
  },
  reportingAuthority: {
    name: String,
    acronym: String,
    requirements: [String],
    contact: String
  },
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'semi_annual', 'annual'],
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'generating', 'review', 'approved', 'submitted', 
           'accepted', 'rejected', 'overdue', 'cancelled'],
    default: 'scheduled'
  },
  schedule: {
    dueDate: {
      type: Date,
      required: true
    },
    submissionDate: Date,
    acknowledgment: {
      received: Boolean,
      date: Date,
      reference: String
    },
    nextDueDate: Date
  },
  dataRequirements: {
    mandatoryFields: [String],
    optionalFields: [String],
    attachments: [String],
    dataSources: [String],
    validationRules: [String]
  },
  content: {
    executiveSummary: String,
    keyFindings: [String],
    recommendations: [String],
    statistics: mongoose.Schema.Types.Mixed,
    trends: mongoose.Schema.Types.Mixed,
    concerns: [String]
  },
  automation: {
    isAutomated: {
      type: Boolean,
      default: true
    },
    dataCollection: {
      sources: [String],
      frequency: String,
      lastCollection: Date,
      nextCollection: Date
    },
    processing: {
      algorithm: String,
      rules: [String],
      qualityChecks: [String]
    },
    generation: {
      template: String,
      format: {
        type: String,
        enum: ['pdf', 'excel', 'word', 'html', 'xml', 'json']
      },
      lastGenerated: Date
    }
  },
  workflow: {
    steps: [{
      step: String,
      assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'skipped', 'failed']
      },
      startDate: Date,
      completedDate: Date,
      notes: String
    }],
    currentStep: Number,
    autoAdvance: {
      type: Boolean,
      default: false
    },
    escalation: {
      required: Boolean,
      thresholds: mongoose.Schema.Types.Mixed
    }
  },
  approval: {
    required: {
      type: Boolean,
      default: true
    },
    approvers: [{
      level: Number,
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'delegated']
      },
      comments: String,
      timestamp: Date
    }],
    finalApproval: {
      approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      approvedAt: Date,
      comments: String
    }
  },
  submission: {
    method: {
      type: String,
      enum: ['portal', 'email', 'api', 'physical', 'fax']
    },
    format: String,
    attachments: [String],
    transmissionDetails: mongoose.Schema.Types.Mixed,
    confirmation: {
      received: Boolean,
      date: Date,
      reference: String,
      message: String
    }
  },
  followUp: {
    required: {
      type: Boolean,
      default: false
    },
    responseRequired: Date,
    actionItems: [String],
    monitoring: {
      frequency: String,
      nextReview: Date
    }
  },
  blockchain: {
    chainHash: String,
    blockNumber: Number,
    timestamp: Date,
    immutable: {
      type: Boolean,
      default: false
    }
  },
  audit: {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lastModifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changes: [{
      field: String,
      oldValue: mongoose.Schema.Types.Mixed,
      newValue: mongoose.Schema.Types.Mixed,
      modifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      timestamp: Date,
      reason: String
    }]
  }
}, {
  timestamps: true
});

const RegulatoryRequirementSchema = new mongoose.Schema({
  requirementId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  authority: {
    name: String,
    acronym: String,
    website: String,
    contact: String
  },
  regulation: {
    act: String,
    section: String,
    rule: String,
    reference: String
  },
  type: {
    type: String,
    enum: ['reporting', 'compliance', 'audit', 'licensing', 'certification'],
    required: true
  },
  applicability: {
    entities: [String],
    departments: [String],
    jurisdictions: [String],
    conditions: [String]
  },
  requirements: {
    mandatory: [String],
    optional: [String],
    prohibitions: [String],
    deadlines: [String]
  },
  penalties: {
    forNonCompliance: String,
    amounts: mongoose.Schema.Types.Mixed,
    escalation: String
  },
  reporting: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'semi_annual', 'annual', 'ad_hoc']
    },
    format: [String],
    method: [String],
    recipients: [String],
    validation: [String]
  },
  monitoring: {
    complianceStatus: String,
    lastCheck: Date,
    nextCheck: Date,
    violations: [String],
    correctiveActions: [String]
  },
  automation: {
    automated: Boolean,
    dataSources: [String],
    generationRules: [String],
    qualityChecks: [String]
  },
  documentation: {
    forms: [String],
    templates: [String],
    guidelines: [String],
    examples: [String]
  },
  version: {
    current: String,
    effectiveDate: Date,
    expiryDate: Date,
    history: [{
      version: String,
      changes: [String],
      effectiveDate: Date
    }]
  },
  stakeholder: {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    approvers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  status: {
    type: String,
    enum: ['active', 'draft', 'under_review', 'deprecated', 'archived'],
    default: 'draft'
  }
}, {
  timestamps: true
});

const ComplianceStatusSchema = new mongoose.Schema({
  statusId: {
    type: String,
    required: true,
    unique: true
  },
  entityType: {
    type: String,
    enum: ['department', 'individual', 'case', 'project', 'system'],
    required: true
  },
  entityId: {
    type: String,
    required: true
  },
  requirementId: {
    type: String,
    required: true
  },
  compliance: {
    status: {
      type: String,
      enum: ['compliant', 'non_compliant', 'partial', 'pending', 'unknown'],
      required: true
    },
    lastAssessment: Date,
    nextAssessment: Date,
    assessmentMethod: String
  },
  evidence: {
    documents: [String],
    records: [String],
    verification: [{
      source: String,
      verified: Boolean,
      date: Date,
      verifier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    }]
  },
  violations: [{
    violationId: String,
    severity: {
      type: String,
      enum: ['minor', 'major', 'critical']
    },
    description: String,
    discovered: Date,
    resolved: Date,
    resolution: String,
    penalty: Number
  }],
  corrective: {
    actions: [{
      action: String,
      assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      dueDate: Date,
      status: String,
      completed: Date,
      result: String
    }],
    improvements: [String],
    lessons: [String]
  },
  monitoring: {
    checks: [{
      checkDate: Date,
      result: String,
      notes: String,
      performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    }],
    alerts: [{
      type: String,
      message: String,
      date: Date,
      acknowledged: Boolean
    }],
    trends: mongoose.Schema.Types.Mixed
  },
  certification: {
    valid: Boolean,
    certificate: String,
    issued: Date,
    expiry: Date,
    issuer: String
  }
}, {
  timestamps: true
});

// Indexes
ComplianceReportSchema.index({ reportId: 1 });
ComplianceReportSchema.index({ complianceType: 1, jurisdiction: 1 });
ComplianceReportSchema.index({ 'schedule.dueDate': 1 });
ComplianceReportSchema.index({ status: 1 });
ComplianceReportSchema.index({ 'schedule.submissionDate': 1 });

RegulatoryRequirementSchema.index({ requirementId: 1 });
RegulatoryRequirementSchema.index({ type: 1, status: 1 });
RegulatoryRequirementSchema.index({ 'applicability.departments': 1 });

ComplianceStatusSchema.index({ statusId: 1 });
ComplianceStatusSchema.index({ entityId: 1, requirementId: 1 });
ComplianceStatusSchema.index({ 'compliance.status': 1 });
ComplianceStatusSchema.index({ 'violations.severity': 1 });

module.exports = {
  ComplianceReport: mongoose.model('ComplianceReport', ComplianceReportSchema),
  RegulatoryRequirement: mongoose.model('RegulatoryRequirement', RegulatoryRequirementSchema),
  ComplianceStatus: mongoose.model('ComplianceStatus', ComplianceStatusSchema)
};