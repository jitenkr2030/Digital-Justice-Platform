const mongoose = require('mongoose');

const CorporateFraudSchema = new mongoose.Schema({
  fraudId: {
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
  fraudType: {
    type: String,
    enum: ['financial-statements', 'asset-misappropriation', 'corruption', 'bribery', 'money-laundering', 'insider-trading', 'securities-fraud', 'tax-evasion', 'environmental-fraud', 'consumer-fraud', 'procurement-fraud', 'payroll-fraud', 'expense-fraud', 'inventory-fraud', 'revenue-recognition', 'earnings-management', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['minor', 'moderate', 'major', 'severe'],
    required: true
  },
  financialImpact: {
    total: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    },
    breakdown: [{
      category: String,
      amount: Number,
      description: String
    }],
    recoverable: Number,
    recovered: Number
  },
  company: {
    companyId: String,
    legalName: String,
    tradingName: String,
    registration: {
      number: String,
      jurisdiction: String,
      incorporationDate: Date
    },
    industry: {
      type: String,
      required: true
    },
    size: {
      type: String,
      enum: ['micro', 'small', 'medium', 'large', 'multinational']
    },
    listing: {
      public: {
        type: Boolean,
        default: false
      },
      exchanges: [String],
      market: String
    },
    financial: {
      revenue: Number,
      employees: Number,
      assets: Number,
      marketCap: Number
    }
  },
  scheme: {
    mechanism: String,
    duration: {
      start: Date,
      end: Date
    },
    method: [{
      step: Number,
      description: String,
      tools: [String]
    }],
    concealment: [{
      technique: String,
      description: String
    }],
    detection: {
      method: String,
      source: String,
      date: Date
    }
  },
  perpetrators: [{
    personId: String,
    role: String,
    level: {
      type: String,
      enum: ['executive', 'management', 'employee', 'external', 'collaborator']
    },
    responsibilities: [String],
    access: [String],
    collusion: Boolean,
    knowledge: String
  }],
  victims: [{
    type: {
      type: String,
      enum: ['shareholders', 'employees', 'customers', 'suppliers', 'government', 'competitors', 'general-public', 'other']
    },
    count: Number,
    impact: String,
    losses: Number
  }],
  evidence: {
    financial: [{
      document: String,
      period: String,
      manipulation: String,
      amount: Number,
      significance: String
    }],
    communications: [{
      type: String,
      parties: [String],
      date: Date,
      content: String,
      significance: String
    }],
    documents: [{
      type: String,
      authenticity: Boolean,
      significance: String
    }],
    digital: [{
      type: String,
      location: String,
      extraction: String,
      significance: String
    }]
  },
  internalControls: {
    assessment: {
      overall: {
        type: String,
        enum: ['effective', 'partially-effective', 'ineffective']
      },
      weaknesses: [{
        area: String,
        deficiency: String,
        severity: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical']
        },
        exploitation: String
      }],
      strengths: [String]
    },
    override: [{
      control: String,
      method: String,
      perpetrator: String
    }],
    detection: {
      controls: [String],
      failures: [String],
      timeline: String
    }
  },
  compliance: {
    regulations: [String],
    violations: [{
      regulation: String,
      description: String,
      impact: String,
      penalty: String
    }],
    oversight: [{
      body: String,
      role: String,
      effectiveness: String,
      failure: String
    }]
  },
  investigation: {
    initiated: {
      type: Boolean,
      date: Date,
      trigger: String
    },
    type: {
      type: String,
      enum: ['internal', 'external', 'regulatory', 'whistleblower', 'media', 'audit'],
      required: true
    },
    scope: [String],
    methods: [String],
    findings: [String]
  },
  consequences: {
    legal: [{
      type: String,
      status: String,
      outcome: String
    }],
    financial: [{
      type: String,
      amount: Number,
      description: String
    }],
    operational: [{
      impact: String,
      severity: String,
      recovery: String
    }],
    reputational: [{
      stakeholder: String,
      impact: String,
      severity: String
    }]
  },
  chainHash: String,
  investigator: String,
  startDate: Date,
  discoveryDate: Date,
  resolutionDate: Date,
  status: {
    type: String,
    enum: ['investigating', 'evidence-gathering', 'analysis', 'legal-proceedings', 'resolved', 'closed'],
    default: 'investigating'
  }
}, { timestamps: true });

const RegulatoryComplianceSchema = new mongoose.Schema({
  complianceId: {
    type: String,
    required: true,
    unique: true
  },
  companyId: String,
  companyName: String,
  assessmentType: {
    type: String,
    enum: ['routine', 'risk-based', 'complaint-triggered', 'whistleblower', 'regulatory-action', 'merger-acquisition', 'new-regulation', 'internal-suspicion'],
    required: true
  },
  framework: {
    standards: [String],
    regulations: [String],
    jurisdiction: [String],
    industry: [String]
  },
  assessment: {
    rating: {
      type: String,
      enum: ['excellent', 'good', 'satisfactory', 'needs-improvement', 'poor', 'non-compliant'],
      required: true
    },
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    summary: String,
    keyFindings: [String]
  },
  compliance: {
    areas: [{
      area: String,
      status: {
        type: String,
        enum: ['compliant', 'partially-compliant', 'non-compliant', 'not-applicable']
      },
      score: Number,
      findings: [String],
      riskLevel: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      }
    }],
    controls: [{
      control: String,
      design: {
        type: String,
        enum: ['effective', 'partially-effective', 'ineffective']
      },
      operating: {
        type: String,
        enum: ['effective', 'partially-effective', 'ineffective']
      },
      testing: [{
        date: Date,
        result: String,
        sample: Number,
        exceptions: Number
      }]
    }]
  },
  violations: [{
    regulation: String,
    description: String,
    severity: {
      type: String,
      enum: ['minor', 'moderate', 'serious', 'severe']
    },
    impact: String,
    rootCause: String,
    penalty: String,
    status: String
  }],
  remediation: {
    actions: [{
      action: String,
      responsible: String,
      deadline: Date,
      status: {
        type: String,
        enum: ['planned', 'in-progress', 'completed', 'delayed', 'cancelled']
      },
      verification: String,
      effectiveness: String
    }],
    timeline: {
      start: Date,
      milestones: [{
        milestone: String,
        deadline: Date,
        status: String,
        completionDate: Date
      }],
      completion: Date
    },
    costs: {
      estimated: Number,
      actual: Number,
      categories: [{
        category: String,
        amount: Number
      }]
    }
  },
  monitoring: {
    ongoing: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annually']
    },
    controls: [String],
    reporting: [{
      recipient: String,
      frequency: String,
      format: String
    }]
  },
  governance: {
    board: {
      involvement: String,
      oversight: String,
      committees: [String]
    },
    management: {
      responsibility: String,
      accountability: String,
      reporting: String
    },
    culture: {
      tone: String,
      training: String,
      awareness: String
    }
  },
  chainHash: String,
  assessor: String,
  auditFirm: String,
  assessmentDate: Date,
  reportDate: Date,
  nextAssessment: Date
}, { timestamps: true });

const StakeholderEngagementSchema = new mongoose.Schema({
  engagementId: {
    type: String,
    required: true,
    unique: true
  },
  companyId: String,
  companyName: String,
  stakeholderType: {
    type: String,
    enum: ['investors', 'employees', 'customers', 'suppliers', 'regulators', 'communities', 'ngo', 'media', 'analysts', 'advisors', 'other'],
    required: true
  },
  engagementType: {
    type: String,
    enum: ['meeting', 'survey', 'interview', 'workshop', 'conference', 'report', 'direct-communication', 'grievance', 'complaint', 'feedback'],
    required: true
  },
  purpose: {
    type: String,
    required: true
  },
  participants: [{
    stakeholder: String,
    role: String,
    organization: String,
    representation: String
  }],
  topics: [{
    topic: String,
    importance: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    concerns: [String],
    expectations: [String]
  }],
  process: {
    preparation: [String],
    execution: [{
      activity: String,
      date: Date,
      outcome: String,
      challenges: [String]
    }],
    followUp: [{
      action: String,
      responsible: String,
      deadline: Date,
      status: String
    }]
  },
  outcomes: {
    commitments: [{
      commitment: String,
      responsible: String,
      timeline: String,
      status: {
        type: String,
        enum: ['planned', 'in-progress', 'completed', 'delayed', 'cancelled']
      },
      verification: String
    }],
    agreements: [{
      agreement: String,
      terms: String,
      parties: [String],
      status: String
    }],
    feedback: [{
      source: String,
      sentiment: {
        type: String,
        enum: ['positive', 'neutral', 'negative', 'mixed']
      },
      satisfaction: {
        type: String,
        enum: ['very-satisfied', 'satisfied', 'neutral', 'dissatisfied', 'very-dissatisfied']
      },
      comments: String
    }]
  },
  impact: {
    relationship: {
      strength: String,
      trust: String,
      collaboration: String
    },
    reputation: String,
    risk: {
      reduction: [String],
      management: [String]
    },
    opportunity: {
      identification: [String],
      realization: [String]
    }
  },
  documentation: {
    records: [{
      type: String,
      description: String,
      location: String,
      access: String
    }],
    minutes: [{
      meeting: String,
      date: Date,
      attendees: [String],
      keyPoints: [String],
      actions: [String]
    }],
    reports: [{
      report: String,
      date: Date,
      distribution: [String],
      feedback: String
    }]
  },
  chainHash: String,
  coordinator: String,
  participants: [String],
  startDate: Date,
  endDate: Date,
  status: {
    type: String,
    enum: ['planned', 'ongoing', 'completed', 'suspended', 'cancelled'],
    default: 'planned'
  }
}, { timestamps: true });

module.exports = {
  CorporateFraud: mongoose.model('CorporateFraud', CorporateFraudSchema),
  RegulatoryCompliance: mongoose.model('RegulatoryCompliance', RegulatoryComplianceSchema),
  StakeholderEngagement: mongoose.model('StakeholderEngagement', StakeholderEngagementSchema)
};