const mongoose = require('mongoose');

const PerformanceMetricSchema = new mongoose.Schema({
  metricId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userType: {
    type: String,
    enum: ['judge', 'lawyer', 'police', 'admin', 'clerk'],
    required: true
  },
  timePeriod: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
    required: true
  },
  periodStart: {
    type: Date,
    required: true
  },
  periodEnd: {
    type: Date,
    required: true
  },
  metrics: {
    workload: {
      totalCases: Number,
      activeCases: Number,
      completedCases: Number,
      pendingCases: Number,
      averageCaseDuration: Number, // in days
      caseComplexity: {
        simple: Number,
        medium: Number,
        complex: Number,
        veryComplex: Number
      }
    },
    efficiency: {
      casesPerDay: Number,
      tasksCompleted: Number,
      overtimeHours: Number,
      punctuality: {
        onTimeRate: Number,
        averageDelay: Number
      },
      deadlineCompliance: Number
    },
    quality: {
      accuracyScore: Number,
      revisionRequired: Number,
      peerReviews: {
        avgRating: Number,
        totalReviews: Number
      },
      clientSatisfaction: Number,
      errorRate: Number
    },
    productivity: {
      billableHours: Number,
      utilizationRate: Number,
      throughput: Number,
      outputPerHour: Number
    }
  },
  categorySpecificMetrics: {
    judge: {
      judgmentAccuracy: Number,
      rulingConsistency: Number,
      hearingEfficiency: Number,
      caseClearanceRate: Number,
      judgmentDeliveryTime: Number, // average days
      precedentCiting: Number,
      appealRate: Number,
      reversals: Number
    },
    lawyer: {
      winRate: Number,
      settlementRate: Number,
      clientRetention: Number,
      casePreparation: Number,
      courtroomPerformance: Number,
      legalResearch: Number,
      documentation: Number,
      negotiationSuccess: Number
    },
    police: {
      caseClosureRate: Number,
      investigationQuality: Number,
      arrestAccuracy: Number,
      evidenceCollection: Number,
      communityRelations: Number,
      trainingCompletion: Number,
      protocolCompliance: Number,
      responseTime: Number
    }
  },
  comparativeAnalysis: {
    peerAverage: Number,
    departmentAverage: Number,
    systemAverage: Number,
    ranking: {
      department: Number,
      system: Number
    },
    percentile: Number
  },
  trends: {
    direction: {
      type: String,
      enum: ['improving', 'declining', 'stable', 'volatile']
    },
    momentum: Number, // -1 to 1
    volatility: Number,
    seasonality: Boolean,
    forecast: {
      nextPeriod: Number,
      confidence: Number,
      factors: [String]
    }
  },
  achievements: {
    awards: [String],
    recognitions: [String],
    milestones: [{
      type: String,
      date: Date,
      description: String
    }]
  },
  development: {
    trainingHours: Number,
    certifications: [String],
    skillsImprovement: [{
      skill: String,
      beforeLevel: Number,
      afterLevel: Number,
      improvement: Number
    }],
    mentoring: {
      received: Number,
      provided: Number
    }
  },
  feedback: {
    selfAssessment: {
      rating: Number,
      comments: String,
      areasOfStrength: [String],
      areasForImprovement: [String]
    },
    supervisorAssessment: {
      rating: Number,
      comments: String,
      recommendations: [String]
    },
    peerFeedback: [{
      fromUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rating: Number,
      comments: String,
      date: Date
    }]
  },
  goals: {
    currentGoals: [{
      goal: String,
      target: mongoose.Schema.Types.Mixed,
      current: mongoose.Schema.Types.Mixed,
      deadline: Date,
      status: {
        type: String,
        enum: ['not_started', 'in_progress', 'achieved', 'overdue']
      }
    }],
    nextPeriodGoals: [{
      goal: String,
      target: mongoose.Schema.Types.Mixed,
      priority: String,
      strategy: [String]
    }]
  }
}, {
  timestamps: true
});

const TeamPerformanceSchema = new mongoose.Schema({
  teamId: {
    type: String,
    required: true,
    unique: true
  },
  teamName: {
    type: String,
    required: true
  },
  teamType: {
    type: String,
    enum: ['court', 'police_station', 'legal_department', 'admin_unit'],
    required: true
  },
  department: String,
  location: {
    coordinates: [Number],
    address: String,
    jurisdiction: String
  },
  timePeriod: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
    required: true
  },
  periodStart: Date,
  periodEnd: Date,
  teamComposition: {
    members: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      role: String,
      joinDate: Date,
      experience: Number,
      skills: [String]
    }],
    totalMembers: Number,
    averageExperience: Number,
    skillDistribution: mongoose.Schema.Types.Mixed
  },
  collectiveMetrics: {
    workload: {
      totalCases: Number,
      teamCapacity: Number,
      utilizationRate: Number,
      backlogSize: Number,
      avgResponseTime: Number
    },
    output: {
      casesResolved: Number,
      qualityScore: Number,
      efficiency: Number,
      productivity: Number
    },
    collaboration: {
      crossTeamProjects: Number,
      knowledgeSharing: Number,
      conflictResolution: Number,
      teamSatisfaction: Number
    }
  },
  performanceAnalysis: {
    strengths: [String],
    weaknesses: [String],
    opportunities: [String],
    threats: [String],
    keyPerformanceIndicators: [{
      metric: String,
      value: Number,
      target: Number,
      status: String
    }]
  },
  training: {
    teamTraining: Number,
    individualTraining: Number,
    certifications: [String],
    skillGaps: [String],
    developmentPlan: mongoose.Schema.Types.Mixed
  },
  recognition: {
    teamAwards: [String],
    individualAwards: [String],
    performanceHighlights: [String],
    bestPractices: [String]
  },
  improvement: {
    initiatives: [{
      name: String,
      description: String,
      status: String,
      impact: Number,
      deadline: Date
    }],
    feedback: [{
      source: String,
      date: Date,
      feedback: String,
      priority: String
    }],
    nextSteps: [String]
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const BenchmarkSchema = new mongoose.Schema({
  benchmarkId: {
    type: String,
    required: true,
    unique: true
  },
  benchmarkName: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['efficiency', 'quality', 'productivity', 'satisfaction', 'compliance'],
    required: true
  },
  scope: {
    type: String,
    enum: ['national', 'state', 'district', 'local', 'organization'],
    required: true
  },
  userType: {
    type: String,
    enum: ['judge', 'lawyer', 'police', 'admin', 'all'],
    required: true
  },
  metric: {
    name: String,
    description: String,
    unit: String,
    calculation: String
  },
  standards: {
    excellent: {
      min: Number,
      max: Number,
      description: String
    },
    good: {
      min: Number,
      max: Number,
      description: String
    },
    average: {
      min: Number,
      max: Number,
      description: String
    },
    belowAverage: {
      min: Number,
      max: Number,
      description: String
    },
    poor: {
      min: Number,
      max: Number,
      description: String
    }
  },
  data: {
    sources: [String],
    methodology: String,
    sampleSize: Number,
    confidence: Number,
    lastUpdated: Date
  },
  comparisons: {
    historical: [{
      period: String,
      value: Number,
      percentile: Number
    }],
    peerGroups: [{
      group: String,
      average: Number,
      topQuartile: Number,
      bottomQuartile: Number
    }]
  },
  factors: {
    influencingVariables: [String],
    weight: mongoose.Schema.Types.Mixed,
    correlations: mongoose.Schema.Types.Mixed
  },
  applicability: {
    jurisdictions: [String],
    departments: [String],
    caseTypes: [String],
    conditions: [String]
  },
  recommendations: {
    improvement: [String],
    bestPractices: [String],
    resources: [String]
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'under_review', 'archived'],
    default: 'draft'
  }
}, {
  timestamps: true
});

// Indexes
PerformanceMetricSchema.index({ userId: 1, timePeriod: 1, periodStart: 1 });
PerformanceMetricSchema.index({ userType: 1 });
PerformanceMetricSchema.index({ periodStart: 1, periodEnd: 1 });

TeamPerformanceSchema.index({ teamId: 1 });
TeamPerformanceSchema.index({ teamType: 1, department: 1 });
TeamPerformanceSchema.index({ 'location.coordinates': '2dsphere' });

BenchmarkSchema.index({ category: 1, userType: 1 });
BenchmarkSchema.index({ scope: 1, status: 1 });

module.exports = {
  PerformanceMetric: mongoose.model('PerformanceMetric', PerformanceMetricSchema),
  TeamPerformance: mongoose.model('TeamPerformance', TeamPerformanceSchema),
  Benchmark: mongoose.model('Benchmark', BenchmarkSchema)
};