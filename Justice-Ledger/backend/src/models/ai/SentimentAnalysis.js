/**
 * Advanced AI & Automation - Sentiment Analysis & Truth Detection Models
 * Next-Generation AI Features for JusticeLedger OS
 * 
 * Features:
 * - Sentiment Analysis for Statements (Detect truthfulness and inconsistencies)
 * - Voice Pattern Analysis for Deception Detection
 * - Cross-Statement Consistency Analysis
 * - Behavioral Micro-Expression Recognition
 * - Timeline Inconsistency Detection
 * - Witness Credibility Assessment
 * 
 * Compliance:
 * - GDPR compliant emotional data processing
 * - Bias-free analysis across demographics
 * - Human oversight requirements
 * - Explainable AI decision transparency
 */

const mongoose = require('mongoose');

const SentimentAnalysisSchema = new mongoose.Schema({
  // Analysis Core Data
  analysisId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  statementId: {
    type: String,
    required: true,
    index: true
  },
  caseId: {
    type: String,
    required: true,
    index: true
  },
  witnessId: String,
  
  // Statement Information
  statementDetails: {
    statementType: {
      type: String,
      enum: ['written', 'oral', 'deposition', 'interrogation', 'police_interview', 'court_testimony'],
      required: true
    },
    language: { type: String, default: 'en' },
    statementLength: Number,
    creationDate: Date,
    context: String,
    documentType: { type: String, enum: ['transcript', 'recording', 'written', 'video'] }
  },
  
  // AI Sentiment and Emotion Analysis
  sentimentAnalysis: {
    overallSentiment: {
      type: String,
      enum: ['positive', 'negative', 'neutral', 'mixed'],
      required: true
    },
    sentimentScore: {
      type: Number,
      min: -1,
      max: 1,
      required: true
    },
    confidenceLevel: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    emotionBreakdown: [{
      emotion: {
        type: String,
        enum: ['joy', 'anger', 'fear', 'sadness', 'surprise', 'disgust', 'trust', 'anticipation'],
        required: true
      },
      intensity: { type: Number, min: 0, max: 100 },
      confidence: { type: Number, min: 0, max: 100 }
    }],
    temporalSentiment: [{
      timestamp: Number, // seconds into statement
      sentiment: String,
      score: Number
    }]
  },
  
  // Truthfulness and Deception Detection
  truthfulnessAnalysis: {
    deceptionScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    truthfulnessIndicators: {
      linguisticPatterns: {
        type: Number,
        min: 0,
        max: 100
      },
      emotionalConsistency: {
        type: Number,
        min: 0,
        max: 100
      },
      temporalConsistency: {
        type: Number,
        min: 0,
        max: 100
      },
      cognitiveLoad: {
        type: Number,
        min: 0,
        max: 100
      }
    },
    veracityPrediction: {
      predictedTruthfulness: { type: String, enum: ['truthful', 'deceptive', 'uncertain'] },
      confidence: { type: Number, min: 0, max: 100 },
      reasoning: String
    },
    behavioralCues: [{
      cueType: {
        type: String,
        enum: ['linguistic', 'semantic', 'pragmatic', 'cognitive', 'emotional']
      },
      description: String,
      impactScore: { type: Number, min: -100, max: 100 },
      frequency: Number
    }]
  },
  
  // Consistency Analysis
  consistencyAnalysis: {
    internalConsistency: {
      score: { type: Number, min: 0, max: 100 },
      conflicts: [String],
      contradictions: [String],
      clarifications: [String]
    },
    crossReferenceConsistency: [{
      referenceStatementId: String,
      consistencyScore: { type: Number, min: 0, max: 100 },
      discrepancies: [String],
      alignmentAreas: [String]
    }],
    timelineConsistency: {
      eventSequence: [String],
      temporalAccuracy: { type: Number, min: 0, max: 100 },
      timelineGaps: [String],
      chronologicalIssues: [String]
    },
    factualConsistency: {
      factualAccuracy: { type: Number, min: 0, max: 100 },
      verifiableFacts: Number,
      disputedFacts: Number,
      unverifiableClaims: Number
    }
  },
  
  // Linguistic Analysis
  linguisticAnalysis: {
    complexityMetrics: {
      averageSentenceLength: Number,
      vocabularyDiversity: Number,
      readingLevel: Number,
      grammarAccuracy: { type: Number, min: 0, max: 100 }
    },
    writingPatterns: {
      formality: { type: Number, min: 0, max: 100 },
      emotionality: { type: Number, min: 0, max: 100 },
      assertiveness: { type: Number, min: 0, max: 100 },
      uncertaintyMarkers: Number
    },
    speechPatterns: {
      speakingRate: Number, // words per minute
      pauseFrequency: Number,
      repetitionRate: Number,
      fillerWords: Number,
      hesitationMarkers: [String]
    },
    languageAnalysis: {
      nativeLanguageIndicators: String,
      dialectMarkers: [String],
      regionalExpressions: [String],
      codeSwitching: Boolean
    }
  },
  
  // Cognitive Load Assessment
  cognitiveLoadAnalysis: {
    cognitiveLoadScore: { type: Number, min: 0, max: 100 },
    memoryIndicators: {
      detailRecollection: { type: Number, min: 0, max: 100 },
      sequentialAccuracy: { type: Number, min: 0, max: 100 },
      spontaneousCorrections: Number
    },
    processingIndicators: {
      responseTime: Number, // milliseconds
      processingLatency: Number,
      retrievalEffort: { type: Number, min: 0, max: 100 }
    },
    cognitiveStress: {
      stressLevel: { type: Number, min: 0, max: 100 },
      stressIndicators: [String],
      copingMechanisms: [String]
    }
  },
  
  // Audio and Video Specific Analysis (for recorded statements)
  multimediaAnalysis: {
    audioAnalysis: {
      vocalStress: {
        type: Number,
        min: 0,
        max: 100
      },
      pitchVariability: Number,
      volumeFluctuation: Number,
      speakingRate: Number,
      articulationClarity: { type: Number, min: 0, max: 100 },
      voiceTremor: { type: Number, min: 0, max: 100 }
    },
    videoAnalysis: {
      facialExpressions: [{
        timestamp: Number,
        expression: String,
        intensity: { type: Number, min: 0, max: 100 },
        duration: Number
      }],
      bodyLanguage: {
        postureStability: { type: Number, min: 0, max: 100 },
        gestureFrequency: Number,
        eyeContactPercentage: Number,
        fidgeting: Number
      },
      microExpressions: [{
        timestamp: Number,
        expression: String,
        duration: Number, // milliseconds
        intensity: { type: Number, min: 0, max: 100 }
      }]
    }
  },
  
  // Credibility Assessment
  credibilityAssessment: {
    overallCredibility: { type: Number, min: 0, max: 100 },
    credibilityFactors: {
      consistencyScore: { type: Number, min: 0, max: 100 },
      plausibilityScore: { type: Number, min: 0, max: 100 },
      corroborationScore: { type: Number, min: 0, max: 100 },
      historicalAccuracy: { type: Number, min: 0, max: 100 }
    },
    riskIndicators: [{
      indicator: String,
      severity: { type: String, enum: ['low', 'medium', 'high'] },
      description: String,
      recommendation: String
    }],
    credibilityLevel: {
      type: String,
      enum: ['high', 'moderate', 'low', 'questionable'],
      required: true
    }
  },
  
  // Bias Detection and Fairness Analysis
  biasAnalysis: {
    demographicBias: [{
      category: { type: String, enum: ['age', 'gender', 'race', 'ethnicity', 'socioeconomic'] },
      biasScore: { type: Number, min: -100, max: 100 },
      description: String,
      mitigationSuggestions: [String]
    }],
    linguisticBias: {
      genderBias: Number,
      culturalBias: Number,
      educationalBias: Number,
      regionalBias: Number
    },
    fairnessMetrics: {
      equalTreatment: { type: Number, min: 0, max: 100 },
      neutralityScore: { type: Number, min: 0, max: 100 },
      objectivityScore: { type: Number, min: 0, max: 100 }
    }
  },
  
  // AI Model Information
  aiModelInfo: {
    modelType: {
      type: String,
      enum: ['transformer', 'bert', 'roberta', 'custom_nlp', 'ensemble', 'multimodal'],
      required: true
    },
    modelVersion: String,
    trainingData: String,
    lastUpdate: Date,
    performanceMetrics: {
      accuracy: { type: Number, min: 0, max: 100 },
      precision: { type: Number, min: 0, max: 100 },
      recall: { type: Number, min: 0, max: 100 },
      f1Score: { type: Number, min: 0, max: 100 }
    },
    explainabilityLevel: { type: String, enum: ['high', 'medium', 'low'], default: 'high' }
  },
  
  // Human Review and Validation
  humanReview: {
    reviewedBy: String,
    reviewDate: Date,
    reviewStatus: { type: String, enum: ['pending', 'approved', 'rejected', 'needs_revision'], default: 'pending' },
    reviewerNotes: String,
    confidenceAdjustment: { type: Number, min: 0, max: 100 },
    correctionsApplied: [String],
    overrideReasons: String
  },
  
  // Legal Implications
  legalAnalysis: {
    admissibilityImplications: String,
    credibilityForTrial: { type: String, enum: ['highly_credible', 'credible', 'questionable', 'not_credible'] },
    expertWitnessNeeded: Boolean,
    additionalInvestigationRequired: [String],
    potentialChallenges: [String]
  },
  
  // Compliance and Privacy
  complianceData: {
    gdprCompliant: { type: Boolean, default: true },
    consentObtained: { type: Boolean, default: false },
    purposeLimitation: String,
    dataRetentionPeriod: { type: Number, default: 2555 }, // 7 years
    anonymizationLevel: { type: String, enum: ['none', 'partial', 'full'], default: 'partial' },
    accessRestrictions: [String]
  },
  
  // Integration Data
  integrations: {
    relatedAnalyses: [String],
    caseConnections: [String],
    systemIntegrations: [String],
    apiVersion: String
  },
  
  // Metadata
  metadata: {
    createdBy: String,
    assignedAnalyst: String,
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    tags: [String],
    department: String,
    jurisdiction: String,
    notes: String
  }
}, {
  timestamps: true,
  collection: 'sentiment_analysis'
});

// Indexes for performance optimization
SentimentAnalysisSchema.index({ analysisId: 1 });
SentimentAnalysisSchema.index({ statementId: 1 });
SentimentAnalysisSchema.index({ caseId: 1 });
SentimentAnalysisSchema.index({ 'truthfulnessAnalysis.deceptionScore': -1 });
SentimentAnalysisSchema.index({ 'credibilityAssessment.overallCredibility': -1 });
SentimentAnalysisSchema.index({ createdAt: -1 });
SentimentAnalysisSchema.index({ 'humanReview.reviewStatus': 1 });

// Virtual for analysis summary
SentimentAnalysisSchema.virtual('analysisSummary').get(function() {
  const truthfulness = this.truthfulnessAnalysis?.deceptionScore || 0;
  const credibility = this.credibilityAssessment?.overallCredibility || 0;
  
  if (truthfulness >= 70 && credibility >= 70) return 'high_credibility';
  if (truthfulness >= 50 && credibility >= 50) return 'moderate_credibility';
  if (credibility < 50) return 'low_credibility';
  return 'requires_review';
});

// Method to calculate overall deception indicators
SentimentAnalysisSchema.methods.calculateDeceptionScore = function() {
  const indicators = this.truthfulnessAnalysis?.truthfulnessIndicators;
  if (!indicators) return 0;
  
  // Inverted scoring for deception (higher score = more deception detected)
  const deceptionScore = (
    (100 - indicators.linguisticPatterns) +
    (100 - indicators.emotionalConsistency) +
    (100 - indicators.temporalConsistency) +
    indicators.cognitiveLoad
  ) / 4;
  
  return Math.min(100, Math.max(0, deceptionScore));
};

// Method to get key inconsistency points
SentimentAnalysisSchema.methods.getKeyInconsistencies = function() {
  const inconsistencies = [];
  
  if (this.consistencyAnalysis?.internalConsistency?.conflicts) {
    inconsistencies.push(...this.consistencyAnalysis.internalConsistency.conflicts);
  }
  
  if (this.consistencyAnalysis?.timelineConsistency?.chronologicalIssues) {
    inconsistencies.push(...this.consistencyAnalysis.timelineConsistency.chronologicalIssues);
  }
  
  return inconsistencies;
};

// Static method for batch sentiment analysis
SentimentAnalysisSchema.statics.batchAnalyzeSentiment = async function(statements) {
  const results = [];
  
  for (const statement of statements) {
    try {
      const analysis = new this(statement);
      await analysis.save();
      results.push({ success: true, data: analysis });
    } catch (error) {
      results.push({ success: false, error: error.message });
    }
  }
  
  return results;
};

// Pre-save middleware for automatic calculations
SentimentAnalysisSchema.pre('save', function(next) {
  // Calculate deception score if not present
  if (!this.truthfulnessAnalysis?.deceptionScore) {
    this.truthfulnessAnalysis.deceptionScore = this.calculateDeceptionScore();
  }
  
  // Set credibility level based on scores
  const credibility = this.credibilityAssessment?.overallCredibility || 0;
  if (credibility >= 80) {
    this.credibilityAssessment.credibilityLevel = 'high';
  } else if (credibility >= 60) {
    this.credibilityAssessment.credibilityLevel = 'moderate';
  } else if (credibility >= 40) {
    this.credibilityAssessment.credibilityLevel = 'low';
  } else {
    this.credibilityAssessment.credibilityLevel = 'questionable';
  }
  
  next();
});

module.exports = mongoose.model('SentimentAnalysis', SentimentAnalysisSchema);