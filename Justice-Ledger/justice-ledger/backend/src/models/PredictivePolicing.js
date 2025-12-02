const mongoose = require('mongoose');

const PredictiveModelSchema = new mongoose.Schema({
  modelId: {
    type: String,
    required: true,
    unique: true
  },
  modelName: {
    type: String,
    required: true
  },
  modelType: {
    type: String,
    enum: ['risk_prediction', 'resource_allocation', 'patrol_optimization', 'crime_forecasting'],
    required: true
  },
  algorithm: {
    type: String,
    enum: ['random_forest', 'neural_network', 'svm', 'logistic_regression', 'gradient_boosting'],
    required: true
  },
  version: {
    type: String,
    required: true
  },
  trainingData: {
    datasetId: String,
    dataSource: String,
    startDate: Date,
    endDate: Date,
    recordsCount: Number,
    features: [String],
    targetVariable: String,
    dataQuality: {
      completeness: Number,
      accuracy: Number,
      bias: Number
    }
  },
  performance: {
    accuracy: Number,
    precision: Number,
    recall: Number,
    f1Score: Number,
    auc: Number,
    confusionMatrix: mongoose.Schema.Types.Mixed,
    featureImportance: [{
      feature: String,
      importance: Number
    }]
  },
  validation: {
    method: {
      type: String,
      enum: ['cross_validation', 'holdout', 'time_series_split']
    },
    folds: Number,
    testSize: Number,
    results: mongoose.Schema.Types.Mixed
  },
  hyperparameters: mongoose.Schema.Types.Mixed,
  lastTrained: Date,
  lastValidated: Date,
  deploymentStatus: {
    type: String,
    enum: ['training', 'validation', 'deployment', 'retirement'],
    default: 'training'
  },
  retrainingSchedule: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly']
    },
    nextRetrain: Date,
    triggerConditions: [String]
  }
}, {
  timestamps: true
});

const PatrolRecommendationSchema = new mongoose.Schema({
  recommendationId: {
    type: String,
    required: true,
    unique: true
  },
  modelId: {
    type: String,
    required: true
  },
  recommendationType: {
    type: String,
    enum: ['hotspot_patrol', 'resource_deployment', 'schedule_optimization', 'rapid_response'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  geographicArea: {
    center: [Number],
    radius: Number, // in meters
    boundary: [[Number]], // polygon coordinates
    area: String
  },
  timeParameters: {
    recommendedTime: Date,
    duration: Number, // in minutes
    validUntil: Date,
    timeWindow: {
      start: Date,
      end: Date
    }
  },
  prediction: {
    crimeProbability: Number,
    riskLevel: Number,
    expectedIncidentCount: Number,
    confidence: Number,
    factors: [String],
    reasoning: String
  },
  recommendations: {
    patrolType: {
      type: String,
      enum: ['foot', 'vehicle', 'motorcycle', 'bicycle', 'mixed']
    },
    unitsRequired: Number,
    unitType: [String],
    coverage: {
      primary: [[Number]],
      secondary: [[Number]]
    },
    strategies: [String],
    equipment: [String]
  },
  effectiveness: {
    predictedDeterrence: Number,
    responseTime: Number,
    coverageEfficiency: Number,
    costEstimate: Number
  },
  realTimeFactors: {
    weather: {
      condition: String,
      impact: Number
    },
    events: [{
      type: String,
      impact: Number,
      duration: Number
    }],
    historicalData: {
      similarConditions: Number,
      incidentRate: Number
    }
  },
  implementation: {
    assignedOfficers: [{
      officerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      role: String,
      skills: [String]
    }],
    supervisors: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    logistics: {
      vehicles: [String],
      equipment: [String],
      communication: String
    },
    estimatedCost: Number,
    approvalRequired: {
      type: Boolean,
      default: false
    }
  },
  status: {
    type: String,
    enum: ['generated', 'review', 'approved', 'deployed', 'completed', 'cancelled'],
    default: 'generated'
  },
  feedback: {
    deployed: Date,
    completed: Date,
    effectiveness: {
      crimeReduction: Number,
      responseTime: Number,
      citizenSatisfaction: Number
    },
    lessons: [String]
  },
  analyst: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approval: {
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    comments: String
  }
}, {
  timestamps: true
});

const ResourceOptimizationSchema = new mongoose.Schema({
  optimizationId: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'event_based', 'emergency'],
    required: true
  },
  scope: {
    department: String,
    area: String,
    shift: String
  },
  timeFrame: {
    startDate: Date,
    endDate: Date,
    frequency: {
      type: String,
      enum: ['once', 'daily', 'weekly', 'monthly']
    }
  },
  resources: {
    personnel: {
      available: [{
        staffId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        role: String,
        skills: [String],
        availability: {
          start: Date,
          end: Date,
          restrictions: [String]
        },
        performanceRating: Number
      }],
      requirements: [{
        role: String,
        count: Number,
        skills: [String],
        priority: String
      }]
    },
    equipment: {
      available: [{
        equipmentId: String,
        type: String,
        condition: String,
        location: [Number],
        costPerHour: Number
      }],
      requirements: [{
        type: String,
        count: Number,
        specifications: [String]
      }]
    },
    vehicles: {
      available: [{
        vehicleId: String,
        type: String,
        fuelType: String,
        location: [Number],
        maintenanceDue: Date
      }],
      requirements: [{
        type: String,
        count: Number,
        fuelType: String
      }]
    }
  },
  workload: {
    currentCases: [{
      caseId: String,
      type: String,
      priority: String,
      estimatedHours: Number,
      requiredSkills: [String],
      deadline: Date
    }],
    predictedIncidents: [{
      type: String,
      probability: Number,
      estimatedTime: Date,
      severity: String,
      responseTime: Number
    }],
    seasonal: {
      historicalData: mongoose.Schema.Types.Mixed,
      trends: mongoose.Schema.Types.Mixed
    }
  },
  optimization: {
    algorithm: {
      type: String,
      enum: ['genetic', 'simulated_annealing', 'linear_programming', 'greedy'],
      required: true
    },
    constraints: {
      budget: Number,
      maximumHours: Number,
      minimumRest: Number,
      skillsMatching: Boolean,
      locationConstraints: Boolean
    },
    objectives: [{
      name: String,
      weight: Number,
      type: {
        type: String,
        enum: ['minimize', 'maximize']
      }
    }]
  },
  solution: {
    assignments: [{
      resourceId: String,
      resourceType: String,
      assignedTask: String,
      timeSlot: {
        start: Date,
        end: Date
      },
      location: [Number],
      score: Number
    }],
    schedule: [{
      time: Date,
      activity: String,
      resources: [String],
      location: [String]
    }],
    metrics: {
      totalCost: Number,
      efficiency: Number,
      coverage: Number,
      satisfaction: Number
    }
  },
  alternatives: [{
    name: String,
    score: Number,
    differences: [String],
    implementation: mongoose.Schema.Types.Mixed
  }],
  approval: {
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'modified']
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    modifications: String
  },
  implementation: {
    startDate: Date,
    progress: Number,
    checkpoints: [{
      date: Date,
      status: String,
      notes: String
    }],
    adjustments: [{
      date: Date,
      change: String,
      reason: String,
      impact: String
    }]
  }
}, {
  timestamps: true
});

// Indexes
PredictiveModelSchema.index({ modelType: 1, deploymentStatus: 1 });
PredictiveModelSchema.index({ lastTrained: 1 });

PatrolRecommendationSchema.index({ modelId: 1 });
PatrolRecommendationSchema.index({ 'geographicArea.center': '2dsphere' });
PatrolRecommendationSchema.index({ priority: 1, status: 1 });
PatrolRecommendationSchema.index({ recommendedTime: 1 });

ResourceOptimizationSchema.index({ type: 1, 'timeFrame.startDate': 1 });
ResourceOptimizationSchema.index({ scope: 1 });

module.exports = {
  PredictiveModel: mongoose.model('PredictiveModel', PredictiveModelSchema),
  PatrolRecommendation: mongoose.model('PatrolRecommendation', PatrolRecommendationSchema),
  ResourceOptimization: mongoose.model('ResourceOptimization', ResourceOptimizationSchema)
};