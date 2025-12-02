const mongoose = require('mongoose');

const WitnessProtectionSchema = new mongoose.Schema({
  protectionId: {
    type: String,
    required: true,
    unique: true
  },
  witnessId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: String,
  protectionLevel: {
    type: String,
    enum: ['basic', 'enhanced', 'maximum', 'extreme', 'emergency'],
    required: true
  },
  status: {
    type: String,
    enum: ['enrolled', 'active', 'suspended', 'transferred', 'completed', 'terminated'],
    default: 'enrolled'
  },
  personalInfo: {
    original: {
      realName: String,
      dateOfBirth: Date,
      address: String,
      phone: String,
      email: String,
      ssn: String,
      driversLicense: String,
      passport: String
    },
    new: {
      identity: {
        name: String,
        dateOfBirth: Date,
        address: String,
        phone: String,
        email: String
      },
      documents: [{
        type: String,
        number: String,
        issueDate: Date,
        expiryDate: Date
      }],
      financial: [{
        account: String,
        institution: String,
        type: String
      }]
    },
    emergency: {
      contacts: [{
        name: String,
        relationship: String,
        phone: String,
        code: String
      }],
      procedures: [String]
    }
  },
  threats: [{
    threatId: String,
    source: {
      type: String,
      enum: ['organized-crime', 'gang', 'individual', 'corrupt-official', 'unknown'],
      required: true
    },
    type: {
      type: String,
      enum: ['verbal', 'physical', 'digital', 'surveillance', 'intimidation', 'harassment', 'assassination'],
      required: true
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true
    },
    credibility: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true
    },
    description: String,
    dateReported: Date,
    dateOccurred: Date,
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      description: String
    },
    evidence: [String],
    status: {
      type: String,
      enum: ['active', 'investigating', 'resolved', 'false', 'escalated'],
      default: 'active'
    }
  }],
  securityMeasures: [{
    measureId: String,
    type: {
      type: String,
      enum: ['relocation', 'identity-change', 'security-detail', 'surveillance', 'communication-security', 'financial-protection', 'legal-protection', 'medical-protection'],
      required: true
    },
    description: String,
    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'suspended', 'failed'],
      default: 'pending'
    },
    implementation: {
      startDate: Date,
      endDate: Date,
      cost: Number,
      responsible: String
    },
    effectiveness: {
      rating: {
        type: String,
        enum: ['excellent', 'good', 'fair', 'poor']
      },
      incidents: Number,
      responseTime: Number
    }
  }],
  location: {
    current: {
      address: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      type: {
        type: String,
        enum: ['safehouse', 'private-residence', 'hotel', 'institution', 'unknown'],
        required: true
      },
      security: {
        level: String,
        measures: [String],
        monitoring: String
      },
      lastVerified: Date
    },
    history: [{
      location: String,
      type: String,
      startDate: Date,
      endDate: Date,
      reason: String,
      security: String
    }],
    restrictions: {
      movement: {
        type: String,
        enum: ['unrestricted', 'restricted', 'house-arrest', 'confined']
      },
      areas: [String],
      travel: {
        domestic: Boolean,
        international: Boolean,
        permissions: [String]
      }
    }
  },
  communications: {
    channels: [{
      type: {
        type: String,
        enum: ['phone', 'email', 'secure-messaging', 'video-call', 'mail', 'in-person'],
        required: true
      },
      method: String,
      encryption: Boolean,
      monitoring: Boolean,
      restrictions: [String]
    }],
    numbers: [{
      type: String,
      number: String,
      status: {
        type: String,
        enum: ['active', 'inactive', 'compromised']
      },
      lastUsed: Date
    }],
    monitoring: {
      enabled: {
        type: Boolean,
        default: false
      },
      automated: {
        type: Boolean,
        default: false
      },
      alerts: [{
        trigger: String,
        action: String,
        recipient: String
      }],
      logs: [{
        date: Date,
        channel: String,
        participants: [String],
        type: String,
        flagged: Boolean,
        reason: String
      }]
    }
  },
  financial: {
    assistance: {
      type: String,
      amount: Number,
      period: String,
      source: String,
      conditions: [String]
    },
    accounts: [{
      accountNumber: String,
      institution: String,
      type: String,
      balance: Number,
      status: String
    }],
    benefits: [{
      type: String,
      amount: Number,
      frequency: String,
      status: String
    }]
  },
  family: {
    members: [{
      relation: String,
      name: String,
      protection: Boolean,
      status: String,
      location: String
    }],
    support: [{
      type: String,
      provider: String,
      service: String,
      frequency: String
    }],
    restrictions: [String]
  },
  legal: {
    protection: {
      orders: [String],
      warrants: [String],
      injunctions: [String]
    },
    representation: {
      attorney: String,
      contact: String,
      services: [String]
    },
    compliance: [{
      requirement: String,
      status: String,
      deadline: Date
    }]
  },
  monitoring: {
    health: {
      physical: {
        status: String,
        conditions: [String],
        treatment: String
      },
      mental: {
        status: String,
        conditions: [String],
        therapy: String
      }
    },
    behavior: {
      riskFactors: [String],
      patterns: [String],
      alerts: [{
        type: String,
        description: String,
        timestamp: Date,
        severity: String
      }]
    },
    location: {
      tracking: {
        enabled: Boolean,
        method: String,
        frequency: String
      },
      checks: [{
        timestamp: Date,
        location: String,
        method: String,
        officer: String,
        status: String
      }]
    }
  },
  chainHash: String,
  caseOfficer: String,
  supervisor: String,
  medicalOfficer: String,
  psychologist: String,
  enrolledDate: Date,
  expectedCompletion: Date,
  actualCompletion: Date,
  lastReview: Date,
  nextReview: Date
}, { timestamps: true });

const BehavioralAnalysisSchema = new mongoose.Schema({
  analysisId: {
    type: String,
    required: true,
    unique: true
  },
  protectionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WitnessProtection',
    required: true
  },
  analysisType: {
    type: String,
    enum: ['psychological', 'behavioral', 'risk', 'pattern', 'anomaly', 'predictive'],
    required: true
  },
  methodology: {
    ai: {
      enabled: Boolean,
      algorithms: [String],
      training: String,
      accuracy: Number
    },
    manual: {
      expert: String,
      approach: String,
      criteria: [String]
    },
    hybrid: {
      combination: String,
      weighting: String
    }
  },
  data: {
    sources: [{
      source: String,
      type: {
        type: String,
        enum: ['communication', 'location', 'behavioral', 'physiological', 'environmental'],
        required: true
      },
      reliability: {
        type: String,
        enum: ['high', 'medium', 'low'],
        required: true
      },
      collection: {
        method: String,
        frequency: String,
        period: String
      }
    }],
    timeRange: {
      start: Date,
      end: Date
    },
    volume: {
      records: Number,
      participants: Number,
      duration: Number
    }
  },
  analysis: {
    patterns: [{
      pattern: String,
      type: {
        type: String,
        enum: ['temporal', 'spatial', 'behavioral', 'communication', 'financial'],
        required: true
      },
      frequency: String,
      significance: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: true
      },
      description: String
    }],
    anomalies: [{
      anomaly: String,
      type: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: true
      },
      timestamp: Date,
      context: String,
      impact: String
    }],
    trends: [{
      trend: String,
      direction: {
        type: String,
        enum: ['increasing', 'decreasing', 'stable', 'volatile'],
        required: true
      },
      period: String,
      significance: String
    }],
    risks: [{
      risk: String,
      category: {
        type: String,
        enum: ['personal', 'operational', 'security', 'legal', 'financial'],
        required: true
      },
      probability: {
        type: String,
        enum: ['low', 'medium', 'high'],
        required: true
      },
      impact: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: true
      },
      description: String,
      mitigation: String
    }]
  },
  predictions: {
    scenarios: [{
      scenario: String,
      probability: Number,
      timeline: String,
      triggers: [String],
      consequences: [String]
    }],
    recommendations: [{
      action: String,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        required: true
      },
      timeline: String,
      responsible: String,
      expectedOutcome: String
    }]
  },
  confidence: {
    overall: {
      type: Number,
      min: 0,
      max: 100
    },
    factors: [{
      factor: String,
      weight: Number,
      confidence: Number
    }],
    limitations: [String]
  },
  validation: {
    methodology: String,
    results: String,
    accuracy: Number,
    feedback: String
  },
  chainHash: String,
  analyst: String,
  method: String,
  analysisDate: Date,
  nextAnalysis: Date,
  status: {
    type: String,
    enum: ['completed', 'in-progress', 'failed', 'validated'],
    default: 'in-progress'
  }
}, { timestamps: true });

const EmergencyProtocolSchema = new mongoose.Schema({
  protocolId: {
    type: String,
    required: true,
    unique: true
  },
  protectionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WitnessProtection',
    required: true
  },
  protocolType: {
    type: String,
    enum: ['evacuation', 'relocation', 'containment', 'communication-blackout', 'medical-emergency', 'security-breach', 'extraction', 'quarantine'],
    required: true
  },
  triggers: [{
    trigger: {
      type: String,
      enum: ['threat-level', 'behavioral-analysis', 'manual-activation', 'system-detection', 'external-alert'],
      required: true
    },
    condition: String,
    threshold: String,
    confidence: Number
  }],
  procedures: [{
    step: Number,
    action: {
      type: String,
      enum: ['notify', 'relocate', 'contain', 'isolate', 'evacuate', 'activate', 'deploy', 'secure', 'communicate', 'monitor'],
      required: true
    },
    description: String,
    timing: {
      immediate: Boolean,
      delay: Number,
      sequence: String
    },
    responsible: {
      role: String,
      individual: String,
      backup: String
    },
    verification: String,
    rollback: String
  }],
  resources: {
    personnel: [{
      role: String,
      count: Number,
      qualifications: [String],
      availability: String
    }],
    equipment: [{
      type: String,
      quantity: Number,
      location: String,
      readiness: String
    }],
    facilities: [{
      type: String,
      location: String,
      capacity: Number,
      security: String
    }],
    transportation: [{
      type: String,
      capacity: Number,
      availability: String,
      routes: [String]
    }]
  },
  communication: {
    channels: [{
      type: String,
      priority: {
        type: String,
        enum: ['critical', 'high', 'medium', 'low'],
        required: true
      },
      recipients: [String],
      encryption: Boolean,
      backup: String
    }],
    templates: [{
      situation: String,
      message: String,
      format: String,
      recipients: [String]
    }],
    protocols: [{
      contact: String,
      procedure: String,
      confirmation: String
    }]
  },
  timeline: {
    activation: {
      trigger: String,
      decision: String,
      implementation: Date,
      completion: Date
    },
    phases: [{
      phase: String,
      start: Date,
      end: Date,
      status: String,
      completion: Number
    }],
    milestones: [{
      milestone: String,
      deadline: Date,
      status: String,
      responsible: String
    }]
  },
  testing: {
    lastTest: Date,
    frequency: String,
    results: {
      successful: Boolean,
      issues: [String],
      improvements: [String]
    },
    nextTest: Date
  },
  chainHash: String,
  authorizedBy: String,
  testedBy: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastUpdate: Date,
  status: {
    type: String,
    enum: ['active', 'inactive', 'testing', 'updated', 'retired'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = {
  WitnessProtection: mongoose.model('WitnessProtection', WitnessProtectionSchema),
  BehavioralAnalysis: mongoose.model('BehavioralAnalysis', BehavioralAnalysisSchema),
  EmergencyProtocol: mongoose.model('EmergencyProtocol', EmergencyProtocolSchema)
};