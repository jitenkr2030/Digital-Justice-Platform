const mongoose = require('mongoose');

const EnvironmentalImpactSchema = new mongoose.Schema({
  impactId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EnvironmentalCrimeCase',
    required: true
  },
  impactType: {
    type: String,
    enum: ['water-pollution', 'air-pollution', 'soil-contamination', 'noise-pollution', 'habitat-destruction', 'species-endangerment', 'waste-violation'],
    required: true
  },
  severity: {
    type: String,
    enum: ['minor', 'moderate', 'major', 'severe'],
    required: true
  },
  affectedArea: {
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      address: String,
      boundaries: [String]
    },
    size: {
      measurement: Number,
      unit: {
        type: String,
        enum: ['sqm', 'sqkm', 'hectares', 'acres']
      }
    },
    characteristics: [String]
  },
  pollution: {
    source: {
      type: String,
      enum: ['industrial', 'agricultural', 'municipal', 'natural', 'accidental'],
      required: true
    },
    pollutants: [{
      pollutant: String,
      concentration: Number,
      unit: String,
      guideline: Number,
      exceedance: Number // times above guidelines
    }],
    measurableEffects: [{
      effect: String,
      measurement: Number,
      unit: String
    }]
  },
  ecosystem: {
    habitat: {
      type: String,
      enum: ['forest', 'wetland', 'grassland', 'marine', 'freshwater', 'urban', 'rural'],
      required: true
    },
    biodiversity: {
      species: [{
        species: String,
        status: {
          type: String,
          enum: ['thriving', 'threatened', 'endangered', 'critically-endangered', 'extinct']
        },
        populationChange: String
      }],
      ecosystemFunctions: [String]
    },
    services: [String] // services lost due to impact
  },
  humanImpact: {
    health: [{
      affected: String,
      healthEffect: String,
      severity: {
        type: String,
        enum: ['minor', 'moderate', 'severe', 'fatal']
      },
      caseCount: Number
    }],
    economic: [{
      sector: String,
      impact: String,
      estimatedCost: Number
    }],
    social: [{
      community: String,
      impact: String,
      severity: {
        type: String,
        enum: ['minor', 'moderate', 'severe']
      }
    }]
  },
  remediation: {
    status: {
      type: String,
      enum: ['planned', 'in-progress', 'completed', 'insufficient'],
      default: 'planned'
    },
    methods: [String],
    costs: {
      estimated: Number,
      actual: Number
    },
    effectiveness: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor', 'no-improvement']
    }
  },
  chainHash: String,
  assessedBy: String,
  assessmentDate: Date
}, { timestamps: true });

const WildlifeCrimeSchema = new mongoose.Schema({
  wildlifeId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EnvironmentalCrimeCase',
    required: true
  },
  species: {
    scientific: String,
    common: String,
    conservationStatus: {
      type: String,
      enum: ['least-concern', 'near-threatened', 'vulnerable', 'endangered', 'critically-endangered', 'extinct-in-wild']
    },
    protection: {
      international: [String], // CITES Appendix levels
      national: String,
      regional: [String]
    }
  },
  crimeType: {
    type: String,
    enum: ['poaching', 'illegal-trade', 'habitat-destruction', 'hunting', 'capture', 'transport', 'possession', 'trafficking'],
    required: true
  },
  incident: {
    date: Date,
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      description: String,
      jurisdiction: String
    },
    method: String,
    equipment: [String]
  },
  evidence: {
    bodyParts: [{
      part: String,
      quantity: Number,
      weight: Number,
      estimatedValue: Number
    }],
    liveAnimals: [{
      count: Number,
      age: String,
      gender: [String],
      health: String
    }],
    products: [{
      product: String,
      quantity: Number,
      estimatedValue: Number
    }],
    documentation: [{
      type: String,
      description: String
    }]
  },
  trafficking: {
    routes: [{
      from: String,
      to: String,
      method: String,
      distance: Number
    }],
    networks: [{
      role: String,
      status: String,
      connections: [String]
    }],
    market: {
      destination: String,
      estimatedPrice: Number,
      buyers: [String]
    }
  },
  conservation: {
    impact: {
      populationEffect: String,
      geneticDiversity: String,
      habitatDisruption: String
    },
    conservationValue: Number,
    recoveryPotential: {
      type: String,
      enum: ['high', 'medium', 'low', 'none']
    }
  },
  chainHash: String,
  investigatedBy: String,
  caseStatus: String
}, { timestamps: true });

const EnvironmentalRemediationSchema = new mongoose.Schema({
  remediationId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EnvironmentalCrimeCase',
    required: true
  },
  remediationType: {
    type: String,
    enum: ['cleanup', 'restoration', 'mitigation', 'prevention', 'monitoring'],
    required: true
  },
  approach: {
    type: String,
    enum: ['in-situ', 'ex-situ', 'natural-attenuation', 'engineered'],
    required: true
  },
  phases: [{
    phase: {
      type: String,
      enum: ['assessment', 'planning', 'implementation', 'monitoring', 'completion'],
      required: true
    },
    status: {
      type: String,
      enum: ['planned', 'in-progress', 'completed', 'delayed', 'cancelled'],
      default: 'planned'
    },
    startDate: Date,
    endDate: Date,
    duration: Number, // in days
    tasks: [{
      task: String,
      description: String,
      responsible: String,
      deadline: Date,
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed', 'delayed']
      },
      progress: Number // percentage
    }],
    milestones: [{
      milestone: String,
      deadline: Date,
      status: String,
      completedDate: Date
    }]
  }],
  technologies: [{
    technology: String,
    purpose: String,
    effectiveness: String,
    cost: Number
  }],
  monitoring: {
    parameters: [String],
    frequency: String,
    duration: Number, // in months
    locations: [{
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      description: String
    }],
    results: [{
      date: Date,
      parameter: String,
      value: Number,
      unit: String,
      trend: {
        type: String,
        enum: ['improving', 'stable', 'degrading', 'unknown']
      }
    }]
  },
  costs: {
    estimated: {
      total: Number,
      breakdown: [{
        category: String,
        amount: Number
      }]
    },
    actual: {
      total: Number,
      breakdown: [{
        category: String,
        amount: Number
      }]
    },
    funding: [{
      source: String,
      amount: Number,
      type: {
        type: String,
        enum: ['court-ordered', 'voluntary', 'government', 'insurance', 'other']
      }
    }]
  },
  outcomes: {
    complianceStatus: {
      type: String,
      enum: ['compliant', 'non-compliant', 'partially-compliant']
    },
    environmentalImprovement: String,
    effectivenessRating: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor']
    },
    remainingIssues: [String]
  },
  chainHash: String,
  contractor: String,
  supervisor: String,
  startDate: Date,
  expectedCompletion: Date,
  actualCompletion: Date
}, { timestamps: true });

const EnvironmentalCrimeCaseSchema = new mongoose.Schema({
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
  category: {
    type: String,
    enum: ['pollution', 'wildlife', 'deforestation', 'illegal-mining', 'hazardous-waste', 'protected-areas', 'climate', 'other'],
    required: true
  },
  violation: {
    type: String,
    enum: ['civil', 'criminal', 'administrative'],
    required: true
  },
  severity: {
    type: String,
    enum: ['minor', 'moderate', 'major', 'severe', 'catastrophic'],
    required: true
  },
  status: {
    type: String,
    enum: ['investigating', 'pending-trial', 'in-trial', 'closed', 'appealed', 'settled'],
    default: 'investigating'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  location: {
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    address: String,
    jurisdiction: {
      country: String,
      region: String,
      localAuthority: String
    },
    protectedArea: {
      type: String,
      designation: String,
      level: {
        type: String,
        enum: ['international', 'national', 'regional', 'local']
      }
    }
  },
  offenders: [{
    type: {
      type: String,
      enum: ['individual', 'company', 'organization', 'government']
    },
    name: String,
    identifier: String,
    role: {
      type: String,
      enum: ['primary', 'secondary', 'facilitator', 'bystander']
    },
    liability: String
  }],
  violations: [{
    regulation: String,
    description: String,
    maximumPenalty: String,
    actualPenalty: String
  }],
  environmentalImpacts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EnvironmentalImpact'
  }],
  wildlifeCrimes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WildlifeCrime'
  }],
  remediation: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EnvironmentalRemediation'
  }],
  compliance: {
    permits: [{
      permit: String,
      status: String,
      issued: Date,
      expiry: Date
    }],
    inspections: [{
      date: Date,
      inspector: String,
      findings: String,
      violations: [String]
    }],
    warnings: [{
      date: Date,
      authority: String,
      violation: String,
      deadline: Date,
      status: String
    }]
  },
  enforcement: {
    action: {
      type: String,
      enum: ['investigation', 'notice', 'prosecution', 'settlement', 'fine', 'closure']
    },
    authorities: [{
      agency: String,
      role: String,
      contact: String
    }],
    courtProceedings: [{
      hearing: String,
      date: Date,
      outcome: String
    }]
  },
  chainHash: String,
  assignedOfficer: String,
  jurisdiction: String
}, { timestamps: true });

const EnvironmentalImpact = mongoose.model('EnvironmentalImpact', EnvironmentalImpactSchema);
const WildlifeCrime = mongoose.model('WildlifeCrime', WildlifeCrimeSchema);
const EnvironmentalRemediation = mongoose.model('EnvironmentalRemediation', EnvironmentalRemediationSchema);
const EnvironmentalCrimeCase = mongoose.model('EnvironmentalCrimeCase', EnvironmentalCrimeCaseSchema);

module.exports = {
  EnvironmentalImpact,
  WildlifeCrime,
  EnvironmentalRemediation,
  EnvironmentalCrimeCase
};