const mongoose = require('mongoose');

const ConsumerDisputeSchema = new mongoose.Schema({
  disputeId: {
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
  category: {
    type: String,
    enum: ['defective-product', 'service-quality', 'billing-dispute', 'contract-breach', 'misrepresentation', 'fraud', 'privacy-violation', 'safety-issue', 'delivery-problem', 'refund-issue', 'warranty-claim', 'insurance-claim', 'telecommunications', 'financial-services', 'real-estate', 'healthcare', 'education', 'transportation', 'hospitality', 'other'],
    required: true
  },
  amount: {
    claimed: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    },
    breakdown: [{
      item: String,
      amount: Number
    }]
  },
  status: {
    type: String,
    enum: ['filed', 'under-review', 'mediation', 'arbitration', 'litigation', 'settled', 'dismissed', 'closed'],
    default: 'filed'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  urgency: {
    type: String,
    enum: ['routine', 'expedited', 'emergency'],
    default: 'routine'
  },
  consumer: {
    consumerId: {
      type: String,
      required: true
    },
    personalInfo: {
      name: String,
      email: String,
      phone: String,
      address: {
        street: String,
        city: String,
        state: String,
        zip: String,
        country: String
      }
    },
    demographics: {
      age: Number,
      gender: String,
      occupation: String,
      income: {
        type: String,
        enum: ['low', 'moderate', 'high']
      }
    },
    vulnerability: {
      type: String,
      enum: ['none', 'elderly', 'disabled', 'minor', 'low-literacy', 'language-barrier', 'financial-distress', 'other']
    }
  },
  business: {
    businessId: String,
    legalInfo: {
      name: String,
      businessType: {
        type: String,
        enum: ['corporation', 'llc', 'partnership', 'sole-proprietorship', 'non-profit', 'government', 'other']
      },
      registration: String,
      taxId: String
    },
    contactInfo: {
      address: {
        street: String,
        city: String,
        state: String,
        zip: String,
        country: String
      },
      phone: String,
      email: String,
      website: String
    },
    industry: {
      type: String,
      required: true
    },
    size: {
      type: String,
      enum: ['micro', 'small', 'medium', 'large', 'enterprise']
    },
    complianceHistory: {
      previousViolations: Number,
      penalties: [{
        date: Date,
        amount: Number,
        reason: String
      }]
    }
  },
  product: {
    type: String,
    description: String,
    model: String,
    serialNumber: String,
    purchaseDate: Date,
    price: Number,
    warranty: {
      period: Number,
      terms: String,
      provider: String
    }
  },
  service: {
    type: String,
    description: String,
    contractDate: Date,
    contractTerms: String,
    provider: String,
    duration: String
  },
  complaint: {
    description: {
      type: String,
      required: true
    },
    issue: String,
    timeline: [{
      date: Date,
      event: String,
      description: String
    }],
    attempts: [{
      date: Date,
      method: {
        type: String,
        enum: ['phone', 'email', 'chat', 'mail', 'in-person', 'social-media']
      },
      response: String,
      outcome: String
    }]
  },
  evidence: {
    documents: [{
      type: String,
      name: String,
      description: String,
      date: Date,
      authenticity: Boolean
    }],
    communications: [{
      type: String,
      from: String,
      to: String,
      date: Date,
      content: String,
      authenticity: Boolean
    }],
    receipts: [{
      type: String,
      vendor: String,
      date: Date,
      amount: Number,
      item: String
    }],
    photos: [{
      description: String,
      date: Date,
      location: String,
      authenticity: Boolean
    }],
    expertOpinions: [{
      expert: String,
      qualification: String,
      opinion: String,
      date: Date
    }]
  },
  resolution: {
    proposed: {
      type: String,
      enum: ['refund', 'replacement', 'repair', 'credit', 'discount', 'service', 'apology', 'policy-change', 'training', 'other'],
      required: true
    },
    amount: Number,
    terms: String,
    timeline: String,
    compliance: {
      status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'implemented', 'breached'],
        default: 'pending'
      },
      verification: String,
      monitoring: String
    }
  },
  mediation: {
    requested: {
      type: Boolean,
      default: false
    },
    mediator: String,
    sessions: [{
      date: Date,
      duration: Number,
      participants: [String],
      outcome: String
    }],
    agreement: String
  },
  arbitration: {
    requested: {
      type: Boolean,
      default: false
    },
    arbitrator: String,
    rules: String,
    decision: {
      rendered: {
        type: Boolean,
        default: false
      },
      date: Date,
      outcome: String,
      amount: Number,
      rationale: String
    },
    enforcement: String
  },
  legalProceedings: {
    filed: {
      type: Boolean,
      default: false
    },
    court: String,
    caseNumber: String,
    status: String,
    outcome: String,
    appeal: {
      filed: Boolean,
      status: String,
      outcome: String
    }
  },
  compliance: {
    regulations: [String],
    standards: [String],
    violations: [{
      regulation: String,
      description: String,
      severity: {
        type: String,
        enum: ['minor', 'moderate', 'serious', 'severe']
      },
      date: Date,
      status: String
    }]
  },
  chainHash: String,
  assignedOfficer: String,
  filedDate: Date,
  lastUpdate: Date,
  expectedResolution: Date,
  actualResolution: Date
}, { timestamps: true });

const ComplianceMonitoringSchema = new mongoose.Schema({
  monitoringId: {
    type: String,
    required: true,
    unique: true
  },
  businessId: String,
  businessName: String,
  industry: String,
  size: {
    type: String,
    enum: ['micro', 'small', 'medium', 'large', 'enterprise']
  },
  monitoringType: {
    type: String,
    enum: ['routine', 'complaint-triggered', 'investigation', 'random', 'targeted', 'compliance-review'],
    required: true
  },
  scope: {
    regulations: [String],
    practices: [String],
    timeframe: {
      start: Date,
      end: Date
    }
  },
  assessment: {
    rating: {
      type: String,
      enum: ['excellent', 'good', 'satisfactory', 'needs-improvement', 'poor', 'non-compliant']
    },
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    findings: [{
      area: String,
      finding: String,
      severity: {
        type: String,
        enum: ['minor', 'moderate', 'serious', 'critical']
      },
      recommendation: String,
      status: {
        type: String,
        enum: ['open', 'in-progress', 'resolved', 'accepted', 'rejected']
      }
    }],
    violations: [{
      regulation: String,
      description: String,
      evidence: [String],
      penalty: String,
      correctiveAction: String
    }]
  },
  correctiveActions: [{
    action: String,
    responsible: String,
    deadline: Date,
    status: {
      type: String,
      enum: ['planned', 'in-progress', 'completed', 'delayed', 'cancelled']
    },
    verification: String
  }],
  followUp: {
    required: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'semi-annual', 'annual']
    },
    nextReview: Date,
    conditions: [String]
  },
  impact: {
    complaints: {
      before: Number,
      after: Number,
      change: Number
    },
    resolution: {
      timeReduction: Number,
      satisfactionIncrease: Number
    },
    compliance: {
      scoreImprovement: Number,
      penaltyReduction: Number
    }
  },
  chainHash: String,
  inspector: String,
  supervision: String,
  assessmentDate: Date,
  reportDate: Date
}, { timestamps: true });

const ConsumerProtectionCampaignSchema = new mongoose.Schema({
  campaignId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['awareness', 'education', 'enforcement', 'investigation', 'prevention', 'monitoring'],
    required: true
  },
  target: {
    consumers: {
      demographic: String,
      segment: String,
      vulnerability: [String]
    },
    businesses: {
      industry: [String],
      size: [String],
      practices: [String]
    },
    sector: [String]
  },
  objectives: [{
    objective: String,
    measurable: String,
    target: String
  }],
  activities: [{
    activity: String,
    description: String,
    target: String,
    timeline: {
      start: Date,
      end: Date
    },
    status: {
      type: String,
      enum: ['planned', 'in-progress', 'completed', 'cancelled']
    },
    outcome: String
  }],
  materials: [{
    type: String,
    format: String,
    language: [String],
    distribution: String
  }],
  partnerships: [{
    organization: String,
    role: String,
    contribution: String
  }],
  metrics: {
    reach: {
      people: Number,
      businesses: Number,
      geographic: [String]
    },
    engagement: [{
      metric: String,
      target: Number,
      actual: Number
    }],
    outcomes: [{
      outcome: String,
      measurement: String,
      result: String
    }]
  },
  budget: {
    allocated: Number,
    spent: Number,
    categories: [{
      category: String,
      amount: Number
    }]
  },
  timeline: {
    start: Date,
    end: Date,
    phases: [{
      phase: String,
      start: Date,
      end: Date,
      status: String
    }]
  },
  chainHash: String,
  coordinator: String,
  team: [String],
  stakeholders: [String],
  evaluation: {
    effectiveness: {
      type: String,
      enum: ['excellent', 'good', 'moderate', 'poor']
    },
    lessons: [String],
    recommendations: [String]
  }
}, { timestamps: true });

module.exports = {
  ConsumerDispute: mongoose.model('ConsumerDispute', ConsumerDisputeSchema),
  ComplianceMonitoring: mongoose.model('ComplianceMonitoring', ComplianceMonitoringSchema),
  ConsumerProtectionCampaign: mongoose.model('ConsumerProtectionCampaign', ConsumerProtectionCampaignSchema)
};