const mongoose = require('mongoose');

const TerroristNetworkSchema = new mongoose.Schema({
  networkId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TerrorismInvestigation',
    required: true
  },
  networkType: {
    type: String,
    enum: ['local-cell', 'transnational', 'lone-wolf', 'state-sponsored', 'ideological', 'criminal'],
    required: true
  },
  organization: {
    name: String,
    aliases: [String],
    ideology: String,
    objectives: [String],
    funding: [{
      source: String,
      method: String,
      estimatedAmount: Number,
      currency: String
    }]
  },
  nodes: [{
    personId: String,
    role: {
      type: String,
      enum: ['leader', 'operative', 'facilitator', 'supporter', 'recruiter', 'financier', 'logistics', 'communicator']
    },
    connections: [String], // other personIds
    centrality: Number,
    influence: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'apprehended', 'neutralized', 'unknown']
    }
  }],
  relationships: [{
    from: String,
    to: String,
    type: {
      type: String,
      enum: ['operational', 'social', 'financial', 'hierarchical', 'communicational', 'familial']
    },
    strength: {
      type: String,
      enum: ['weak', 'medium', 'strong', 'critical']
    },
    evidence: String
  }],
  communications: [{
    type: {
      type: String,
      enum: ['phone', 'email', 'social-media', 'encrypted', 'physical', 'radio']
    },
    from: String,
    to: String,
    timestamp: Date,
    content: String,
    language: String,
    encryption: Boolean
  }],
  operations: [{
    operation: String,
    type: {
      type: String,
      enum: ['recruitment', 'training', 'fundraising', 'planning', 'execution', 'support', 'logistics']
    },
    status: {
      type: String,
      enum: ['planned', 'in-progress', 'completed', 'failed', 'cancelled']
    },
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      description: String
    },
    participants: [String]
  }],
  intelligence: {
    sources: [{
      type: String,
      classification: String,
      reliability: String,
      dateReceived: Date,
      content: String
    }],
    analysis: {
      assessment: String,
      confidence: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      gaps: [String],
      recommendations: [String]
    }
  },
  chainHash: String,
  classifiedLevel: {
    type: String,
    enum: ['unclassified', 'confidential', 'secret', 'top-secret']
  },
  analyst: String,
  lastAnalysis: Date
}, { timestamps: true });

const SurveillanceOperationSchema = new mongoose.Schema({
  operationId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TerrorismInvestigation',
    required: true
  },
  operationType: {
    type: String,
    enum: ['physical-surveillance', 'electronic-surveillance', 'financial-monitoring', 'communications-intercept', 'technical-surveillance', 'undercover-operation'],
    required: true
  },
  target: {
    subjectId: String,
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      address: String,
      description: String
    },
    devices: [{
      type: String,
      identifier: String,
      lastSeen: Date
    }]
  },
  objectives: [{
    objective: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed', 'failed']
    }
  }],
  methods: [{
    method: String,
    equipment: [String],
    authorization: {
      warrant: String,
      issued: Date,
      expiry: Date,
      judge: String
    },
    startDate: Date,
    endDate: Date
  }],
  coverage: {
    timeline: {
      type: String,
      enum: ['continuous', 'scheduled', 'random', 'triggered']
    },
    duration: {
      start: Date,
      end: Date
    },
    hours: {
      start: String,
      end: String,
      daysOfWeek: [Number]
    }
  },
  results: [{
    date: Date,
    type: String,
    content: String,
    relevance: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    analysis: String
  }],
  intelligence: [{
    type: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    value: String,
    sharing: [{
      agency: String,
      classification: String,
      dateShared: Date
    }]
  }],
  costs: {
    personnel: Number,
    equipment: Number,
    operational: Number,
    total: Number
  },
  chainHash: String,
  authorizedBy: String,
  supervisor: String,
  status: {
    type: String,
    enum: ['planned', 'active', 'suspended', 'completed', 'cancelled'],
    default: 'planned'
  }
}, { timestamps: true });

const ThreatAssessmentSchema = new mongoose.Schema({
  assessmentId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TerrorismInvestigation',
    required: true
  },
  threatType: {
    type: String,
    enum: ['individual', 'group', 'network', 'state', 'lone-actor'],
    required: true
  },
  target: {
    type: {
      type: String,
      enum: ['infrastructure', 'crowd', 'government', 'military', 'civilian', 'international'],
      required: true
    },
    specific: String,
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      description: String
    }
  },
  capability: {
    weapons: [String],
    training: String,
    resources: String,
    access: String,
    expertise: String
  },
  intent: {
    statements: [String],
    pastBehavior: String,
    ideologicalMotivation: String,
    grievance: String
  },
  opportunity: {
    access: String,
    timing: String,
    vulnerability: String,
    facilitators: [String]
  },
  timeline: {
    assessment: String,
    earliest: Date,
    mostLikely: Date,
    latest: Date
  },
  indicators: [{
    indicator: String,
    type: {
      type: String,
      enum: ['behavioral', 'communication', 'activity', 'procurement', 'travel', 'other']
    },
    confidence: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    date: Date,
    source: String
  }],
  mitigation: [{
    measure: String,
    type: {
      type: String,
      enum: ['preventive', 'detective', 'corrective', 'deterrent']
    },
    feasibility: {
      type: String,
      enum: ['easy', 'moderate', 'difficult', 'impossible']
    },
    effectiveness: {
      type: String,
      enum: ['low', 'medium', 'high']
    }
  }],
  confidenceLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true
  },
  riskRating: {
    likelihood: {
      type: String,
      enum: ['very-low', 'low', 'medium', 'high', 'very-high'],
      required: true
    },
    impact: {
      type: String,
      enum: ['minimal', 'minor', 'moderate', 'major', 'catastrophic'],
      required: true
    },
    overall: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true
    }
  },
  chainHash: String,
  assessor: String,
  reviewedBy: String,
  assessmentDate: Date,
  nextReview: Date
}, { timestamps: true });

const TerrorismInvestigationSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: true,
    unique: true
  },
  caseNumber: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  classification: {
    type: String,
    enum: ['domestic', 'international', 'transnational', 'ideological', 'religious', 'political', 'environmental'],
    required: true
  },
  threatLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  status: {
    type: String,
    enum: ['preliminary', 'active', 'investigating', 'under-surveillance', 'arrested', 'prosecuted', 'closed'],
    default: 'preliminary'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  jurisdiction: {
    national: Boolean,
    international: Boolean,
    multinational: Boolean,
    agencies: [{
      agency: String,
      role: String,
      lead: Boolean,
      contact: String
    }]
  },
  subjects: [{
    subjectId: {
      type: String,
      required: true
    },
    name: String,
    aliases: [String],
    status: {
      type: String,
      enum: ['person-of-interest', 'suspect', 'associate', 'member', 'leader', 'apprehended']
    },
    watchlist: {
      type: String,
      enum: ['none', 'terrorist', 'person-of-interest', 'flight-risk']
    },
    background: {
      education: String,
      employment: String,
      travel: [String],
      associations: [String]
    }
  }],
  networks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TerroristNetwork'
  }],
  surveillance: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SurveillanceOperation'
  }],
  assessments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ThreatAssessment'
  }],
  intelligence: {
    sources: [{
      type: String,
      classification: String,
      reliability: String,
      handling: String
    }],
    collection: [{
      method: String,
      status: String,
      results: String
    }],
    analysis: {
      products: [{
        type: String,
        title: String,
        date: Date,
        classification: String
      }],
      dissemination: [{
        recipient: String,
        date: Date,
        classification: String
      }]
    }
  },
  operations: {
    arrests: [{
      subjectId: String,
      date: Date,
      location: String,
      charges: [String],
      status: String
    }],
    seizures: [{
      item: String,
      quantity: Number,
      value: Number,
      date: Date,
      location: String
    }],
    disruption: [{
      operation: String,
      method: String,
      date: Date,
      effectiveness: String
    }]
  },
  internationalCooperation: [{
    country: String,
    agency: String,
    cooperation: String,
    status: String,
    informationShared: String
  }],
  chainHash: String,
  assignedAgent: String,
  teamLeader: String,
  startDate: Date,
  lastUpdate: Date,
  expectedCompletion: Date
}, { timestamps: true });

const TerroristNetwork = mongoose.model('TerroristNetwork', TerroristNetworkSchema);
const SurveillanceOperation = mongoose.model('SurveillanceOperation', SurveillanceOperationSchema);
const ThreatAssessment = mongoose.model('ThreatAssessment', ThreatAssessmentSchema);
const TerrorismInvestigation = mongoose.model('TerrorismInvestigation', TerrorismInvestigationSchema);

module.exports = {
  TerroristNetwork,
  SurveillanceOperation,
  ThreatAssessment,
  TerrorismInvestigation
};