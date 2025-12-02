const mongoose = require('mongoose');

const JuvenileAssessmentSchema = new mongoose.Schema({
  assessmentId: {
    type: String,
    required: true,
    unique: true
  },
  juvenileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Juvenile',
    required: true
  },
  caseId: String,
  assessmentType: {
    type: String,
    enum: ['intake', 'social-history', 'psychological', 'educational', 'risk-needs', 'competency'],
    required: true
  },
  age: {
    type: Number,
    required: true,
    min: 0,
    max: 18
  },
  developmentalLevel: {
    cognitive: {
      type: String,
      enum: ['below-average', 'average', 'above-average']
    },
    social: {
      type: String,
      enum: ['below-average', 'average', 'above-average']
    },
    emotional: {
      type: String,
      enum: ['below-average', 'average', 'above-average']
    }
  },
  familySituation: {
    structure: {
      type: String,
      enum: ['two-parent', 'single-parent', 'step-family', 'foster-care', 'group-home', 'other']
    },
    dynamics: {
      type: String,
      enum: ['stable', 'moderately-stable', 'unstable', 'chaotic']
    },
    supervision: {
      type: String,
      enum: ['adequate', 'inadequate', 'negligent', 'abusive']
    },
    socioeconomicStatus: {
      type: String,
      enum: ['low', 'middle', 'high']
    }
  },
  education: {
    currentGrade: Number,
    attendance: {
      type: String,
      enum: ['excellent', 'good', 'poor', 'chronic-absentee']
    },
    performance: {
      type: String,
      enum: ['above-average', 'average', 'below-average', 'failing']
    },
    specialNeeds: [String],
    behavioralIssues: [String]
  },
  mentalHealth: {
    diagnosed: [{
      condition: String,
      diagnosisDate: Date,
      treatment: String,
      medication: [String]
    }],
    symptoms: [{
      symptom: String,
      severity: {
        type: String,
        enum: ['mild', 'moderate', 'severe']
      }
    }],
    riskFactors: [String],
    protectiveFactors: [String]
  },
  substanceUse: {
    substances: [{
      drug: String,
      ageFirstUse: Number,
      frequency: {
        type: String,
        enum: ['experimental', 'occasional', 'regular', 'daily']
      },
      severity: {
        type: String,
        enum: ['low', 'moderate', 'high']
      }
    }],
    treatment: {
      current: {
        type: Boolean,
        default: false
      },
      history: [{
        program: String,
        startDate: Date,
        endDate: Date,
        outcome: String
      }]
    }
  },
  peerInfluence: {
    gangAffiliation: [{
      gang: String,
      role: String,
      duration: String
    }],
    peerGroups: [{
      type: String,
      influence: {
        type: String,
        enum: ['positive', 'neutral', 'negative', 'very-negative']
      }
    }],
    socialSkills: {
      type: String,
      enum: ['poor', 'fair', 'good', 'excellent']
    }
  },
  riskAssessment: {
    recidivismRisk: {
      level: {
        type: String,
        enum: ['low', 'moderate', 'high']
      },
      score: Number,
      factors: [String]
    },
    needs: [{
      need: String,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    }],
    strengths: [String],
    recommendations: [{
      intervention: String,
      rationale: String,
      priority: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    }]
  },
  chainHash: String,
  assessor: String,
  dateCompleted: Date
}, { timestamps: true });

const DiversionProgramSchema = new mongoose.Schema({
  programId: {
    type: String,
    required: true,
    unique: true
  },
  juvenileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Juvenile',
    required: true
  },
  caseId: String,
  programType: {
    type: String,
    enum: ['restorative-justice', 'community-service', 'education', 'counseling', 'mentoring', 'substance-abuse', 'job-training'],
    required: true
  },
  programName: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in weeks
    required: true
  },
  requirements: [{
    requirement: String,
    type: {
      type: String,
      enum: ['educational', 'community-service', 'counseling', 'reporting', ' curfew', 'other']
    },
    target: String,
    deadline: Date
  }],
  progress: [{
    requirement: String,
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed', 'failed']
    },
    progress: Number, // percentage
    lastUpdate: Date,
    notes: String
  }],
  compliance: {
    overallScore: {
      type: Number,
      min: 0,
      max: 100
    },
    violations: [{
      violation: String,
      date: Date,
      severity: {
        type: String,
        enum: ['minor', 'moderate', 'major']
      },
      action: String
    }]
  },
  supervision: {
    officer: String,
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'bi-weekly', 'monthly']
    },
    lastContact: Date,
    nextCheckIn: Date
  },
  outcomes: {
    completionDate: Date,
    success: {
      type: Boolean,
      default: false
    },
    reasonForTermination: String,
    satisfactionScore: Number
  },
  chainHash: String,
  status: {
    type: String,
    enum: ['enrolled', 'active', 'suspended', 'completed', 'terminated'],
    default: 'enrolled'
  }
}, { timestamps: true });

const RehabilitationPlanSchema = new mongoose.Schema({
  planId: {
    type: String,
    required: true,
    unique: true
  },
  juvenileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Juvenile',
    required: true
  },
  caseId: String,
  planType: {
    type: String,
    enum: ['individual', 'group', 'family', 'intensive'],
    required: true
  },
  goals: [{
    goal: String,
    category: {
      type: String,
      enum: ['educational', 'behavioral', 'social', 'mental-health', 'substance-abuse', 'vocational', 'legal']
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    timeline: String,
    successMetrics: [String]
  }],
  interventions: [{
    intervention: {
      type: String,
      enum: ['individual-therapy', 'group-therapy', 'family-therapy', 'educational-support', 'vocational-training', 'mentoring', 'life-skills', 'medication'],
      required: true
    },
    frequency: String,
    duration: String,
    provider: String,
    cost: Number,
    startDate: Date,
    endDate: Date
  }],
  progress: [{
    goal: String,
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'achieved', 'partially-achieved', 'not-achieved']
    },
    lastReview: Date,
    notes: String,
    nextSteps: String
  }],
  familyInvolvement: {
    level: {
      type: String,
      enum: ['minimal', 'moderate', 'high']
    },
    interventions: [String],
    training: [String],
    support: [String]
  },
  educationPlan: {
    currentStatus: String,
    goals: [String],
    accommodations: [String],
    services: [String]
  },
  vocationalPlan: {
    interests: [String],
    skills: [String],
    trainingPrograms: [{
      program: String,
      status: {
        type: String,
        enum: ['recommended', 'enrolled', 'completed']
      },
      completionDate: Date
    }]
  },
  transitionPlanning: {
    independentLiving: {
      skills: [String],
      training: [String],
      timeline: String
    },
    aftercare: {
      services: [String],
      duration: String,
      provider: String
    }
  },
  chainHash: String,
  caseManager: String,
  lastReview: Date,
  nextReview: Date
}, { timestamps: true });

const JuvenileSchema = new mongoose.Schema({
  juvenileId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: String,
  caseNumber: String,
  personalInfo: {
    name: String,
    dateOfBirth: Date,
    age: {
      type: Number,
      min: 0,
      max: 18
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say']
    },
    ethnicity: String,
    nationality: String,
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      postalCode: String
    },
    contactInfo: {
      phone: String,
      email: String,
      emergencyContact: {
        name: String,
        phone: String,
        relationship: String
      }
    }
  },
  charges: [{
    offense: String,
    category: {
      type: String,
      enum: ['status-offense', 'misdemeanor', 'felony', 'violent', 'non-violent']
    },
    severity: {
      type: String,
      enum: ['minor', 'moderate', 'serious', 'serious']
    },
    date: Date,
    disposition: String,
    status: {
      type: String,
      enum: ['pending', 'adjudicated', 'dismissed', 'diversion']
    }
  }],
  priorRecord: [{
    caseNumber: String,
    date: Date,
    offense: String,
    outcome: String
  }],
  courtProceedings: [{
    hearingType: String,
    date: Date,
    outcome: String,
    orders: [String]
  }],
  assessments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JuvenileAssessment'
  }],
  diversionPrograms: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DiversionProgram'
  }],
  rehabilitationPlans: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RehabilitationPlan'
  }],
  placement: {
    currentStatus: {
      type: String,
      enum: ['home', 'detention', 'group-home', 'foster-care', 'treatment-facility', 'other']
    },
    facility: String,
    admissionDate: Date,
    projectedRelease: Date,
    conditions: [String]
  },
  rights: {
    competencyEvaluation: {
      required: {
        type: Boolean,
        default: false
      },
      date: Date,
      result: String,
      competencyLevel: String
    },
    guardian: {
      name: String,
      contact: String,
      relationship: String,
      rights: [String]
    }
  },
  chainHash: String,
  assignedWorker: String,
  jurisdiction: String,
  status: {
    type: String,
    enum: ['intake', 'pre-adjudication', 'adjudication', 'disposition', 'post-disposition', 'aftercare'],
    default: 'intake'
  }
}, { timestamps: true });

const Juvenile = mongoose.model('Juvenile', JuvenileSchema);
const JuvenileAssessment = mongoose.model('JuvenileAssessment', JuvenileAssessmentSchema);
const DiversionProgram = mongoose.model('DiversionProgram', DiversionProgramSchema);
const RehabilitationPlan = mongoose.model('RehabilitationPlan', RehabilitationPlanSchema);

module.exports = {
  Juvenile,
  JuvenileAssessment,
  DiversionProgram,
  RehabilitationPlan
};