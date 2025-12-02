const mongoose = require('mongoose');

const HumanRightsViolationSchema = new mongoose.Schema({
  violationId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HumanRightsCase',
    required: true
  },
  violationType: {
    type: String,
    enum: ['torture', 'unlawful-killing', 'enforced-disappearance', 'arbitrary-detention', 'freedom-of-expression', 'freedom-of-association', 'religious-freedom', 'ethnic-discrimination', 'gender-discrimination', 'sexual-orientation', 'due-process', 'fair-trial', 'extrajudicial-execution', 'forced-displacement', 'property-rights', 'economic-rights', 'cultural-rights', 'environmental-rights'],
    required: true
  },
  rightsViolated: [{
    right: String,
    source: {
      type: String,
      enum: ['universal-declaration', 'iccpr', 'icescr', 'icerd', 'cedaw', 'crc', 'crtpd', 'un-convention', 'regional-treaty', 'constitution', 'national-law']
    },
    articles: [String]
  }],
  perpetrator: {
    type: {
      type: String,
      enum: ['state-actor', 'non-state-actor', 'corporation', 'individual', 'group', 'organization'],
      required: true
    },
    identity: {
      name: String,
      aliases: [String],
      position: String,
      organization: String
    },
    capacity: {
      type: String,
      enum: ['official', 'unofficial', 'proxy', 'criminal', 'paramilitary', 'private']
    },
    jurisdiction: String
  },
  victim: {
    type: {
      type: String,
      enum: ['individual', 'group', 'community', 'collective'],
      required: true
    },
    identity: {
      personalInfo: {
        name: String,
        age: Number,
        gender: String,
        ethnicity: String,
        religion: String
      },
      vulnerableGroup: {
        type: String,
        enum: ['minor', 'woman', 'elderly', 'disabled', 'indigenous', 'refugee', 'migrant', 'lgbtq', 'religious-minority', 'political-dissident', 'journalist', 'human-rights-defender', 'trade-unionist', 'farmer', 'student']
      }
    },
    count: Number,
    anonymization: Boolean
  },
  incident: {
    date: Date,
    duration: String,
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      address: String,
      jurisdiction: String,
      facility: String
    },
    circumstances: String,
    context: String
  },
  methods: [{
    method: String,
    description: String,
    evidence: [String]
  }],
  evidence: {
    physical: [{
      type: String,
      description: String,
      chainOfCustody: String,
      integrity: Boolean
    }],
    testimonial: [{
      source: String,
      date: Date,
      content: String,
      credibility: String
    }],
    documentary: [{
      type: String,
      source: String,
      date: Date,
      authenticity: Boolean
    }],
    digital: [{
      type: String,
      source: String,
      verification: String
    }]
  },
  impact: {
    physical: {
      injuries: [String],
      disabilities: [String],
      medicalTreatment: String,
      recoveryTime: String
    },
    psychological: {
      conditions: [String],
      severity: {
        type: String,
        enum: ['mild', 'moderate', 'severe', 'life-changing']
      },
      treatment: String
    },
    social: {
      family: String,
      community: String,
      employment: String,
      reputation: String
    },
    economic: {
      immediate: Number,
      longTerm: Number,
      livelihood: String
    }
  },
  chainHash: String,
  reportedBy: String,
  verificationStatus: {
    type: String,
    enum: ['unverified', 'pending', 'verified', 'partially-verified', 'disputed'],
    default: 'unverified'
  },
  severityRating: {
    type: String,
    enum: ['minor', 'moderate', 'serious', 'grave', 'extremely-serious'],
    required: true
  }
}, { timestamps: true });

const RemedySchema = new mongoose.Schema({
  remedyId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HumanRightsCase',
    required: true
  },
  violationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HumanRightsViolation',
    required: true
  },
  remedyType: {
    type: String,
    enum: ['restitution', 'compensation', 'rehabilitation', 'satisfaction', 'guarantees-of-non-repetition', 'public-apology', 'memorial', 'investigation', 'prosecution', 'institutional-reform', 'legal-reform', 'policy-change', 'training', 'monitoring', 'reparation-program'],
    required: true
  },
  measures: [{
    measure: String,
    category: {
      type: String,
      enum: ['individual', 'collective', 'institutional', 'structural']
    },
    responsible: String,
    timeline: {
      start: Date,
      end: Date
    },
    status: {
      type: String,
      enum: ['planned', 'in-progress', 'completed', 'delayed', 'cancelled'],
      default: 'planned'
    },
    effectiveness: {
      type: String,
      enum: ['very-effective', 'effective', 'somewhat-effective', 'ineffective', 'counterproductive']
    }
  }],
  compensation: {
    financial: {
      amount: Number,
      currency: String,
      calculation: String,
      payment: String
    },
    nonMonetary: [{
      benefit: String,
      value: Number,
      description: String
    }],
    services: [{
      service: String,
      provider: String,
      duration: String,
      cost: Number
    }]
  },
  reparations: {
    victims: [{
      victimId: String,
      reparations: [String],
      satisfaction: {
        type: String,
        enum: ['very-satisfied', 'satisfied', 'somewhat-satisfied', 'dissatisfied', 'very-dissatisfied']
      }
    }],
    community: [{
      measure: String,
      beneficiaries: String,
      impact: String
    }]
  },
  institutional: {
    reforms: [{
      area: String,
      measure: String,
      implementation: String,
      monitoring: String
    }],
    accountability: [{
      officials: [String],
      disciplinary: String,
      criminal: String,
      administrative: String
    }],
    prevention: [{
      measure: String,
      effectiveness: String,
      sustainability: String
    }]
  },
  compliance: {
    monitoring: [{
      mechanism: String,
      frequency: String,
      findings: String
    }],
    indicators: [{
      indicator: String,
      target: String,
      actual: String,
      status: String
    }],
    challenges: [String],
    recommendations: [String]
  },
  chainHash: String,
  mandatedBy: String,
  implementationAuthority: String,
  startDate: Date,
  expectedCompletion: Date,
  actualCompletion: Date
}, { timestamps: true });

const InternationalReportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HumanRightsCase',
    required: true
  },
  mechanism: {
    type: {
      type: String,
      enum: ['un-treaty-body', 'un-special-procedure', 'uncommission-inquiry', 'regional-mechanism', 'national-human-rights-institution', 'ngo-report', 'victim-report', 'journalistic-inquiry'],
      required: true
    },
    specific: {
      name: String,
      mandate: String,
      procedure: String
    }
  },
  submission: {
    type: {
      type: String,
      enum: ['individual-complaint', 'collective-complaint', 'state-report', 'shadow-report', 'information-submission', 'urgent-action', 'general-comment', 'periodic-report'],
      required: true
    },
    dateSubmitted: Date,
    status: {
      type: String,
      enum: ['submitted', 'under-review', 'registered', 'admissible', 'inadmissible', 'under-consideration', 'closed', 'settled']
    },
    deadline: Date
  },
  response: {
    governmentResponse: {
      received: {
        type: Boolean,
        default: false
      },
      date: Date,
      content: String,
      compliance: String
    },
    statePosition: String,
    observations: [String]
  },
  outcome: {
    type: {
      type: String,
      enum: ['decision', 'opinion', 'finding', 'recommendation', 'urgent-action', 'friendly-settlement', 'monetary-award', 'non-monetary-measure', 'dismissal', 'withdrawal']
    },
    date: Date,
    content: String,
    binding: Boolean,
    compliance: {
      status: {
        type: String,
        enum: ['not-implemented', 'partial', 'implemented', 'not-applicable']
      },
      date: Date,
      description: String
    }
  },
  followUp: [{
    action: String,
    date: Date,
    responsible: String,
    status: String
  }],
  impact: {
    awareness: String,
    advocacy: String,
    policy: String,
    accountability: String
  },
  chainHash: String,
  submittedBy: String,
  representative: String,
  lastUpdate: Date
}, { timestamps: true });

const HumanRightsCaseSchema = new mongoose.Schema({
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
  situation: {
    type: {
      type: String,
      enum: ['ongoing', 'historical', 'systemic', 'individual', 'collective'],
      required: true
    },
    context: String,
    timeframe: {
      start: Date,
      end: Date
    }
  },
  location: {
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    country: String,
    region: String,
    specificLocation: String,
    jurisdiction: String
  },
  violations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HumanRightsViolation'
  }],
  remedies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Remedy'
  }],
  international: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InternationalReport'
  }],
  advocates: [{
    name: String,
    organization: String,
    role: {
      type: String,
      enum: ['victim-representative', 'lawyer', 'ngo-advocate', 'family-member', 'community-leader', 'journalist', 'researcher']
    },
    contact: String,
    status: String
  }],
  documentation: {
    reports: [{
      type: String,
      author: String,
      date: Date,
      access: String,
      classification: String
    }],
    testimonies: [{
      type: String,
      date: Date,
      confidentiality: String,
      verification: String
    }],
    media: [{
      type: String,
      source: String,
      date: Date,
      authenticity: String
    }],
    official: [{
      type: String,
      authority: String,
      date: Date,
      accessibility: String
    }]
  },
  legal: {
    domestic: {
      filed: {
        type: Boolean,
        default: false
      },
      status: String,
      outcome: String,
      courts: [String]
    },
    international: {
      filed: {
        type: Boolean,
        default: false
      },
      status: String,
      outcome: String,
      mechanisms: [String]
    }
  },
  accountability: {
    investigations: [{
      authority: String,
      type: String,
      status: String,
      findings: String,
      actions: String
    }],
    prosecutions: [{
      authority: String,
      charges: [String],
      status: String,
      outcome: String
    }],
    reparations: [{
      program: String,
      beneficiaries: Number,
      status: String,
      effectiveness: String
    }]
  },
  advocacy: {
    campaigns: [{
      name: String,
      type: String,
      participants: Number,
      impact: String
    }],
    solidarity: [{
      group: String,
      type: String,
      activities: [String],
      impact: String
    }]
  },
  monitoring: {
    observatories: [String],
    journalists: [String],
    researchers: [String],
    lastVisit: Date
  },
  chainHash: String,
  assignedOfficer: String,
  status: {
    type: String,
    enum: ['active', 'under-investigation', 'reported', 'in-litigation', 'resolved', 'closed'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  }
}, { timestamps: true });

const HumanRightsViolation = mongoose.model('HumanRightsViolation', HumanRightsViolationSchema);
const Remedy = mongoose.model('Remedy', RemedySchema);
const InternationalReport = mongoose.model('InternationalReport', InternationalReportSchema);
const HumanRightsCase = mongoose.model('HumanRightsCase', HumanRightsCaseSchema);

module.exports = {
  HumanRightsViolation,
  Remedy,
  InternationalReport,
  HumanRightsCase
};