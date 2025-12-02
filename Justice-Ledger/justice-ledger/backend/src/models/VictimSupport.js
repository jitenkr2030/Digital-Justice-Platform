const mongoose = require('mongoose');

const TraumaAssessmentSchema = new mongoose.Schema({
  assessmentId: {
    type: String,
    required: true,
    unique: true
  },
  victimId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Victim',
    required: true
  },
  caseId: String,
  assessmentType: {
    type: String,
    enum: ['initial', 'ongoing', 'post-trial', 'pre-sentencing'],
    required: true
  },
  traumaScore: {
    type: Number,
    min: 0,
    max: 10,
    required: true
  },
  symptoms: {
    emotional: [{
      symptom: String,
      severity: {
        type: String,
        enum: ['none', 'mild', 'moderate', 'severe']
      },
      frequency: {
        type: String,
        enum: ['never', 'rarely', 'sometimes', 'often', 'always']
      }
    }],
    physical: [{
      symptom: String,
      severity: {
        type: String,
        enum: ['none', 'mild', 'moderate', 'severe']
      },
      frequency: {
        type: String,
        enum: ['never', 'rarely', 'sometimes', 'often', 'always']
      }
    }],
    cognitive: [{
      symptom: String,
      severity: {
        type: String,
        enum: ['none', 'mild', 'moderate', 'severe']
      },
      frequency: {
        type: String,
        enum: ['never', 'rarely', 'sometimes', 'often', 'always']
      }
    }],
    behavioral: [{
      symptom: String,
      severity: {
        type: String,
        enum: ['none', 'mild', 'moderate', 'severe']
      },
      frequency: {
        type: String,
        enum: ['never', 'rarely', 'sometimes', 'often', 'always']
      }
    }]
  },
  riskFactors: [{
    factor: String,
    level: {
      type: String,
      enum: ['low', 'medium', 'high']
    }
  }],
  protectiveFactors: [{
    factor: String,
    strength: {
      type: String,
      enum: ['weak', 'moderate', 'strong']
    }
  }],
  recommendations: [{
    type: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent']
    },
    provider: String,
    timeline: String
  }],
  assessor: {
    type: String,
    required: true
  },
  chainHash: String
}, { timestamps: true });

const WitnessProtectionSchema = new mongoose.Schema({
  protectionId: {
    type: String,
    required: true,
    unique: true
  },
  victimId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Victim',
    required: true
  },
  caseId: String,
  protectionLevel: {
    type: String,
    enum: ['basic', 'enhanced', 'maximum', 'emergency'],
    required: true
  },
  threats: [{
    source: String,
    type: {
      type: String,
      enum: ['verbal', 'physical', 'digital', 'intimidation', 'harassment']
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    timestamp: Date,
    status: {
      type: String,
      enum: ['active', 'resolved', 'escalated']
    }
  }],
  measures: [{
    type: {
      type: String,
      enum: ['relocation', 'identity-change', 'security-detail', 'surveillance', 'communication-security'],
      required: true
    },
    description: String,
    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'suspended'],
      default: 'pending'
    },
    startDate: Date,
    endDate: Date
  }],
  currentLocation: {
    address: String,
    city: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    lastVerified: Date
  },
  newIdentity: {
    legalName: String,
    dateOfBirth: Date,
    socialSecurity: String,
    driverLicense: String,
    passport: String,
    bankAccounts: [String]
  },
  contacts: [{
    name: String,
    relationship: String,
    phone: String,
    email: String,
    authorized: Boolean,
    lastContact: Date
  }],
  monitoring: {
    active: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['continuous', 'hourly', 'daily', 'weekly']
    },
    lastCheck: Date,
    anomalies: [{
      timestamp: Date,
      description: String,
      action: String
    }]
  },
  chainHash: String,
  assignedOfficer: String,
  status: {
    type: String,
    enum: ['enrolled', 'active', 'suspended', 'closed'],
    default: 'enrolled'
  }
}, { timestamps: true });

const CrisisInterventionSchema = new mongoose.Schema({
  interventionId: {
    type: String,
    required: true,
    unique: true
  },
  victimId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Victim',
    required: true
  },
  caseId: String,
  crisisType: {
    type: String,
    enum: ['suicide-ideation', 'panic-attack', 'flashback', 'anger-outburst', 'dissociation', 'self-harm', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['mild', 'moderate', 'severe', 'emergency'],
    required: true
  },
  triggers: [String],
  symptoms: [String],
  interventions: [{
    technique: String,
    duration: Number, // in minutes
    effectiveness: {
      type: String,
      enum: ['not-effective', 'somewhat-effective', 'effective', 'very-effective']
    },
    notes: String
  }],
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    prescribedBy: String,
    prescribedDate: Date
  }],
  referrals: [{
    service: String,
    provider: String,
    contact: String,
    appointmentDate: Date,
    status: String
  }],
  followUp: [{
    date: Date,
    type: {
      type: String,
      enum: ['phone', 'in-person', 'text', 'email']
    },
    duration: Number,
    notes: String,
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high']
    }
  }],
  chainHash: String,
  handledBy: String,
  outcome: String
}, { timestamps: true });

const VictimSchema = new mongoose.Schema({
  victimId: {
    type: String,
    required: true,
    unique: true
  },
  personalInfo: {
    name: String,
    dateOfBirth: Date,
    age: Number,
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say']
    },
    ethnicity: String,
    nationality: String,
    languages: [String],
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
  legalInfo: {
    caseId: String,
    caseNumber: String,
    charges: [String],
    defendant: String,
    relationship: {
      type: String,
      enum: ['stranger', 'acquaintance', 'friend', 'family-member', 'romantic-partner', 'current-former-partner', 'authority-figure', 'other']
    }
  },
  traumaHistory: {
    previousTrauma: [{
      type: String,
      year: Number,
      description: String
    }],
    mentalHealthHistory: [{
      condition: String,
      diagnosisDate: Date,
      treatment: String,
      currentStatus: String
    }],
    substanceUse: [{
      substance: String,
      frequency: String,
      startDate: Date,
      endDate: Date
    }]
  },
  supportNeeds: {
    counseling: {
      required: {
        type: Boolean,
        default: false
      },
      type: {
        type: String,
        enum: ['individual', 'group', 'family', 'couples']
      },
      frequency: String,
      preferences: [String]
    },
    medical: {
      required: {
        type: Boolean,
        default: false
      },
      services: [String],
      insurance: {
        provider: String,
        policyNumber: String
      }
    },
    legal: {
      required: {
        type: Boolean,
        default: false
      },
      services: [String],
      attorney: String
    },
    financial: {
      required: {
        type: Boolean,
        default: false
      },
      assistanceType: [String],
      urgency: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    },
    housing: {
      required: {
        type: Boolean,
        default: false
      },
      currentStatus: {
        type: String,
        enum: ['stable', 'unstable', 'homeless', 'temporary', 'unsafe']
      },
      assistance: [String]
    },
    employment: {
      required: {
        type: Boolean,
        default: false
      },
      status: {
        type: String,
        enum: ['employed', 'unemployed', 'student', 'retired', 'disabled', 'homemaker']
      },
      assistance: [String]
    }
  },
  assessments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TraumaAssessment'
  }],
  protection: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WitnessProtection'
  }],
  interventions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CrisisIntervention'
  }],
  services: [{
    serviceType: String,
    provider: String,
    startDate: Date,
    endDate: Date,
    status: String,
    notes: String
  }],
  chainHash: String,
  assignedCounselor: String,
  status: {
    type: String,
    enum: ['active', 'inactive', 'closed', 'transferred'],
    default: 'active'
  }
}, { timestamps: true });

const Victim = mongoose.model('Victim', VictimSchema);
const TraumaAssessment = mongoose.model('TraumaAssessment', TraumaAssessmentSchema);
const WitnessProtection = mongoose.model('WitnessProtection', WitnessProtectionSchema);
const CrisisIntervention = mongoose.model('CrisisIntervention', CrisisInterventionSchema);

module.exports = {
  Victim,
  TraumaAssessment,
  WitnessProtection,
  CrisisIntervention
};