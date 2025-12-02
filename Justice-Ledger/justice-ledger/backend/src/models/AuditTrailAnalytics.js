const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  logId: {
    type: String,
    required: true,
    unique: true
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  user: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    username: String,
    email: String,
    role: String,
    department: String,
    sessionId: String,
    ipAddress: String,
    userAgent: String,
    location: {
      coordinates: [Number],
      country: String,
      region: String,
      city: String
    }
  },
  action: {
    type: String,
    enum: ['create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'import', 'search', 'download'],
    required: true
  },
  resource: {
    type: String,
    enum: ['case', 'user', 'document', 'report', 'system', 'configuration', 'data'],
    required: true
  },
  resourceId: String,
  entity: {
    table: String,
    recordId: String,
    fieldChanged: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed
  },
  context: {
    operation: String,
    module: String,
    function: String,
    parameters: mongoose.Schema.Types.Mixed,
    result: String,
    status: {
      type: String,
      enum: ['success', 'failure', 'partial'],
      default: 'success'
    },
    duration: Number, // in milliseconds
    errors: [String],
    warnings: [String]
  },
  security: {
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low'
    },
    threatIndicators: [String],
    anomalies: [String],
    suspicious: Boolean,
    flag: String
  },
  compliance: {
    regulations: [String],
    policy: String,
    retention: {
      retainUntil: Date,
      reason: String
    },
    legal: {
      evidence: Boolean,
      admissibility: String,
      chain: String
    }
  },
  technical: {
    systemId: String,
    serverId: String,
    requestId: String,
    traceId: String,
    version: String,
    environment: String
  },
  blockchain: {
    hash: String,
    blockNumber: Number,
    transactionHash: String,
    verified: Boolean
  }
}, {
  timestamps: false // Using custom timestamp field
});

const SystemAnalyticsSchema = new mongoose.Schema({
  analyticsId: {
    type: String,
    required: true,
    unique: true
  },
  timeRange: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    granularity: {
      type: String,
      enum: ['hour', 'day', 'week', 'month'],
      required: true
    }
  },
  metrics: {
    usage: {
      totalUsers: Number,
      activeUsers: Number,
      newUsers: Number,
      returningUsers: Number,
      sessionCount: Number,
      avgSessionDuration: Number,
      pageViews: Number,
      uniquePageViews: Number
    },
    performance: {
      avgResponseTime: Number,
      serverUptime: Number,
      errorRate: Number,
      throughput: Number,
      concurrentUsers: Number,
      peakUsage: Number
    },
    security: {
      loginAttempts: Number,
      failedLogins: Number,
      blockedIPs: Number,
      threatsDetected: Number,
      vulnerabilities: Number,
      complianceScore: Number
    },
    resources: {
      databaseQueries: Number,
      storage: {
        used: Number,
        available: Number,
        growth: Number
      },
      bandwidth: {
        in: Number,
        out: Number
      }
    }
  },
  trends: {
    userGrowth: [{
      date: Date,
      count: Number,
      percentage: Number
    }],
    usagePatterns: [{
      hour: Number,
      activity: Number
    }],
    popularFeatures: [{
      feature: String,
      usage: Number,
      percentage: Number
    }],
    errorPatterns: [{
      error: String,
      frequency: Number,
      severity: String
    }]
  },
  alerts: [{
    type: {
      type: String,
      enum: ['performance', 'security', 'compliance', 'capacity', 'error']
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical']
    },
    message: String,
    recommendation: String,
    timestamp: Date,
    resolved: Boolean
  }],
  insights: {
    patterns: [String],
    anomalies: [String],
    recommendations: [String],
    opportunities: [String]
  },
  comparison: {
    previousPeriod: mongoose.Schema.Types.Mixed,
    target: mongoose.Schema.Types.Mixed,
    benchmark: mongoose.Schema.Types.Mixed,
    variance: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

const UserBehaviorSchema = new mongoose.Schema({
  behaviorId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timeRange: {
    startDate: Date,
    endDate: Date
  },
  profile: {
    userType: String,
    department: String,
    role: String,
    experience: Number,
    lastLogin: Date,
    accountAge: Number
  },
  activity: {
    sessions: Number,
    totalTime: Number, // in minutes
    avgSessionDuration: Number,
    peakHours: [Number],
    activeDays: [Number],
    featuresUsed: [String],
    mostUsed: [{
      feature: String,
      count: Number,
      timeSpent: Number
    }]
  },
  workflow: {
    commonPaths: [{
      steps: [String],
      frequency: Number,
      successRate: Number,
      avgTime: Number
    }],
    shortcuts: [String],
    preferences: mongoose.Schema.Types.Mixed,
    efficiency: {
      taskCompletionRate: Number,
      errorRate: Number,
      helpRequests: Number
    }
  },
  performance: {
    productivity: {
      tasksCompleted: Number,
      avgTaskTime: Number,
      qualityScore: Number
    },
    learning: {
      newFeatureAdoption: Number,
      helpUsage: Number,
      improvementRate: Number
    }
  },
  security: {
    loginPattern: {
      times: [Date],
      locations: [[Number]],
      devices: [String],
      anomalies: [String]
    },
    permissionUsage: [String],
    dataAccess: mongoose.Schema.Types.Mixed,
    suspicious: Boolean,
    riskScore: Number
  },
  engagement: {
    satisfaction: Number,
    feedback: [{
      type: String,
      rating: Number,
      comment: String,
      date: Date
    }],
    training: {
      completed: Number,
      recommended: [String],
      performance: Number
    }
  }
}, {
  timestamps: true
});

const ComplianceAuditSchema = new mongoose.Schema({
  auditId: {
    type: String,
    required: true,
    unique: true
  },
  auditType: {
    type: String,
    enum: ['regulatory', 'internal', 'external', 'security', 'financial', 'operational'],
    required: true
  },
  scope: {
    areas: [String],
    systems: [String],
    departments: [String],
    timePeriod: {
      startDate: Date,
      endDate: Date
    }
  },
  objectives: [String],
  methodology: {
    standards: [String],
    procedures: [String],
    sampling: String,
    tools: [String]
  },
  auditTeam: [{
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: String,
    qualifications: [String],
    responsibilities: [String]
  }],
  findings: [{
    findingId: String,
    area: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    description: String,
    evidence: [String],
    impact: String,
    recommendation: String,
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'accepted_risk', 'closed']
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    dueDate: Date,
    resolvedDate: Date
  }],
  overallAssessment: {
    score: Number,
    rating: {
      type: String,
      enum: ['excellent', 'good', 'satisfactory', 'needs_improvement', 'unsatisfactory']
    },
    summary: String,
    strengths: [String],
    weaknesses: [String],
    opportunities: [String]
  },
  compliance: {
    regulations: [String],
    complianceLevel: Number,
    violations: Number,
    criticalIssues: Number,
    remediation: {
      immediate: [String],
      shortTerm: [String],
      longTerm: [String]
    }
  },
  process: {
    startDate: Date,
    fieldworkDate: Date,
    reportDate: Date,
    exitMeeting: Date,
    status: {
      type: String,
      enum: ['planned', 'in_progress', ' fieldwork', 'reporting', 'completed', 'cancelled']
    }
  },
  management: {
    responses: [{
      findingId: String,
      response: String,
      action: String,
      timeline: String,
      agreed: Boolean
    }],
    commitment: String,
    oversight: String
  },
  followUp: {
    nextReview: Date,
    monitoring: {
      frequency: String,
      scope: String,
      criteria: String
    },
    verification: [String]
  },
  reporting: {
    reportGenerated: Date,
    distribution: [String],
    format: String,
    confidential: Boolean,
    retention: {
      period: String,
      location: String
    }
  }
}, {
  timestamps: true
});

// Indexes for performance
AuditLogSchema.index({ timestamp: 1 });
AuditLogSchema.index({ 'user.userId': 1 });
AuditLogSchema.index({ action: 1, resource: 1 });
AuditLogSchema.index({ 'context.status': 1 });
AuditLogSchema.index({ 'security.riskLevel': 1 });
AuditLogSchema.index({ 'resource.resourceId': 1 });

SystemAnalyticsSchema.index({ analyticsId: 1 });
SystemAnalyticsSchema.index({ 'timeRange.startDate': 1, 'timeRange.endDate': 1 });

UserBehaviorSchema.index({ userId: 1 });
UserBehaviorSchema.index({ 'timeRange.startDate': 1, 'timeRange.endDate': 1 });

ComplianceAuditSchema.index({ auditId: 1 });
ComplianceAuditSchema.index({ auditType: 1 });
ComplianceAuditSchema.index({ 'process.startDate': 1 });
ComplianceAuditSchema.index({ 'scope.departments': 1 });

module.exports = {
  AuditLog: mongoose.model('AuditLog', AuditLogSchema),
  SystemAnalytics: mongoose.model('SystemAnalytics', SystemAnalyticsSchema),
  UserBehavior: mongoose.model('UserBehavior', UserBehaviorSchema),
  ComplianceAudit: mongoose.model('ComplianceAudit', ComplianceAuditSchema)
};