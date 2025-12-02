const mongoose = require('mongoose');

const IntellectualPropertySchema = new mongoose.Schema({
  ipId: {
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
  ipType: {
    type: String,
    enum: ['patent', 'trademark', 'copyright', 'trade-secret', 'industrial-design', 'geographical-indication', 'plant-variety', 'domain-name'],
    required: true
  },
  status: {
    type: String,
    enum: ['filed', 'under-examination', 'granted', 'registered', 'expired', 'rejected', 'opposed', 'cancelled', 'assigned', 'licensed'],
    default: 'filed'
  },
  parties: {
    owner: {
      type: {
        type: String,
        enum: ['individual', 'company', 'organization', 'institution'],
        required: true
      },
      name: String,
      identifier: String,
      address: {
        street: String,
        city: String,
        country: String,
        zip: String
      }
    },
    applicant: {
      type: {
        type: String,
        enum: ['individual', 'company', 'organization', 'institution']
      },
      name: String,
      identifier: String
    },
    licensee: {
      type: {
        type: String,
        enum: ['exclusive', 'non-exclusive', 'sole']
      },
      party: String,
      territory: [String],
      field: String
    }
  },
  registration: {
    applicationNumber: String,
    filingDate: Date,
    priorityDate: Date,
    grantDate: Date,
    expiryDate: Date,
    jurisdiction: [String],
    classification: [String],
    status: String
  },
  details: {
    description: String,
    technical: String,
    claims: [String],
    abstract: String,
    drawings: [String],
    specimens: [String]
  },
  portfolio: {
    family: String,
    related: [String],
    counterparts: [{
      jurisdiction: String,
      applicationNumber: String,
      status: String,
      date: Date
    }],
    continuation: [{
      applicationNumber: String,
      relationship: String,
      status: String
    }]
  },
  licensing: {
    terms: [{
      term: String,
      condition: String,
      territory: [String],
      field: String,
      duration: String
    }],
    fees: [{
      type: String,
      amount: Number,
      currency: String,
      structure: String
    }],
    obligations: [String],
    restrictions: [String]
  },
  enforcement: {
    monitoring: {
      active: {
        type: Boolean,
        default: false
      },
      scope: [String],
      frequency: String,
      methods: [String]
    },
    infringement: [{
      infringementId: String,
      type: {
        type: String,
        enum: ['direct', 'indirect', 'contributory', 'inducement']
      },
      description: String,
      evidence: [String],
      jurisdiction: String,
      status: String,
      action: String
    }]
  },
  valuation: {
    method: String,
    value: Number,
    currency: String,
    date: Date,
    assessor: String,
    factors: [String]
  },
  chainHash: String,
  assignedAttorney: String,
  agent: String,
  lastReview: Date,
  nextAction: String
}, { timestamps: true });

const IPDisputeSchema = new mongoose.Schema({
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
  disputeType: {
    type: String,
    enum: ['infringement', 'validity', 'ownership', 'licensing', 'assignment', 'enforcement', 'opposition', 'cancellation', 'appeal'],
    required: true
  },
  subject: {
    ipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'IntellectualProperty',
      required: true
    },
    type: {
      type: String,
      enum: ['patent', 'trademark', 'copyright', 'trade-secret', 'industrial-design', 'other'],
      required: true
    },
    description: String
  },
  parties: {
    claimant: {
      type: {
        type: String,
        enum: ['owner', 'licensee', 'exclusive-licensee', 'assignee'],
        required: true
      },
      party: String,
      representation: String
    },
    respondent: {
      type: {
        type: String,
        enum: ['alleged-infringer', 'patent-holder', 'trademark-holder', 'copyright-holder', 'licensee', 'assignee'],
        required: true
      },
      party: String,
      representation: String
    }
  },
  grounds: {
    infringement: [{
      claim: String,
      evidence: [String],
      damages: Number,
      jurisdiction: String
    }],
    validity: [{
      ground: {
        type: String,
        enum: ['novelty', 'inventive-step', 'industrial-applicability', 'clarity', 'sufficiency', 'added-matter', 'support', 'unity']
      },
      argument: String,
      evidence: [String]
    }],
    ownership: [{
      ground: String,
      argument: String,
      evidence: [String]
    }],
    licensing: [{
      issue: String,
      breach: String,
      remedy: String
    }]
  },
  evidence: {
    documents: [{
      type: String,
      description: String,
      date: Date,
      relevance: String,
      authenticity: Boolean
    }],
    expert: [{
      expert: String,
      qualification: String,
      opinion: String,
      date: Date
    }],
    technical: [{
      analysis: String,
      methodology: String,
      findings: String,
      conclusion: String
    }],
    witness: [{
      witness: String,
      testimony: String,
      date: Date,
      credibility: String
    }]
  },
  proceedings: {
    type: {
      type: String,
      enum: ['administrative', 'judicial', 'arbitration', 'mediation', 'opposition', 'review'],
      required: true
    },
    forum: String,
    caseNumber: String,
    jurisdiction: String,
    rules: String
  },
  timeline: {
    filed: Date,
    responses: [{
      date: Date,
      party: String,
      type: String
    }],
    hearings: [{
      date: Date,
      type: String,
      outcome: String
    }],
    deadlines: [{
      deadline: Date,
      party: String,
      requirement: String,
      status: String
    }]
  },
  resolution: {
    outcome: String,
    decision: {
      date: Date,
      decision: String,
      reasoning: String,
      orders: [String]
    },
    settlement: {
      negotiated: Boolean,
      terms: String,
      confidentiality: Boolean,
      approval: String
    },
    appeal: {
      filed: Boolean,
      forum: String,
      status: String,
      outcome: String
    }
  },
  damages: {
    claimed: Number,
    awarded: Number,
    type: {
      type: String,
      enum: ['actual', 'statutory', 'enhanced', 'reasonable-royalty', 'lost-profits']
    },
    calculation: String,
    enforcement: String
  },
  chainHash: String,
  leadCounsel: {
    claimant: String,
    respondent: String
  },
  assignedOfficer: String,
  startDate: Date,
  expectedResolution: Date,
  actualResolution: Date,
  status: {
    type: String,
    enum: ['filed', 'pleadings', 'discovery', 'hearing', 'decision', 'appeal', 'settlement', 'closed'],
    default: 'filed'
  }
}, { timestamps: true });

const PatentOppositionSchema = new mongoose.Schema({
  oppositionId: {
    type: String,
    required: true,
    unique: true
  },
  caseNumber: {
    type: String,
    required: true,
    unique: true
  },
  patent: {
    patentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'IntellectualProperty',
      required: true
    },
    applicationNumber: String,
    title: String,
    applicant: String,
    filingDate: Date
  },
  opponent: {
    type: {
      type: String,
      enum: ['patent-holder', 'licensee', 'competitor', 'interested-party', 'general-public'],
      required: true
    },
    party: String,
    representation: String,
    standing: String
  },
  grounds: {
    invalidity: [{
      ground: {
        type: String,
        enum: ['lack-of-novelty', 'lack-of-inventive-step', 'lack-of-industrial-applicability', 'insufficient-disclosure', 'added-matter', 'unallowable-claims'],
        required: true
      },
      argument: String,
      evidence: [String],
      priorArt: [{
        citation: String,
        relevance: String,
        date: Date
      }]
    }],
    nonPatentability: [{
      ground: {
        type: String,
        enum: ['scientific-theory', 'mathematical-method', 'aesthetic-creation', 'scheme', 'presentation', 'computer-program', 'diagnostic-method', 'treatment-method']
      },
      argument: String,
      evidence: [String]
    }]
  },
  examination: {
    reexamination: {
      requested: Boolean,
      reason: String,
      scope: String
    },
    amendment: [{
      claim: String,
      original: String,
      amended: String,
      justification: String
    }],
    arguments: [{
      submission: String,
      date: Date,
      type: String,
      response: String
    }]
  },
  proceedings: {
    examination: {
      type: {
        type: String,
        enum: ['ex-parte', 'inter-partes', 'supplemental', 'new]
      },
      office: String,
      examiner: String,
      status: String
    },
    timeline: {
      filed: Date,
      examination: {
        start: Date,
        end: Date
      },
      decision: {
        date: Date,
        outcome: String
      }
    }
  },
  outcome: {
    decision: {
      outcome: String,
      reasoning: String,
      grounds: [String],
      orders: [String]
    },
    patent: {
      status: {
        type: String,
        enum: ['maintained', 'amended', 'revoked', 'surrendered']
      },
      changes: [String]
    },
    costs: {
      opponent: Number,
      patentHolder: Number,
      total: Number
    }
  },
  appeal: {
    filed: Boolean,
    forum: String,
    grounds: [String],
    status: String,
    outcome: String
  },
  chainHash: String,
  examiner: String,
  representation: {
    opponent: String,
    patentHolder: String
  },
  startDate: Date,
  decisionDate: Date,
  status: {
    type: String,
    enum: ['pending', 'examination', 'decision', 'appeal', 'closed'],
    default: 'pending'
  }
}, { timestamps: true });

const TradeSecretSchema = new mongoose.Schema({
  secretId: {
    type: String,
    required: true,
    unique: true
  },
  caseNumber: String,
  title: {
    type: String,
    required: true
  },
  secretType: {
    type: String,
    enum: ['formula', 'pattern', 'compilation', 'program', 'process', 'method', 'technique', 'device', 'data', 'customer-information'],
    required: true
  },
  protection: {
    confidentiality: {
      measures: [String],
      employees: [String],
      contractors: [String],
      agreements: [String]
    },
    access: {
      level: [String],
      controls: [String],
      monitoring: String,
      audit: String
    }
  },
  value: {
    economic: {
      value: Number,
      currency: String,
      assessment: String,
      date: Date
    },
    competitive: {
      advantage: String,
      market: String,
      competitors: [String]
    }
  },
  misappropriation: {
    alleged: {
      type: Boolean,
      default: false
    },
    parties: [{
      type: String,
      party: String,
      relationship: String,
      knowledge: String
    }],
    acquisition: {
      method: String,
      means: [String],
      knowledge: String
    },
    disclosure: {
      parties: [String],
      unauthorized: Boolean,
      damages: Number
    },
    use: {
      unauthorized: Boolean,
      purposes: [String],
      benefits: Number
    }
  },
  litigation: {
    filed: {
      type: Boolean,
      default: false
    },
    case: {
      number: String,
      jurisdiction: String,
      status: String
    },
    relief: [{
      type: String,
      granted: Boolean,
      terms: String
    }]
  },
  remedies: {
    injunctive: {
      available: Boolean,
      terms: String,
      duration: String
    },
    damages: {
      actual: Number,
      exemplary: Number,
      calculation: String
    }
  },
  chainHash: String,
  owner: String,
  protectionOfficer: String,
  lastReview: Date,
  status: {
    type: String,
    enum: ['active', 'compromised', 'lost', 'protected', 'litigated'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = {
  IntellectualProperty: mongoose.model('IntellectualProperty', IntellectualPropertySchema),
  IPDispute: mongoose.model('IPDispute', IPDisputeSchema),
  PatentOpposition: mongoose.model('PatentOpposition', PatentOppositionSchema),
  TradeSecret: mongoose.model('TradeSecret', TradeSecretSchema)
};