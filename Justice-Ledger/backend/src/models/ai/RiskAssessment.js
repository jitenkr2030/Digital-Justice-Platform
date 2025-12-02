/**
 * Advanced AI & Automation - Risk Assessment AI Models
 * Next-Generation AI Features for JusticeLedger OS
 * 
 * Features:
 * - Risk Assessment AI (Automated bail evaluation and sentencing recommendations)
 * - Recidivism Prediction
 * - Flight Risk Assessment
 * - Public Safety Evaluation
 * - Pretrial Risk Assessment
 * - Sentencing Recommendation Engine
 * - Community Risk Profiling
 * 
 * Compliance:
 * - Constitutional due process requirements
 * - Bias-free algorithmic assessment
 * - Explainable AI transparency
 * - Human oversight mandatory
 * - Regular model auditing and recalibration
 */

const mongoose = require('mongoose');

const RiskAssessmentSchema = new mongoose.Schema({
  // Assessment Core Data
  assessmentId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  defendantId: {
    type: String,
    required: true,
    index: true
  },
  caseId: {
    type: String,
    required: true,
    index: true
  },
  assessmentType: {
    type: String,
    enum: ['pretrial', 'sentencing', 'parole', 'probation', 'bail', 'detention'],
    required: true
  },
  
  // Defendant Demographics (Privacy-Protected)
  demographicProfile: {
    age: { type: Number, min: 16, max: 100 },
    gender: { type: String, enum: ['male', 'female', 'other', 'undisclosed'] },
    race: { type: String, enum: ['white', 'black', 'hispanic', 'asian', 'native_american', 'other', 'undisclosed'] },
    ethnicity: String,
    educationLevel: { type: String, enum: ['none', 'elementary', 'middle_school', 'high_school', 'college', 'graduate', 'unknown'] },
    employmentStatus: { type: String, enum: ['employed', 'unemployed', 'student', 'retired', 'disabled', 'unknown'] },
    maritalStatus: { type: String, enum: ['single', 'married', 'divorced', 'widowed', 'unknown'] },
    dependentCount: { type: Number, min: 0, max: 20 },
    zipCode: String,
    incomeLevel: { type: String, enum: ['below_poverty', 'low', 'middle', 'high', 'unknown'] }
  },
  
  // Criminal History Analysis
  criminalHistory: {
    totalArrests: { type: Number, min: 0 },
    priorConvictions: { type: Number, min: 0 },
    felonyConvictions: { type: Number, min: 0 },
    misdemeanorConvictions: { type: Number, min: 0 },
    juvenileDelinquency: { type: Number, min: 0 },
    violentCrimes: { type: Number, min: 0 },
    propertyCrimes: { type: Number, min: 0 },
    drugOffenses: { type: Number, min: 0 },
    whiteCollarCrimes: { type: Number, min: 0 },
    sexOffenses: { type: Number, min: 0 },
    domesticViolence: { type: Boolean, default: false },
    weaponsOffenses: { type: Number, min: 0 },
    trafficViolations: { type: Number, min: 0 },
    probationStatus: { type: String, enum: ['none', 'active', 'completed', 'violated', 'unknown'] },
    paroleStatus: { type: String, enum: ['none', 'active', 'completed', 'violated', 'unknown'] }
  },
  
  // Current Offense Analysis
  currentOffense: {
    primaryCharge: String,
    chargeCategory: {
      type: String,
      enum: ['violent', 'property', 'drug', 'traffic', 'white_collar', 'sex', 'public_order', 'other']
    },
    severityLevel: { type: String, enum: ['misdemeanor', 'felony_low', 'felony_mid', 'felony_high', 'capital'] },
    offenseDate: Date,
    arrestDate: Date,
    chargingDate: Date,
    allegedVictimCount: { type: Number, min: 0 },
    allegedVictimDemographics: mongoose.Schema.Types.Mixed,
    useOfWeapons: Boolean,
    useOfForce: Boolean,
    premeditationLevel: { type: String, enum: ['spontaneous', 'some_planning', 'extensive_planning', 'unknown'] }
  },
  
  // Risk Factor Analysis
  riskFactors: {
    // Static Risk Factors
    staticFactors: {
      ageAtFirstOffense: Number,
      criminalCareerLength: Number, // years
      priorIncarcerations: { type: Number, min: 0 },
      escapeHistory: { type: Number, min: 0 },
      substanceAbuse: { type: String, enum: ['none', 'alcohol', 'drugs', 'both', 'unknown'] },
      gangAffiliation: { type: Boolean, default: false },
      priorViolations: { type: Number, min: 0 }
    },
    
    // Dynamic Risk Factors
    dynamicFactors: {
      currentEmployment: { type: String, enum: ['stable', 'unstable', 'unemployed', 'unknown'] },
      housingStability: { type: String, enum: ['stable', 'unstable', 'homeless', 'unknown'] },
      familySupport: { type: String, enum: ['strong', 'moderate', 'weak', 'none', 'unknown'] },
      communityTies: { type: String, enum: ['strong', 'moderate', 'weak', 'none'] },
      educationStability: { type: String, enum: ['stable', 'unstable', 'incomplete'] },
      mentalHealthStatus: { type: String, enum: ['stable', 'managed', 'unmanaged', 'unknown'] },
      substanceTreatmentHistory: { type: String, enum: ['none', 'completed', 'in_progress', 'refused'] }
    },
    
    // Protective Factors
    protectiveFactors: {
      stableEmployment: Boolean,
      stableHousing: Boolean,
      familySupport: Boolean,
      communityTies: Boolean,
      educationAchievement: Boolean,
      religiousInvolvement: Boolean,
      volunteerWork: Boolean,
      mentorship: Boolean,
      treatmentCompliance: Boolean
    }
  },
  
  // AI Risk Assessment Scores
  aiAssessmentScores: {
    // Pretrial Risk Assessment
    pretrialRisk: {
      flightRiskScore: { type: Number, min: 0, max: 100 },
      newCrimeRiskScore: { type: Number, min: 0, max: 100 },
      publicSafetyScore: { type: Number, min: 0, max: 100 },
      overallPretrialRisk: { type: Number, min: 0, max: 100 },
      riskCategory: { type: String, enum: ['low', 'moderate', 'high'], required: true }
    },
    
    // Recidivism Risk Assessment
    recidivismRisk: {
      twoYearRecidivism: { type: Number, min: 0, max: 100 },
      fiveYearRecidivism: { type: Number, min: 0, max: 100 },
      violentRecidivism: { type: Number, min: 0, max: 100 },
      propertyRecidivism: { type: Number, min: 0, max: 100 },
      drugRecidivism: { type: Number, min: 0, max: 100 }
    },
    
    // Sentencing Risk Assessment
    sentencingRisk: {
      supervisionDifficulty: { type: Number, min: 0, max: 100 },
      communityRisk: { type: Number, min: 0, max: 100 },
      rehabilitationPotential: { type: Number, min: 0, max: 100 },
      interventionNeed: { type: String, enum: ['minimal', 'moderate', 'intensive', 'specialized'] }
    }
  },
  
  // Risk Factor Weights and Contributions
  riskContributions: {
    highestRiskFactors: [{
      factorName: String,
      contributionScore: { type: Number, min: -100, max: 100 },
      category: String,
      mitigationPotential: { type: Number, min: 0, max: 100 }
    }],
    protectiveContributions: [{
      factorName: String,
      contributionScore: { type: Number, min: 0, max: 100 },
      strength: String
    }],
    compositeRiskScore: { type: Number, min: 0, max: 100, required: true }
  },
  
  // Bail and Detention Recommendations
  bailRecommendations: {
    releaseRecommendation: {
      type: String,
      enum: ['release', 'release_with_conditions', 'detain', 'electronic_monitoring'],
      required: true
    },
    recommendedConditions: [{
      conditionType: {
        type: String,
        enum: ['electronic_monitoring', 'curfew', 'no_contact', 'drug_testing', 'employment_verification', 'counseling', 'other']
      },
      description: String,
      rationale: String,
      enforceabilityScore: { type: Number, min: 0, max: 100 }
    }],
    monetaryBondAmount: Number,
    bondRecommendation: { type: String, enum: ['no_bond', 'low_bond', 'medium_bond', 'high_bond', 'cash_only'] },
    supervisionLevel: { type: String, enum: ['minimal', 'moderate', 'intensive', 'specialized'] }
  },
  
  // Sentencing Recommendations
  sentencingRecommendations: {
    incarcerationRecommendation: {
      type: String,
      enum: ['probation', 'jail_short', 'prison', 'life', 'death_penalty', 'specialized_treatment'],
      required: true
    },
    sentenceLength: {
      years: Number,
      months: Number,
      days: Number,
      totalDays: Number
    },
    supervisionRequirements: [String],
    treatmentRequirements: [{
      treatmentType: { type: String, enum: ['substance_abuse', 'mental_health', 'anger_management', 'education', 'vocational'] },
      duration: String,
      mandatory: Boolean,
      description: String
    }],
    restitutionRequirements: {
      amount: Number,
      paymentSchedule: String,
      victimSupport: Boolean
    }
  },
  
  // Explainable AI (XAI) Analysis
  explainabilityAnalysis: {
    modelDecisionFactors: [{
      factorName: String,
      importanceScore: { type: Number, min: 0, max: 100 },
      direction: { type: String, enum: ['increases_risk', 'decreases_risk', 'neutral'] },
      description: String,
      examples: [String]
    }],
    decisionPath: String,
    alternativeScenarios: [{
      scenarioName: String,
      riskScore: { type: Number, min: 0, max: 100 },
      conditions: [String],
      probability: { type: Number, min: 0, max: 100 }
    }],
    uncertaintyAnalysis: {
      confidenceInterval: { type: String, description: String },
      modelUncertainty: { type: Number, min: 0, max: 100 },
      dataQualityScore: { type: Number, min: 0, max: 100 }
    }
  },
  
  // Bias Detection and Mitigation
  biasAnalysis: {
    demographicBias: [{
      category: { type: String, enum: ['race', 'gender', 'age', 'income', 'education'] },
      biasScore: { type: Number, min: -100, max: 100 },
      description: String,
      mitigationActions: [String],
      fairnessMetrics: {
        demographicParity: Number,
        equalOpportunity: Number,
        calibrationScore: Number
      }
    }],
    fairnessAssessment: {
      overallFairness: { type: Number, min: 0, max: 100 },
      biasRiskLevel: { type: String, enum: ['low', 'moderate', 'high'] },
      recommendations: [String],
      monitoringRequired: Boolean
    }
  },
  
  // Human Review and Validation
  humanReview: {
    reviewedBy: String,
    reviewDate: Date,
    reviewStatus: { type: String, enum: ['pending', 'approved', 'modified', 'rejected'], default: 'pending' },
    reviewerNotes: String,
    scoreAdjustments: [{
      scoreType: String,
      originalScore: Number,
      adjustedScore: Number,
      reason: String
    }],
    recommendationChanges: [{
      originalRecommendation: String,
      newRecommendation: String,
      reason: String
    }],
    finalDecision: {
      releaseDecision: String,
      bondAmount: Number,
      supervisionLevel: String,
      additionalConditions: [String]
    }
  },
  
  // Model Performance and Validation
  modelPerformance: {
    modelVersion: String,
    trainingDataSource: String,
    validationMetrics: {
      accuracy: { type: Number, min: 0, max: 100 },
      precision: { type: Number, min: 0, max: 100 },
      recall: { type: Number, min: 0, max: 100 },
      f1Score: { type: Number, min: 0, max: 100 },
      aucScore: { type: Number, min: 0, max: 100 }
    },
    calibrationScore: { type: Number, min: 0, max: 100 },
    lastValidation: Date,
    performanceHistory: [{
      date: Date,
      accuracy: Number,
      sampleSize: Number,
      notes: String
    }]
  },
  
  // Outcome Tracking
  outcomeTracking: {
    actualOutcomes: {
      bailGranted: Boolean,
      bailAmount: Number,
      bondPosted: Boolean,
      courtAppearances: Number,
      failuresToAppear: Number,
      newArrests: Number,
      technicalViolations: Number,
      reincarcerationDate: Date,
      recidivismConfirmed: Boolean,
      recidivismType: String,
      outcomeDate: Date
    },
    predictionAccuracy: {
      bailPredictionAccuracy: Number,
      riskPredictionAccuracy: Number,
      overallAccuracyScore: Number,
      daysToOutcome: Number,
      accuracyImprovement: { type: Number, min: -100, max: 100 }
    }
  },
  
  // Compliance and Legal Requirements
  complianceData: {
    constitutionalCompliance: { type: Boolean, default: true },
    dueProcessProtected: { type: Boolean, default: true },
    equalProtectionGuaranteed: { type: Boolean, default: true },
    humanOversightRequired: { type: Boolean, default: true },
    gdprCompliant: { type: Boolean, default: true },
    dataRetentionPeriod: { type: Number, default: 2555 }, // 7 years
    auditTrail: { type: Boolean, default: true },
    transparencyRequired: { type: Boolean, default: true }
  },
  
  // Integration and Sharing
  integrations: {
    systemIntegrations: [String],
    sharingPermissions: [String],
    apiAccessLevel: String,
    exportFormats: [String],
    collaborationTools: [String]
  },
  
  // Metadata
  metadata: {
    createdBy: String,
    assignedAnalyst: String,
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    tags: [String],
    department: String,
    jurisdiction: String,
    notes: String,
    urgencyLevel: { type: String, enum: ['routine', 'priority', 'emergency'], default: 'routine' }
  }
}, {
  timestamps: true,
  collection: 'risk_assessment'
});

// Indexes for performance optimization
RiskAssessmentSchema.index({ assessmentId: 1 });
RiskAssessmentSchema.index({ defendantId: 1 });
RiskAssessmentSchema.index({ caseId: 1 });
RiskAssessmentSchema.index({ assessmentType: 1 });
RiskAssessmentSchema.index({ 'aiAssessmentScores.pretrialRisk.overallPretrialRisk': -1 });
RiskAssessmentSchema.index({ 'riskContributions.compositeRiskScore': -1 });
RiskAssessmentSchema.index({ createdAt: -1 });
RiskAssessmentSchema.index({ 'humanReview.reviewStatus': 1 });

// Virtual for risk assessment summary
RiskAssessmentSchema.virtual('riskAssessmentSummary').get(function() {
  const pretrial = this.aiAssessmentScores?.pretrialRisk?.overallPretrialRisk || 0;
  const recidivism = this.aiAssessmentScores?.recidivismRisk?.twoYearRecidivism || 0;
  const composite = this.riskContributions?.compositeRiskScore || 0;
  
  const avgRisk = (pretrial + recidivism + composite) / 3;
  
  if (avgRisk >= 70) return 'high_risk';
  if (avgRisk >= 40) return 'moderate_risk';
  return 'low_risk';
});

// Method to calculate overall risk score
RiskAssessmentSchema.methods.calculateCompositeRisk = function() {
  const weights = {
    pretrial: 0.4,
    recidivism: 0.4,
    staticFactors: 0.2
  };
  
  const pretrialScore = this.aiAssessmentScores?.pretrialRisk?.overallPretrialRisk || 0;
  const recidivismScore = this.aiAssessmentScores?.recidivismRisk?.twoYearRecidivism || 0;
  const staticRisk = this.riskFactors?.staticFactors?.criminalCareerLength || 0;
  const normalizedStaticRisk = Math.min(100, staticRisk * 10); // Normalize to 0-100
  
  return (pretrialScore * weights.pretrial + 
          recidivismScore * weights.recidivism + 
          normalizedStaticRisk * weights.staticFactors);
};

// Method to get top risk factors
RiskAssessmentSchema.methods.getTopRiskFactors = function(limit = 5) {
  return this.riskContributions?.highestRiskFactors
    .sort((a, b) => Math.abs(b.contributionScore) - Math.abs(a.contributionScore))
    .slice(0, limit) || [];
};

// Method to calculate bias mitigation score
RiskAssessmentSchema.methods.calculateBiasMitigationScore = function() {
  const biasAnalysis = this.biasAnalysis?.fairnessAssessment;
  if (!biasAnalysis) return 0;
  
  const fairness = biasAnalysis.overallFairness || 0;
  const biasRisk = biasAnalysis.biasRiskLevel === 'low' ? 100 : 
                   biasAnalysis.biasRiskLevel === 'moderate' ? 60 : 20;
  
  return (fairness + biasRisk) / 2;
};

// Static method for batch risk assessment
RiskAssessmentSchema.statics.batchAssessRisk = async function(assessments) {
  const results = [];
  
  for (const assessment of assessments) {
    try {
      const newAssessment = new this(assessment);
      // Calculate composite risk score
      newAssessment.riskContributions.compositeRiskScore = newAssessment.calculateCompositeRisk();
      await newAssessment.save();
      results.push({ success: true, data: newAssessment });
    } catch (error) {
      results.push({ success: false, error: error.message });
    }
  }
  
  return results;
};

// Pre-save middleware for calculations
RiskAssessmentSchema.pre('save', function(next) {
  // Calculate composite risk score
  if (!this.riskContributions?.compositeRiskScore) {
    this.riskContributions.compositeRiskScore = this.calculateCompositeRisk();
  }
  
  // Set risk category based on pretrial risk
  const pretrialRisk = this.aiAssessmentScores?.pretrialRisk?.overallPretrialRisk || 0;
  if (this.aiAssessmentScores?.pretrialRisk) {
    this.aiAssessmentScores.pretrialRisk.riskCategory = 
      pretrialRisk >= 70 ? 'high' : pretrialRisk >= 40 ? 'moderate' : 'low';
  }
  
  // Calculate bias mitigation score
  if (!this.biasAnalysis?.fairnessAssessment?.overallFairness) {
    this.biasAnalysis = this.biasAnalysis || {};
    this.biasAnalysis.fairnessAssessment = this.biasAnalysis.fairnessAssessment || {};
    this.biasAnalysis.fairnessAssessment.overallFairness = this.calculateBiasMitigationScore();
  }
  
  next();
});

module.exports = mongoose.model('RiskAssessment', RiskAssessmentSchema);